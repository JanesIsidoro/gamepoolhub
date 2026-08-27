import { io, Socket } from 'socket.io-client';
import { PartySession } from '../types';

let socket: Socket | null = null;

function getSocket(): Socket {
  if (!socket) {
    socket = io({ autoConnect: true });
  }
  return socket;
}

export function createPartyRoom(candidateGameIds?: string[]): Promise<PartySession> {
  return new Promise((resolve, reject) => {
    getSocket().emit(
      'host:createRoom',
      { candidateGameIds },
      (res: { session?: PartySession }) => {
        if (res?.session) resolve(res.session);
        else reject(new Error('Failed to create party room'));
      }
    );
  });
}

export function joinPartyRoom(
  roomCode: string,
  voterId: string,
  voterName?: string
): Promise<{ ok: boolean; session?: PartySession }> {
  return new Promise((resolve) => {
    getSocket().emit(
      'voter:join',
      { roomCode: roomCode.toUpperCase(), voterId, voterName },
      (res: { ok: boolean; session?: PartySession }) => resolve(res)
    );
  });
}

export function submitPartyVote(
  roomCode: string,
  voterId: string,
  voterName: string,
  gameId: string
): Promise<{ success: boolean; session?: PartySession; message?: string }> {
  return new Promise((resolve) => {
    getSocket().emit(
      'voter:submitVote',
      { roomCode: roomCode.toUpperCase(), voterId, voterName, gameId },
      (res: { success: boolean; session?: PartySession; message?: string }) => resolve(res)
    );
  });
}

export function concludePartyVote(roomCode: string): Promise<PartySession | undefined> {
  return new Promise((resolve) => {
    getSocket().emit(
      'host:concludeVote',
      { roomCode },
      (res: { session?: PartySession }) => resolve(res?.session)
    );
  });
}

export function relayRoomReady(roomCode: string, joinUrl: string): void {
  getSocket().emit('host:relayRoomReady', { roomCode, joinUrl });
}

export function subscribeToPartyUpdates(
  roomCode: string,
  callback: (session: PartySession) => void
): () => void {
  const s = getSocket();
  const handler = (payload: { session: PartySession }) => {
    if (payload?.session?.roomCode === roomCode) {
      callback(payload.session);
    }
  };
  s.on('session:update', handler);
  return () => {
    s.off('session:update', handler);
  };
}

export function subscribeToNavigateToGame(
  roomCode: string,
  callback: (joinUrl: string) => void
): () => void {
  const s = getSocket();
  const handler = (payload: { roomCode: string; joinUrl: string }) => {
    if (payload?.roomCode === roomCode) {
      callback(payload.joinUrl);
    }
  };
  s.on('navigateToGame', handler);
  return () => {
    s.off('navigateToGame', handler);
  };
}
