import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, ExternalLink, Star, ThumbsUp, ThumbsDown, Flame, Sparkles, Check, ChevronRight } from 'lucide-react';
import { Game } from '../types';
import { GameIcon } from './GameIcon';

interface PreLaunchVoteModalProps {
  isOpen: boolean;
  game: Game | null;
  onClose: () => void;
  onConfirmLaunch: (game: Game, openExternal?: boolean) => void;
  onVote: (gameId: string, voteType: 'up' | 'down') => void;
  onRate: (gameId: string, ratingValue: number) => void;
}

export const PreLaunchVoteModal: React.FC<PreLaunchVoteModalProps> = ({
  isOpen,
  game,
  onClose,
  onConfirmLaunch,
  onVote,
  onRate
}) => {
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [selectedVoteType, setSelectedVoteType] = useState<'up' | 'down' | null>(null);
  const [hasVotedNow, setHasVotedNow] = useState(false);

  if (!isOpen || !game) return null;

  const currentRating = game.rating || 4.8;
  const ratingCount = game.ratingCount || 100;
  const upvotes = game.upvotes || 200;
  const downvotes = game.downvotes || 10;
  const totalVotes = upvotes + downvotes;
  const approvalPercent = totalVotes > 0 ? Math.round((upvotes / totalVotes) * 100) : 95;

  const handleStarClick = (rating: number) => {
    setSelectedRating(rating);
    onRate(game.id, rating);
    setHasVotedNow(true);
  };

  const handleVoteTypeClick = (voteType: 'up' | 'down') => {
    setSelectedVoteType(voteType);
    onVote(game.id, voteType);
    setHasVotedNow(true);
  };

  const handleVoteAndLaunch = (openExternal = false) => {
    if (selectedRating !== null) {
      onRate(game.id, selectedRating);
    }
    if (selectedVoteType !== null) {
      onVote(game.id, selectedVoteType);
    }
    onConfirmLaunch(game, openExternal);
  };

  const getRatingLabel = (val: number) => {
    switch (val) {
      case 5: return '⭐⭐⭐⭐⭐ Masterpiece';
      case 4: return '⭐⭐⭐⭐ Great Experience';
      case 3: return '⭐⭐⭐ Good Fun';
      case 2: return '⭐⭐ Fair';
      case 1: return '⭐ Needs Work';
      default: return '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl bg-[#080816] border border-cyan-500/40 shadow-2xl overflow-hidden glow-cyan-box">
        {/* Carbon Pattern */}
        <div className="absolute inset-0 carbon-pattern opacity-30 pointer-events-none"></div>

        {/* Header */}
        <div className="relative z-10 p-6 border-b border-white/10 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`p-3 rounded-2xl bg-black/60 border border-white/15 ${game.accentText} shrink-0`}>
              <GameIcon name={game.iconName} className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${game.accentText}`}>
                  {game.genreTag || game.category}
                </span>
                <span className="text-white/20">•</span>
                <span className="text-[10px] font-mono text-cyan-300">PRE-LAUNCH REVIEW</span>
              </div>
              <h3 className="text-xl font-black italic tracking-tight text-white uppercase font-display">
                {game.title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white bg-black/40 hover:bg-black border border-white/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="relative z-10 p-6 space-y-5">
          {/* Quick tagline */}
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
            {game.shortTagline || game.description}
          </p>

          {/* Voting & Rating Station */}
          <div className="p-4 rounded-xl bg-black/70 border border-cyan-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-mono font-bold uppercase tracking-wide text-cyan-300">
                  Cast Your Vote
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-mono text-amber-400 font-bold bg-black/50 px-2 py-0.5 rounded border border-white/10">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span>{currentRating.toFixed(1)}</span>
                <span className="text-slate-400 text-[10px]">({ratingCount} votes)</span>
              </div>
            </div>

            {/* 5-Star Interactive Rating */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase text-slate-400 flex items-center justify-between">
                <span>1. Select Star Rating:</span>
                <span className="text-amber-300 font-bold">
                  {hoverRating ? getRatingLabel(hoverRating) : (selectedRating ? getRatingLabel(selectedRating) : (game.userRating ? `Your rating: ${game.userRating}★` : 'Click to rate'))}
                </span>
              </div>

              <div className="flex items-center justify-center gap-2 py-2 bg-black/50 rounded-xl border border-white/5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isHovered = hoverRating !== null && hoverRating >= star;
                  const isSelected = selectedRating !== null ? selectedRating >= star : (game.userRating ? game.userRating >= star : false);
                  const isFilled = isHovered || isSelected;

                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => handleStarClick(star)}
                      className="p-1.5 transition-transform hover:scale-125 active:scale-95 focus:outline-none"
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          isFilled
                            ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                            : 'text-slate-600 hover:text-amber-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Upvote vs Downvote Bar */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase text-slate-400">
                2. Community Recommendation:
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleVoteTypeClick('up')}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-mono font-bold uppercase transition-all active:scale-95 ${
                    (selectedVoteType === 'up' || (!selectedVoteType && game.userVote === 'up'))
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                      : 'bg-black/50 text-slate-300 hover:text-emerald-300 hover:bg-emerald-500/10 border-white/10'
                  }`}
                >
                  <ThumbsUp className={`w-4 h-4 ${(selectedVoteType === 'up' || game.userVote === 'up') ? 'fill-emerald-400' : ''}`} />
                  <span>Recommend ({upvotes})</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleVoteTypeClick('down')}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-mono font-bold uppercase transition-all active:scale-95 ${
                    (selectedVoteType === 'down' || (!selectedVoteType && game.userVote === 'down'))
                      ? 'bg-rose-500/20 text-rose-300 border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
                      : 'bg-black/50 text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 border-white/10'
                  }`}
                >
                  <ThumbsDown className={`w-4 h-4 ${(selectedVoteType === 'down' || game.userVote === 'down') ? 'fill-rose-400' : ''}`} />
                  <span>Downvote ({downvotes})</span>
                </button>
              </div>
            </div>

            {hasVotedNow && (
              <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2 animate-in fade-in">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Vote saved! Ready to launch node.</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="relative z-10 p-6 bg-black/80 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onConfirmLaunch(game, false)}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-black/50 hover:bg-black text-xs font-mono text-slate-400 hover:text-white border border-white/10 transition-colors"
          >
            Skip & Launch
          </button>

          <div className="w-full sm:w-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleVoteAndLaunch(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-black/60 hover:bg-black text-slate-200 hover:text-white border border-white/15 text-xs font-bold uppercase transition-all"
              title="Open in new browser tab"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              <span>New Tab</span>
            </button>

            <button
              type="button"
              onClick={() => handleVoteAndLaunch(false)}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl ${game.buttonBg || 'bg-cyan-500 hover:bg-cyan-400 text-black'} text-xs font-black italic uppercase tracking-wider shadow-lg transition-all active:scale-95`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>VOTE & LAUNCH</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
