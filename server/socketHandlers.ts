import type { Server, Socket } from 'socket.io';
import { createRoom, getRoom, submitVote, concludeRoom, setWinnerJoinUrl } from './roomStore';

type Ack<T> = (response: T) => void;

export function registerSocketHandlers(io: Server): void {
  io.on('connection', (socket: Socket) => {
    socket.on(
      'host:createRoom',
      (payload: { candidateGameIds?: string[] } = {}, ack?: Ack<{ session: ReturnType<typeof createRoom> }>) => {
        const session = createRoom(payload?.candidateGameIds);
        socket.join(session.roomCode);
        ack?.({ session });
      }
    );

    socket.on(
      'voter:join',
      (
        payload: { roomCode: string; voterId: string; voterName?: string },
        ack?: Ack<{ ok: boolean; session?: ReturnType<typeof getRoom> }>
      ) => {
        const session = getRoom(payload?.roomCode);
        if (!session) {
          ack?.({ ok: false });
          return;
        }
        socket.join(session.roomCode);
        ack?.({ ok: true, session });
      }
    );

    socket.on(
      'voter:submitVote',
      (
        payload: { roomCode: string; voterId: string; voterName: string; gameId: string },
        ack?: Ack<ReturnType<typeof submitVote>>
      ) => {
        const result = submitVote(payload?.roomCode, payload?.voterId, payload?.voterName, payload?.gameId);
        if (result.success && result.session) {
          io.to(result.session.roomCode).emit('session:update', { session: result.session });
        }
        ack?.(result);
      }
    );

    socket.on(
      'host:concludeVote',
      (payload: { roomCode: string }, ack?: Ack<{ session?: ReturnType<typeof concludeRoom> }>) => {
        const session = concludeRoom(payload?.roomCode);
        if (session) {
          io.to(session.roomCode).emit('session:update', { session });
        }
        ack?.({ session });
      }
    );

    socket.on(
      'host:relayRoomReady',
      (payload: { roomCode: string; joinUrl: string }, ack?: Ack<{ ok: boolean }>) => {
        const session = setWinnerJoinUrl(payload?.roomCode, payload?.joinUrl);
        if (session) {
          io.to(session.roomCode).emit('session:update', { session });
          io.to(session.roomCode).emit('navigateToGame', { roomCode: session.roomCode, joinUrl: payload.joinUrl });
        }
        ack?.({ ok: !!session });
      }
    );
  });
}
