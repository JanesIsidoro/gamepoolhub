import React from 'react';
import { ExternalLink, Copy, Check, Play, Link2, Zap } from 'lucide-react';
import { Game } from '../types';
import { GameIcon } from './GameIcon';

interface QuickLinkBarProps {
  games: Game[];
  onPlayGame: (game: Game) => void;
  onCopyLink: (url: string, title: string) => void;
  copiedId: string | null;
}

export const QuickLinkBar: React.FC<QuickLinkBarProps> = ({
  games,
  onPlayGame,
  onCopyLink,
  copiedId
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/60 p-5 backdrop-blur-md">
      <div className="absolute inset-0 carbon-pattern opacity-30 pointer-events-none"></div>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black italic text-white uppercase tracking-wider font-display">
              DIRECT PORT LAUNCHER
            </h3>
            <p className="text-xs text-slate-400">
              One-click instantaneous URLs for all hosted live endpoints
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-cyan-400/90 font-mono bg-black/50 px-3 py-1.5 rounded-xl border border-cyan-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>HOSTED NODES (RENDER.COM)</span>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {games.map((game) => {
          const isCopied = copiedId === game.url;
          return (
            <div
              key={game.id}
              className={`flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/40 hover:bg-white/10 transition-all group ${game.glowClass}`}
            >
              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                <div className={`p-2 rounded-lg bg-black/60 ${game.accentText} border border-white/10 shrink-0`}>
                  <GameIcon name={game.iconName} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black italic tracking-wide text-white uppercase truncate">
                    {game.title}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono truncate">
                    {game.url.replace(/^https?:\/\//, '')}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  id={`quick-play-${game.id}`}
                  onClick={() => onPlayGame(game)}
                  className={`p-2 rounded-lg ${game.buttonBg} shadow transition-all active:scale-95`}
                  title="Launch in Embedded Theater"
                  aria-label={`Play ${game.title}`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </button>

                <a
                  id={`quick-link-${game.id}`}
                  href={game.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-black/50 hover:bg-black text-slate-300 hover:text-white border border-white/10 transition-all"
                  title="Open live link in new tab"
                  aria-label={`Open link for ${game.title}`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  id={`quick-copy-${game.id}`}
                  onClick={() => onCopyLink(game.url, game.title)}
                  className="p-2 rounded-lg bg-black/50 hover:bg-black text-slate-400 hover:text-slate-200 border border-white/10 transition-all"
                  title="Copy link"
                  aria-label={`Copy link for ${game.title}`}
                >
                  {isCopied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
