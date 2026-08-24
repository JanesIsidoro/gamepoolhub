import React, { useState } from 'react';
import { Star, ThumbsUp, ThumbsDown, Flame, Sparkles } from 'lucide-react';
import { Game } from '../types';

interface GameVoteWidgetProps {
  game: Game;
  onVote: (gameId: string, voteType: 'up' | 'down') => void;
  onRate: (gameId: string, ratingValue: number) => void;
  variant?: 'card' | 'compact' | 'hero' | 'modal';
  showRatingStars?: boolean;
  showVoteButtons?: boolean;
}

export const GameVoteWidget: React.FC<GameVoteWidgetProps> = ({
  game,
  onVote,
  onRate,
  variant = 'card',
  showRatingStars = true,
  showVoteButtons = true
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const currentRating = game.rating || 4.8;
  const ratingCount = game.ratingCount || 100;
  const upvotes = game.upvotes || 200;
  const downvotes = game.downvotes || 10;
  const userVote = game.userVote;
  const userRating = game.userRating;

  // Calculate approval %
  const totalVotes = upvotes + downvotes;
  const approvalPercent = totalVotes > 0 ? Math.round((upvotes / totalVotes) * 100) : 95;

  const getRatingLabel = (val: number) => {
    switch (val) {
      case 5: return 'Masterpiece (5★)';
      case 4: return 'Great Game (4★)';
      case 3: return 'Good Fun (3★)';
      case 2: return 'Fair (2★)';
      case 1: return 'Needs Polish (1★)';
      default: return '';
    }
  };

  // Compact Variant (e.g., inside compact list or quick bar)
  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-1.5 bg-black/50 border border-white/10 px-2 py-1 rounded-xl">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onVote(game.id, 'up');
          }}
          className={`flex items-center gap-1 px-1.5 py-0.5 rounded-lg text-xs font-mono transition-all ${
            userVote === 'up'
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold'
              : 'text-slate-400 hover:text-emerald-300 hover:bg-emerald-500/10'
          }`}
          title="Upvote / Recommend"
          aria-label="Upvote game"
        >
          <ThumbsUp className={`w-3 h-3 ${userVote === 'up' ? 'fill-emerald-400' : ''}`} />
          <span>{upvotes}</span>
        </button>

        <span className="text-white/20">|</span>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onVote(game.id, 'down');
          }}
          className={`p-1 rounded-lg text-xs font-mono transition-all ${
            userVote === 'down'
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
              : 'text-slate-500 hover:text-rose-300 hover:bg-rose-500/10'
          }`}
          title="Downvote"
          aria-label="Downvote game"
        >
          <ThumbsDown className={`w-3 h-3 ${userVote === 'down' ? 'fill-rose-400' : ''}`} />
        </button>
      </div>
    );
  }

  // Hero / Spotlight or Modal Variant (Prominent & Rich)
  if (variant === 'hero' || variant === 'modal') {
    return (
      <div className="rounded-xl bg-black/60 border border-white/10 p-3.5 space-y-2.5 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 font-mono font-bold text-amber-400 text-sm">
              <Star className="w-4 h-4 fill-amber-400" />
              <span>{currentRating.toFixed(1)}</span>
            </div>
            <span className="text-slate-400 font-mono text-[11px]">
              ({ratingCount} {ratingCount === 1 ? 'review' : 'reviews'})
            </span>
          </div>

          <div className="flex items-center gap-1 text-[11px] font-mono text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
            <Flame className="w-3 h-3 text-cyan-400" />
            <span>{approvalPercent}% Hype Rating</span>
          </div>
        </div>

        {/* 5-Star Interactive Rating & Up/Down Vote Bar */}
        <div className="flex items-center justify-between gap-3 pt-1 border-t border-white/5 flex-wrap">
          {showRatingStars && (
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
                Rate Game Before Launch:
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = (hoverRating !== null ? hoverRating >= star : (userRating ? userRating >= star : currentRating >= star));
                  const isUserSelected = userRating === star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRate(game.id, star);
                      }}
                      className={`p-1 rounded transition-transform hover:scale-125 focus:outline-none ${
                        isUserSelected ? 'ring-1 ring-amber-400' : ''
                      }`}
                      title={getRatingLabel(star)}
                      aria-label={`Rate ${star} star`}
                    >
                      <Star
                        className={`w-4 h-4 transition-colors ${
                          isFilled
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-600 hover:text-amber-300'
                        }`}
                      />
                    </button>
                  );
                })}
                {hoverRating !== null && (
                  <span className="text-[10px] font-mono text-amber-300 ml-1.5 animate-in fade-in">
                    {getRatingLabel(hoverRating)}
                  </span>
                )}
                {hoverRating === null && userRating && (
                  <span className="text-[10px] font-mono text-emerald-400 ml-1.5">
                    Your Vote: {userRating}★
                  </span>
                )}
              </div>
            </div>
          )}

          {showVoteButtons && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onVote(game.id, 'up');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all active:scale-95 ${
                  userVote === 'up'
                    ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/60 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                    : 'bg-black/40 text-slate-300 hover:text-emerald-300 hover:bg-emerald-500/10 border border-white/10'
                }`}
                title="Upvote & Hype this game"
              >
                <ThumbsUp className={`w-3.5 h-3.5 ${userVote === 'up' ? 'fill-emerald-400 text-emerald-400' : ''}`} />
                <span>{upvotes}</span>
                <span className="text-[10px] text-slate-400 font-sans hidden sm:inline">Upvote</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onVote(game.id, 'down');
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono transition-all active:scale-95 ${
                  userVote === 'down'
                    ? 'bg-rose-500/25 text-rose-300 border border-rose-400/60'
                    : 'bg-black/40 text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 border border-white/10'
                }`}
                title="Downvote"
              >
                <ThumbsDown className={`w-3.5 h-3.5 ${userVote === 'down' ? 'fill-rose-400 text-rose-400' : ''}`} />
                <span>{downvotes}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Standard Card Variant (Inline on GameCard)
  return (
    <div className="rounded-xl bg-black/50 border border-white/10 p-2.5 space-y-1.5">
      <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
        <div className="flex items-center gap-1 text-slate-300">
          <span className="text-[10px] uppercase text-slate-400">Vote & Rate:</span>
        </div>
        <div className="flex items-center gap-1 text-amber-400 font-bold">
          <Star className="w-3 h-3 fill-amber-400" />
          <span>{currentRating.toFixed(1)}</span>
          <span className="text-slate-500 text-[10px]">({ratingCount})</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/5">
        {/* Star Rating Strip */}
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => {
            const isFilled = hoverRating !== null ? hoverRating >= star : (userRating ? userRating >= star : currentRating >= star);
            return (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onRate(game.id, star);
                }}
                className="p-0.5 rounded transition-transform hover:scale-125 focus:outline-none"
                title={getRatingLabel(star)}
                aria-label={`Vote ${star} stars`}
              >
                <Star
                  className={`w-3.5 h-3.5 transition-colors ${
                    isFilled
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-600 hover:text-amber-300'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Upvote / Downvote buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onVote(game.id, 'up');
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-mono font-bold transition-all active:scale-95 ${
              userVote === 'up'
                ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/50'
                : 'bg-black/40 text-slate-400 hover:text-emerald-300 hover:bg-emerald-500/10 border border-white/5'
            }`}
            title="Upvote / Like"
          >
            <ThumbsUp className={`w-3 h-3 ${userVote === 'up' ? 'fill-emerald-400 text-emerald-400' : ''}`} />
            <span>{upvotes}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onVote(game.id, 'down');
            }}
            className={`p-1 rounded-lg text-xs font-mono transition-all active:scale-95 ${
              userVote === 'down'
                ? 'bg-rose-500/25 text-rose-300 border border-rose-400/50'
                : 'bg-black/40 text-slate-500 hover:text-rose-300 hover:bg-rose-500/10 border border-white/5'
            }`}
            title="Downvote"
          >
            <ThumbsDown className={`w-3 h-3 ${userVote === 'down' ? 'fill-rose-400 text-rose-400' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
