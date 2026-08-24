import React from 'react';
import { Play, ExternalLink, Copy, Check, Star, Info, Trash2, Maximize2, Sparkles, ThumbsUp } from 'lucide-react';
import { Game, ViewLayout } from '../types';
import { GameIcon } from './GameIcon';
import { GameVoteWidget } from './GameVoteWidget';

interface GameCardProps {
  game: Game;
  layout: ViewLayout;
  onPlay: (game: Game) => void;
  onOpenDetails: (game: Game) => void;
  onToggleFavorite: (id: string) => void;
  onCopyLink: (url: string, title: string) => void;
  onVote: (gameId: string, voteType: 'up' | 'down') => void;
  onRate: (gameId: string, ratingValue: number) => void;
  onDeleteCustom?: (id: string) => void;
  isCopied: boolean;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  layout,
  onPlay,
  onOpenDetails,
  onToggleFavorite,
  onCopyLink,
  onVote,
  onRate,
  onDeleteCustom,
  isCopied
}) => {
  // Compact row layout
  if (layout === 'compact') {
    return (
      <div
        id={`game-row-${game.id}`}
        className={`relative overflow-hidden rounded-xl bg-gradient-to-r ${game.cardGradient || 'from-slate-900/60 to-black'} border ${game.accentBorder} ${game.accentBorderHover} p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all group ${game.glowClass}`}
      >
        <div className="absolute inset-0 carbon-pattern opacity-30 pointer-events-none"></div>

        <div className="relative z-10 flex items-center gap-4 min-w-0 pr-2 flex-1">
          <div className={`p-3 rounded-xl bg-black/60 border border-white/10 ${game.accentText} shrink-0`}>
            <GameIcon name={game.iconName} className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className={`text-[10px] font-mono uppercase font-bold tracking-wider ${game.accentText}`}>
                {game.genreTag || game.category}
              </span>
              <h3 className="text-base font-black italic tracking-tight text-white uppercase truncate">
                {game.title}
              </h3>
              <div className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
                <Star className="w-3 h-3 fill-amber-400" />
                <span>{game.rating.toFixed(1)}</span>
                <span className="text-[10px] text-slate-500 font-mono">({game.ratingCount || 100})</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">
              {game.shortTagline || game.description}
            </p>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5 truncate flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              {game.url}
            </div>
          </div>
        </div>

        {/* Voting & Action Area */}
        <div className="relative z-10 flex items-center gap-2 shrink-0 flex-wrap">
          {/* Compact Vote Widget */}
          <GameVoteWidget
            game={game}
            onVote={onVote}
            onRate={onRate}
            variant="compact"
          />

          <button
            onClick={() => onToggleFavorite(game.id)}
            className={`p-2 rounded-lg border transition-colors ${
              game.isFavorite
                ? 'text-amber-400 bg-amber-400/10 border-amber-400/30'
                : 'text-slate-400 hover:text-slate-200 bg-black/40 border-white/10 hover:border-white/20'
            }`}
            title={game.isFavorite ? 'Remove favorite' : 'Add favorite'}
            aria-label="Toggle favorite"
          >
            <Star className={`w-4 h-4 ${game.isFavorite ? 'fill-amber-400' : ''}`} />
          </button>

          <button
            onClick={() => onOpenDetails(game)}
            className="p-2 rounded-lg bg-black/40 hover:bg-black/60 text-slate-300 hover:text-white border border-white/10 hover:border-white/20 transition-colors"
            title="Game Info & Controls"
            aria-label="View game details"
          >
            <Info className="w-4 h-4" />
          </button>

          <button
            onClick={() => onCopyLink(game.url, game.title)}
            className="p-2 rounded-lg bg-black/40 hover:bg-black/60 text-slate-300 hover:text-white border border-white/10 hover:border-white/20 transition-colors"
            title="Copy URL"
            aria-label="Copy URL"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          <a
            href={game.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg bg-black/40 hover:bg-black/60 text-slate-300 hover:text-white border border-white/10 hover:border-white/20 transition-colors"
            title="Direct open in new tab"
            aria-label="Open in new window"
          >
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            onClick={() => onPlay(game)}
            className={`px-4 py-2 rounded-xl ${game.buttonBg} font-black italic tracking-wider text-xs uppercase shadow-md transition-all active:scale-95 flex items-center gap-1.5`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>LAUNCH</span>
          </button>
        </div>
      </div>
    );
  }

  // Immersive UI Grid Card
  return (
    <div
      id={`game-card-${game.id}`}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${game.cardGradient || 'from-slate-900/60 to-black'} border ${game.accentBorder} p-6 flex flex-col justify-between ${game.accentBorderHover} ${game.glowClass} transition-all duration-300 group min-h-[420px]`}
    >
      {/* Carbon fiber pattern background */}
      <div className="absolute inset-0 carbon-pattern opacity-40 group-hover:opacity-70 transition-opacity pointer-events-none"></div>

      {/* Card Header & Content */}
      <div className="relative z-10">
        {/* Category & Badge */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className={`text-[11px] uppercase tracking-widest ${game.accentText} font-mono font-bold block mb-1`}>
              {game.genreTag || game.category}
            </span>
            <h3 className="text-xl sm:text-2xl font-black italic tracking-tighter text-white uppercase group-hover:text-white transition-colors">
              {game.title}
            </h3>
            {/* Accent Line */}
            <div className={`h-1 w-12 ${game.accentLine || 'bg-cyan-500'} rounded-full mb-3 mt-1.5`}></div>
          </div>

          <div className="flex items-center gap-2">
            <div className={`p-2.5 rounded-xl bg-black/50 border border-white/10 ${game.accentText} shadow-inner`}>
              <GameIcon name={game.iconName} className="w-6 h-6" />
            </div>

            <button
              onClick={() => onToggleFavorite(game.id)}
              className={`p-2 rounded-xl border transition-colors ${
                game.isFavorite
                  ? 'text-amber-400 bg-amber-400/15 border-amber-400/30'
                  : 'text-slate-400 hover:text-slate-200 bg-black/50 border-white/10 hover:border-white/20'
              }`}
              title={game.isFavorite ? 'Remove favorite' : 'Bookmark as favorite'}
              aria-label="Toggle favorite"
            >
              <Star className={`w-4 h-4 ${game.isFavorite ? 'fill-amber-400' : ''}`} />
            </button>

            {game.isCustom && onDeleteCustom && (
              <button
                onClick={() => onDeleteCustom(game.id)}
                className="p-2 rounded-xl text-rose-400 hover:text-rose-300 bg-black/50 border border-rose-500/30 hover:border-rose-400/60 transition-colors"
                title="Remove custom game"
                aria-label="Remove custom game"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Short description */}
        <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-3.5 line-clamp-3">
          {game.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-3.5">
          {game.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-md bg-black/40 text-slate-400 border border-white/5"
            >
              #{tag}
            </span>
          ))}
          {game.badge && (
            <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-md ${game.accentBg} ${game.accentText} border ${game.accentBorder}`}>
              {game.badge}
            </span>
          )}
        </div>

        {/* Inline Pre-Navigation Voting Station */}
        <div className="mb-4">
          <GameVoteWidget
            game={game}
            onVote={onVote}
            onRate={onRate}
            variant="card"
          />
        </div>
      </div>

      {/* Action Footer */}
      <div className="relative z-10 space-y-3 pt-3 border-t border-white/5">
        {/* Main High-Impact Launch Button */}
        <button
          onClick={() => onPlay(game)}
          className={`w-full py-3.5 px-4 rounded-xl ${game.buttonBg || 'bg-cyan-600 hover:bg-cyan-500 text-white'} font-black italic tracking-wider uppercase text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98] cursor-pointer`}
        >
          <span>LAUNCH GAME</span>
          <ExternalLink className="w-4 h-4" />
        </button>

        {/* Secondary Quick Action Bar */}
        <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPlay(game)}
              className="px-2 py-1 rounded bg-black/40 hover:bg-black/70 hover:text-white border border-white/10 transition-colors flex items-center gap-1 text-[11px]"
              title="Launch in embedded theater overlay"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Theater</span>
            </button>

            <button
              onClick={() => onOpenDetails(game)}
              className="p-1.5 rounded bg-black/40 hover:bg-black/70 hover:text-white border border-white/10 transition-colors"
              title="Game Info & Controls"
              aria-label="Info"
            >
              <Info className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onCopyLink(game.url, game.title)}
              className="p-1.5 rounded bg-black/40 hover:bg-black/70 hover:text-white border border-white/10 transition-colors"
              title="Copy URL"
              aria-label="Copy URL"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <a
            href={game.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 font-mono text-[11px] text-cyan-300 hover:text-cyan-200 bg-black/40 px-2 py-1 rounded border border-white/5 transition-colors"
          >
            <span>Direct Tab</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};

