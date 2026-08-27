import { Game } from '../types';

/**
 * Fire-and-forget GET pings to wake up hibernating Render free-tier game
 * services. We never need to read the response, so `no-cors` mode sidesteps
 * any CORS config on the target — the request still lands and wakes the dyno.
 */
export function pingGamesAwake(games: Game[]): void {
  games.forEach((game) => {
    try {
      fetch(game.url, { mode: 'no-cors', cache: 'no-store' }).catch(() => {});
    } catch {
      // best-effort only
    }
  });
}
