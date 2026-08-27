import type { PartySession, PartyVoteRecord } from '../src/types';

export interface ServerPartySession extends PartySession {
  lastActivityAt: number;
}

const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_TTL_MS = 6 * 60 * 60 * 1000;
const DEFAULT_TIMER_SECONDS = 45;

const rooms = new Map<string, ServerPartySession>();

export function generateRoomCode(): string {
  let code: string;
  do {
    code = '';
    for (let i = 0; i < 4; i++) {
      code += ROOM_CODE_CHARS.charAt(Math.floor(Math.random() * ROOM_CODE_CHARS.length));
    }
  } while (rooms.has(code));
  return code;
}

export function createRoom(candidateGameIds?: string[]): ServerPartySession {
  const roomCode = generateRoomCode();
  const now = Date.now();
  const session: ServerPartySession = {
    roomId: 'room_' + now,
    roomCode,
    hostName: 'Arcade Host',
    status: 'voting',
    timerSeconds: DEFAULT_TIMER_SECONDS,
    timerTotal: DEFAULT_TIMER_SECONDS,
    votes: {},
    voters: [],
    winnerGameId: null,
    selectedCandidates: candidateGameIds && candidateGameIds.length > 0 ? candidateGameIds : undefined,
    winnerJoinUrl: null,
    createdAt: now,
    lastActivityAt: now
  };
  rooms.set(roomCode, session);
  return session;
}

export function getRoom(roomCode: string): ServerPartySession | undefined {
  return rooms.get((roomCode || '').toUpperCase());
}

function touchRoom(session: ServerPartySession) {
  session.lastActivityAt = Date.now();
}

export function submitVote(
  roomCode: string,
  voterId: string,
  voterName: string,
  gameId: string
): { success: boolean; session?: ServerPartySession; message?: string } {
  const session = getRoom(roomCode);
  if (!session) {
    return { success: false, message: 'Room not found or expired' };
  }
  if (session.status !== 'voting') {
    return { success: false, message: 'Voting is currently closed for this room' };
  }

  const existingIndex = session.voters.findIndex((v) => v.voterId === voterId);
  const oldGameId = existingIndex >= 0 ? session.voters[existingIndex].gameId : null;

  if (oldGameId && session.votes[oldGameId]) {
    session.votes[oldGameId] = Math.max(0, session.votes[oldGameId] - 1);
  }
  session.votes[gameId] = (session.votes[gameId] || 0) + 1;

  const record: PartyVoteRecord = {
    voterId,
    voterName: voterName || 'Anonymous Gamer',
    gameId,
    timestamp: Date.now()
  };
  if (existingIndex >= 0) {
    session.voters[existingIndex] = record;
  } else {
    session.voters.push(record);
  }

  touchRoom(session);
  return { success: true, session };
}

function calculateWinnerId(session: ServerPartySession): string | null {
  const candidateIds = session.selectedCandidates && session.selectedCandidates.length > 0
    ? session.selectedCandidates
    : null;
  const idsToConsider = candidateIds ?? Object.keys(session.votes);

  let maxVotes = -1;
  let topId: string | null = null;
  idsToConsider.forEach((id) => {
    const count = session.votes[id] || 0;
    if (count > maxVotes) {
      maxVotes = count;
      topId = id;
    }
  });

  if (!topId && candidateIds && candidateIds.length > 0) {
    topId = candidateIds[0];
  }
  return topId;
}

export function concludeRoom(roomCode: string): ServerPartySession | undefined {
  const session = getRoom(roomCode);
  if (!session) return undefined;
  if (session.status !== 'voting') return session;

  session.status = 'concluded';
  session.timerSeconds = 0;
  session.winnerGameId = calculateWinnerId(session);
  touchRoom(session);
  return session;
}

export function setWinnerJoinUrl(roomCode: string, joinUrl: string): ServerPartySession | undefined {
  const session = getRoom(roomCode);
  if (!session) return undefined;
  session.status = 'launched';
  session.winnerJoinUrl = joinUrl;
  touchRoom(session);
  return session;
}

export function tickAllVotingRooms(
  onTick: (session: ServerPartySession) => void,
  onConclude: (session: ServerPartySession) => void
) {
  rooms.forEach((session) => {
    if (session.status !== 'voting') return;
    if (session.timerSeconds > 1) {
      session.timerSeconds -= 1;
      onTick(session);
    } else {
      const concluded = concludeRoom(session.roomCode);
      if (concluded) onConclude(concluded);
    }
  });
}

export function sweepExpiredRooms(): void {
  const now = Date.now();
  rooms.forEach((session, code) => {
    if (now - session.lastActivityAt > ROOM_TTL_MS) {
      rooms.delete(code);
    }
  });
}
