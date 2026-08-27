import type { Server } from 'socket.io';
import { tickAllVotingRooms, sweepExpiredRooms } from './roomStore';

const TICK_INTERVAL_MS = 1000;
const SWEEP_INTERVAL_MS = 10 * 60 * 1000;

export function startTimers(io: Server): void {
  setInterval(() => {
    tickAllVotingRooms(
      (session) => {
        io.to(session.roomCode).emit('session:update', { session });
      },
      (session) => {
        io.to(session.roomCode).emit('session:update', { session });
      }
    );
  }, TICK_INTERVAL_MS);

  setInterval(sweepExpiredRooms, SWEEP_INTERVAL_MS);
}
