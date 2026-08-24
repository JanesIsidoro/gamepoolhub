import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Maximize2,
  Minimize2,
  RotateCcw,
  ExternalLink,
  Copy,
  Check,
  HelpCircle,
  Sparkles,
  Gamepad2
} from 'lucide-react';
import { Game } from '../types';
import { GameIcon } from './GameIcon';
import { GameVoteWidget } from './GameVoteWidget';

interface GameTheaterModalProps {
  game: Game | null;
  onClose: () => void;
  onCopyLink: (url: string, title: string) => void;
  onVote: (gameId: string, voteType: 'up' | 'down') => void;
  onRate: (gameId: string, ratingValue: number) => void;
  isCopied: boolean;
}

export const GameTheaterModal: React.FC<GameTheaterModalProps> = ({
  game,
  onClose,
  onCopyLink,
  onVote,
  onRate,
  isCopied
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showTips, setShowTips] = useState(false);

  useEffect(() => {
    if (game) {
      setIsLoading(true);
      setIframeKey((prev) => prev + 1);
    }
  }, [game?.url]);

  if (!game) return null;

  const handleRefresh = () => {
    setIsLoading(true);
    setIframeKey((prev) => prev + 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/90 backdrop-blur-2xl animate-in fade-in duration-200">
      <div
        className={`relative w-full flex flex-col rounded-2xl bg-[#080816] border border-cyan-500/40 shadow-2xl overflow-hidden transition-all duration-300 glow-cyan-box ${
          isFullscreen ? 'h-full max-w-full rounded-none border-none' : 'h-[92vh] max-w-6xl'
        }`}
      >
        {/* Top Control Navigation Bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-black/90 border-b border-white/10 shrink-0 gap-3">
          {/* Game Title & Status */}
          <div className="flex items-center gap-3 min-w-0">
            <div className={`p-2 rounded-xl bg-black/60 ${game.accentText} border border-white/10 shrink-0`}>
              <GameIcon name={game.iconName} className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black italic text-white uppercase tracking-tight font-display truncate">
                  {game.title}
                </h2>
                <span className={`hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-md ${game.accentBg} ${game.accentText} border ${game.accentBorder}`}>
                  {game.genreTag || game.category}
                </span>
              </div>
              <div className="text-[11px] text-cyan-400/80 font-mono truncate hidden md:block">
                {game.url}
              </div>
            </div>
          </div>

          {/* Action Bar Tools */}
          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            {/* Quick Voting in Theater */}
            <div className="hidden sm:block">
              <GameVoteWidget
                game={game}
                onVote={onVote}
                onRate={onRate}
                variant="compact"
              />
            </div>

            {/* Show Tips Toggle */}
            {game.tips && game.tips.length > 0 && (
              <button
                onClick={() => setShowTips(!showTips)}
                className={`p-2 rounded-xl text-xs font-mono font-bold uppercase flex items-center gap-1.5 border transition-all ${
                  showTips
                    ? 'bg-cyan-500 text-black border-cyan-400 font-black'
                    : 'bg-black/40 text-slate-300 hover:text-white border-white/10 hover:border-white/20'
                }`}
                title="Controls & Tips"
              >
                <HelpCircle className="w-4 h-4" />
                <span className="hidden lg:inline">TIPS</span>
              </button>
            )}

            {/* Reload iframe */}
            <button
              onClick={handleRefresh}
              className="p-2 rounded-xl bg-black/40 hover:bg-black/80 text-slate-300 hover:text-white border border-white/10 hover:border-white/20 transition-colors"
              title="Reload Game"
              aria-label="Reload Game"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Copy link */}
            <button
              onClick={() => onCopyLink(game.url, game.title)}
              className="p-2 rounded-xl bg-black/40 hover:bg-black/80 text-slate-300 hover:text-white border border-white/10 hover:border-white/20 transition-colors"
              title="Copy URL"
              aria-label="Copy URL"
            >
              {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>

            {/* Open in external new tab */}
            <a
              href={game.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl ${game.buttonBg} text-xs font-black italic uppercase tracking-wider transition-all shadow-md`}
              title="Open full game in separate tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">OPEN TAB</span>
            </a>

            {/* Fullscreen inside page */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl bg-black/40 hover:bg-black/80 text-slate-300 hover:text-white border border-white/10 hover:border-white/20 transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              aria-label="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Close Modal */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 border border-rose-500/40 transition-colors ml-1"
              title="Close Theater"
              aria-label="Close Game"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Iframe Viewport Container */}
        <div className="relative flex-1 bg-black overflow-hidden flex items-center justify-center">
          {/* Loading / Render Spin-up Indicator */}
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 z-10 p-6 text-center space-y-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl border-4 border-cyan-500/20 border-t-cyan-400 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Gamepad2 className="w-6 h-6 text-cyan-400" />
                </div>
              </div>

              <div className="max-w-md space-y-1">
                <h3 className="text-lg font-black italic text-white uppercase font-display">
                  CONNECTING TO {game.title}...
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Loading instance from Render cloud. Free tier instances spin up in ~30s if hibernated.
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <a
                  href={game.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-xs font-black italic uppercase px-5 py-2.5 rounded-xl ${game.buttonBg} transition-all flex items-center gap-1.5 shadow-lg`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Launch in Separate Tab</span>
                </a>
              </div>
            </div>
          )}

          {/* Actual Embedded Game Frame */}
          <iframe
            key={iframeKey}
            src={game.url}
            title={game.title}
            className="w-full h-full border-0 bg-black"
            allow="autoplay; fullscreen; accelerometer; gyroscope; gamepad; keyboard"
            onLoad={() => setIsLoading(false)}
          />

          {/* Quick Tips Slide-over if toggled */}
          <AnimatePresence>
            {showTips && (
              <motion.div
                initial={{ opacity: 0, x: 200 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 200 }}
                className="absolute top-4 right-4 max-w-sm w-full p-5 rounded-2xl bg-black/90 border border-cyan-500/40 shadow-2xl backdrop-blur-xl z-20 space-y-3 text-xs text-slate-200 glow-cyan-box"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="font-black italic text-cyan-300 uppercase tracking-wider flex items-center gap-1.5 font-display text-sm">
                    <Sparkles className="w-4 h-4 text-cyan-400" /> CONTROLS & TACTICS
                  </span>
                  <button
                    onClick={() => setShowTips(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-slate-200 font-mono text-xs">{game.controlsSummary}</p>
                {game.tips && (
                  <ul className="space-y-1.5 text-slate-300 list-disc list-inside pt-1">
                    {game.tips.map((t, idx) => (
                      <li key={idx} className="leading-relaxed">{t}</li>
                    ))}
                  </ul>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
