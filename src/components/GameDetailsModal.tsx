import React, { useState } from 'react';
import {
  X,
  Play,
  ExternalLink,
  Copy,
  Check,
  Star,
  Sparkles,
  Gamepad2,
  Tag,
  BookOpen,
  Award,
  Save,
  Zap
} from 'lucide-react';
import { Game } from '../types';
import { GameIcon } from './GameIcon';
import { GameVoteWidget } from './GameVoteWidget';

interface GameDetailsModalProps {
  game: Game | null;
  onClose: () => void;
  onPlay: (game: Game) => void;
  onToggleFavorite: (id: string) => void;
  onCopyLink: (url: string, title: string) => void;
  onVote: (gameId: string, voteType: 'up' | 'down') => void;
  onRate: (gameId: string, ratingValue: number) => void;
  onSaveNotes: (id: string, notes: string, highScore: string) => void;
  isCopied: boolean;
}

export const GameDetailsModal: React.FC<GameDetailsModalProps> = ({
  game,
  onClose,
  onPlay,
  onToggleFavorite,
  onCopyLink,
  onVote,
  onRate,
  onSaveNotes,
  isCopied
}) => {
  if (!game) return null;

  const [notes, setNotes] = useState(game.notes || '');
  const [highScore, setHighScore] = useState(game.highScore || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = () => {
    onSaveNotes(game.id, notes, highScore);
    setSavedSuccess(false);
    setTimeout(() => setSavedSuccess(true), 50);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#080816] border border-cyan-500/40 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col glow-cyan-box">
        {/* Banner Top */}
        <div className={`p-6 bg-gradient-to-r ${game.cardGradient || game.accentGradient} border-b border-white/10 relative overflow-hidden`}>
          <div className="absolute inset-0 carbon-pattern opacity-40 pointer-events-none"></div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-black/60 hover:bg-black text-slate-300 hover:text-white border border-white/10 transition-colors z-10"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative z-10 flex items-center gap-4">
            <div className={`p-4 rounded-2xl bg-black/70 ${game.accentText} border border-white/20 shadow-xl`}>
              <GameIcon name={game.iconName} className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded-md ${game.accentBg} ${game.accentText} border ${game.accentBorder}`}>
                  {game.genreTag || game.category}
                </span>
                <span className="flex items-center gap-1 text-xs font-mono font-bold text-amber-300 bg-black/50 px-2 py-0.5 rounded border border-amber-400/30">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {game.rating.toFixed(1)}
                </span>
              </div>
              <h2 className="text-2xl font-black italic text-white mt-1 uppercase font-display tracking-tight">
                {game.title}
              </h2>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-slate-200">
          {/* Direct Link Box */}
          <div className="p-3.5 rounded-xl bg-black/60 border border-white/10 flex items-center justify-between gap-3">
            <div className="min-w-0 font-mono text-xs text-cyan-400 truncate">
              {game.url}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => onCopyLink(game.url, game.title)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-slate-200 font-mono uppercase font-bold flex items-center gap-1.5 transition-colors"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopied ? 'COPIED' : 'COPY'}</span>
              </button>
              <a
                href={game.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
                title="Open directly in new tab"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Voting Station */}
          <div>
            <GameVoteWidget
              game={game}
              onVote={onVote}
              onRate={onRate}
              variant="modal"
            />
          </div>

          {/* Overview */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-1.5">
              BRIEFING / SYNOPSIS
            </h4>
            <p className="text-sm text-slate-300 leading-relaxed font-sans">
              {game.description}
            </p>
          </div>

          {/* Controls */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-1.5 flex items-center gap-1.5">
              <Gamepad2 className="w-4 h-4 text-cyan-400" /> CONTROLS & COMMAND SCHEME
            </h4>
            <div className="p-3.5 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-slate-300">
              {game.controlsSummary}
            </div>
          </div>

          {/* Strategy Tips */}
          {game.tips && game.tips.length > 0 && (
            <div>
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" /> TACTICAL PRO TIPS
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside bg-black/60 p-3.5 rounded-xl border border-white/10">
                {game.tips.map((tip, idx) => (
                  <li key={idx} className="leading-relaxed">{tip}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Personal Record & Notes */}
          <div className="pt-3 border-t border-white/10 space-y-3">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-400" /> LOCAL PILOT LOGBOOK
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1">
                  High Score / Record
                </label>
                <input
                  type="text"
                  placeholder="e.g. 14,250 pts / Wave 18"
                  value={highScore}
                  onChange={(e) => setHighScore(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/70 border border-white/10 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1">
                  Tactics & Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Save boost for hairpin corner"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/70 border border-white/10 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-mono uppercase font-bold border border-white/10 transition-colors"
              >
                {savedSuccess ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
                <span>{savedSuccess ? 'RECORD SAVED' : 'SAVE TO LOGBOOK'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-black/80 border-t border-white/10 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={() => onToggleFavorite(game.id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold uppercase border transition-all ${
              game.isFavorite
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                : 'bg-black/50 text-slate-400 hover:text-slate-200 border-white/10'
            }`}
          >
            <Star className={`w-4 h-4 ${game.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span>{game.isFavorite ? 'FAVORITED' : 'ADD FAVORITE'}</span>
          </button>

          <div className="flex items-center gap-2">
            <a
              href={game.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-black/60 hover:bg-black text-slate-200 text-xs font-mono uppercase font-bold border border-white/10 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>NEW TAB</span>
            </a>

            <button
              onClick={() => {
                onClose();
                onPlay(game);
              }}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl ${game.buttonBg} text-xs font-black italic uppercase tracking-wider shadow-lg transition-all active:scale-95`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>LAUNCH THEATER</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
