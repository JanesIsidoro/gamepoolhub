import { PartySession, PartyVoteRecord } from '../types';

const PARTY_CHANNEL_NAME = 'party_game_curator_broadcast_v1';
const SESSION_STORAGE_PREFIX = 'party_session_';

// BroadcastChannel for instant cross-tab / device sync in same origin
let broadcastChannel: BroadcastChannel | null = null;
try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    broadcastChannel = new BroadcastChannel(PARTY_CHANNEL_NAME);
  }
} catch {
  // BroadcastChannel unavailable
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function savePartySession(session: PartySession) {
  try {
    const key = `${SESSION_STORAGE_PREFIX}${session.roomCode}`;
    localStorage.setItem(key, JSON.stringify(session));
    localStorage.setItem('party_active_room_code', session.roomCode);

    if (broadcastChannel) {
      broadcastChannel.postMessage({
        type: 'SESSION_UPDATED',
        roomCode: session.roomCode,
        session
      });
    }
  } catch (err) {
    console.error('Failed to save party session:', err);
  }
}

export function getPartySession(roomCode: string): PartySession | null {
  try {
    const key = `${SESSION_STORAGE_PREFIX}${roomCode.toUpperCase()}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as PartySession;
  } catch (err) {
    console.error('Failed to get party session:', err);
    return null;
  }
}

export function submitPartyVote(
  roomCode: string,
  voterId: string,
  voterName: string,
  gameId: string
): { success: boolean; session?: PartySession; message?: string } {
  const session = getPartySession(roomCode);
  if (!session) {
    return { success: false, message: 'Room not found or expired' };
  }

  if (session.status !== 'voting') {
    return { success: false, message: 'Voting is currently closed for this room' };
  }

  // Remove previous vote from this voter if any
  const existingVoterIndex = session.voters.findIndex((v) => v.voterId === voterId);
  const oldGameId = existingVoterIndex >= 0 ? session.voters[existingVoterIndex].gameId : null;

  if (oldGameId && session.votes[oldGameId]) {
    session.votes[oldGameId] = Math.max(0, session.votes[oldGameId] - 1);
  }

  // Add/update new vote
  session.votes[gameId] = (session.votes[gameId] || 0) + 1;

  const newRecord: PartyVoteRecord = {
    voterId,
    voterName: voterName || 'Anonymous Gamer',
    gameId,
    timestamp: Date.now()
  };

  if (existingVoterIndex >= 0) {
    session.voters[existingVoterIndex] = newRecord;
  } else {
    session.voters.push(newRecord);
  }

  savePartySession(session);

  return { success: true, session };
}

export function subscribeToPartyUpdates(
  roomCode: string,
  callback: (session: PartySession) => void
): () => void {
  const handler = (event: MessageEvent) => {
    if (event.data?.type === 'SESSION_UPDATED' && event.data?.roomCode === roomCode) {
      callback(event.data.session);
    }
  };

  if (broadcastChannel) {
    broadcastChannel.addEventListener('message', handler);
  }

  // Also listen to storage events for cross-window syncing
  const storageHandler = (e: StorageEvent) => {
    if (e.key === `${SESSION_STORAGE_PREFIX}${roomCode}` && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        callback(parsed);
      } catch {
        // ignore
      }
    }
  };

  window.addEventListener('storage', storageHandler);

  return () => {
    if (broadcastChannel) {
      broadcastChannel.removeEventListener('message', handler);
    }
    window.removeEventListener('storage', storageHandler);
  };
}
