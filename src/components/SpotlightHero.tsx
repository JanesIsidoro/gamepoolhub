import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, ExternalLink, Copy, Check, Star, Sparkles, ChevronRight, ChevronLeft, Info, Maximize2 } from 'lucide-react';
import { Game } from '../types';
import { GameIcon } from './GameIcon';
import { GameVoteWidget } from './GameVoteWidget';

interface SpotlightHeroProps {
  games: Game[];
  onPlayGame: (game: Game) => void;
  onOpenDetails: (game: Game) => void;
  onCopyLink: (url: string, title: string) => void;
  onVote: (gameId: string, voteType: 'up' | 'down') => void;
  onRate: (gameId: string, ratingValue: number) => void;
  copiedId: string | null;
}

export const SpotlightHero: React.FC<SpotlightHeroProps> = ({
  games,
  onPlayGame,
  onOpenDetails,
  onCopyLink,
  onVote,
  onRate,
  copiedId
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (games.length === 0) return null;

  const activeGame = games[currentIndex % games.length];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % games.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + games.length) % games.length);
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-cyan-500/30 bg-gradient-to-br from-indigo-950/40 via-[#0a0a1a] to-black shadow-2xl p-6 sm:p-8 glow-cyan-box">
      {/* Carbon pattern texture */}
      <div className="absolute inset-0 carbon-pattern opacity-40 pointer-events-none"></div>

      {/* Ambient background glows */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Info Column */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> SPOTLIGHT NODE
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold uppercase bg-black/60 text-slate-300 border border-white/10">
              {activeGame.genreTag || activeGame.category}
            </span>
            {activeGame.badge && (
              <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold uppercase ${activeGame.accentBg} ${activeGame.accentText} border ${activeGame.accentBorder}`}>
                {activeGame.badge}
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeGame.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-3"
            >
              <div className="flex items-start gap-4">
                <div className={`p-3.5 rounded-2xl bg-black/60 border border-white/15 ${activeGame.accentText} shadow-inner shrink-0`}>
                  <GameIcon name={activeGame.iconName} className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-4xl font-black italic tracking-tighter text-white uppercase font-display">
                    {activeGame.title}
                  </h2>
                  <div className={`h-1 w-16 ${activeGame.accentLine || 'bg-cyan-400'} rounded-full mt-1.5 mb-2`}></div>
                  <p className="text-xs sm:text-sm text-cyan-300/80 font-mono flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {activeGame.url.replace(/^https?:\/\//, '')}
                  </p>
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {activeGame.description}
              </p>

              {/* Tags & Controls */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {activeGame.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono uppercase px-2.5 py-1 rounded-md bg-black/50 text-slate-300 border border-white/10"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Interactive Pre-Launch Voting Widget */}
              <div className="pt-2">
                <GameVoteWidget
                  game={activeGame}
                  onVote={onVote}
                  onRate={onRate}
                  variant="hero"
                />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              id={`spotlight-play-${activeGame.id}`}
              onClick={() => onPlayGame(activeGame)}
              className={`flex items-center gap-2.5 px-6 py-3.5 rounded-xl ${activeGame.buttonBg || 'bg-cyan-600 hover:bg-cyan-500 text-white'} font-black italic uppercase tracking-wider text-sm shadow-lg transition-all active:scale-95 cursor-pointer`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>LAUNCH GAME</span>
            </button>

            <a
              id={`spotlight-ext-${activeGame.id}`}
              href={activeGame.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-3.5 rounded-xl bg-black/50 hover:bg-black/80 text-slate-200 font-bold uppercase tracking-wider text-xs border border-white/10 hover:border-white/25 transition-all"
            >
              <ExternalLink className="w-4 h-4 text-slate-400" />
              <span>Direct Link</span>
            </a>

            <button
              id={`spotlight-copy-${activeGame.id}`}
              onClick={() => onCopyLink(activeGame.url, activeGame.title)}
              className="p-3.5 rounded-xl bg-black/50 hover:bg-black/80 text-slate-300 border border-white/10 hover:text-white transition-all"
              title="Copy Game Link"
              aria-label="Copy game URL"
            >
              {copiedId === activeGame.url ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={() => onOpenDetails(activeGame)}
              className="p-3.5 rounded-xl bg-black/50 hover:bg-black/80 text-slate-300 border border-white/10 hover:text-white transition-all"
              title="View Game Details & Tips"
              aria-label="View game details"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Preview Card & Navigator */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <div className="w-full relative rounded-2xl border border-white/10 bg-black/60 backdrop-blur-md p-5 overflow-hidden shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 text-xs text-slate-400 font-mono">
              <span className="font-bold uppercase tracking-widest text-cyan-400">ARCADE ROSTER</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handlePrev}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors"
                  aria-label="Previous game"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 font-mono text-slate-300 text-xs">
                  {currentIndex + 1} / {games.length}
                </span>
                <button
                  onClick={handleNext}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors"
                  aria-label="Next game"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick mini-grid list */}
            <div className="mt-3 space-y-2 max-h-56 overflow-y-auto pr-1">
              {games.map((g, index) => {
                const isSelected = index === currentIndex;
                return (
                  <button
                    key={g.id}
                    onClick={() => setCurrentIndex(index)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all ${
                      isSelected
                        ? 'bg-cyan-500/20 border border-cyan-500/50 text-white font-bold'
                        : 'bg-white/5 hover:bg-white/10 border border-white/5 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className={`p-1.5 rounded-lg bg-black/50 ${g.accentText}`}>
                        <GameIcon name={g.iconName} className="w-4 h-4" />
                      </div>
                      <span className="truncate text-xs uppercase tracking-wide font-medium">{g.title}</span>
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-black/50 text-slate-400 shrink-0 ml-2 border border-white/5">
                      {g.genreTag || g.category.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
