import React from 'react';
import { Gamepad2, Shuffle, Plus, HelpCircle, Activity, Sparkles, QrCode, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Game } from '../types';

interface HeaderProps {
  games: Game[];
  onPlayGame: (game: Game) => void;
  onOpenAddModal: () => void;
  onOpenInfoModal: () => void;
  onOpenPartyVote: () => void;
  favoritesCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  games,
  onPlayGame,
  onOpenAddModal,
  onOpenInfoModal,
  onOpenPartyVote,
  favoritesCount
}) => {
  const handleRandomPlay = () => {
    if (games.length === 0) return;
    const randomIndex = Math.floor(Math.random() * games.length);
    const chosenGame = games[randomIndex];
    
    // Confetti effect
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.2 },
      colors: ['#06b6d4', '#10b981', '#f97316', '#ef4444', '#eab308', '#a855f7']
    });

    onPlayGame(chosenGame);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black/50 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 via-indigo-600 to-purple-700 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/40 glow-cyan-box">
            <Gamepad2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black italic tracking-tighter text-white font-display uppercase">
                PARTY GAME <span className="text-cyan-400">CURATOR</span>
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-mono font-bold bg-cyan-950/60 text-cyan-300 rounded-full border border-cyan-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                {games.length} GAMES
              </span>
            </div>
            <p className="text-[11px] uppercase tracking-widest text-slate-400 font-medium">
              Scan QR • Vote Together • Auto-Launch Winner
            </p>
          </div>
        </div>

        {/* Live operational badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>PARTY NETWORK LIVE</span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          {/* Party Mode QR Vote Button */}
          <button
            id="party-vote-qr-btn"
            onClick={onOpenPartyVote}
            className="flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-black italic uppercase tracking-wider rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 hover:from-amber-400 hover:to-orange-400 text-black border border-amber-300 shadow-[0_0_25px_rgba(245,158,11,0.4)] transition-all active:scale-95 animate-pulse"
            title="Open Party QR Code Voting Screen"
          >
            <QrCode className="w-4 h-4 text-black shrink-0" />
            <span>PARTY QR VOTE</span>
          </button>

          {/* Quick Random Pick */}
          <button
            id="random-pick-btn"
            onClick={handleRandomPlay}
            className="flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 hover:border-cyan-400 transition-all shadow-sm active:scale-95 glow-cyan-box"
            title="Launch a random game"
          >
            <Shuffle className="w-4 h-4 text-cyan-400" />
            <span className="hidden md:inline">Surprise Me</span>
          </button>

          {/* Add Game to Pool */}
          <button
            id="add-game-btn"
            onClick={onOpenAddModal}
            className="flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 hover:border-white/20 transition-all active:scale-95"
            title="Add a custom game link to the pool"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Add Game</span>
          </button>

          {/* Render Hosting Wake-up Guide */}
          <button
            id="hosting-info-btn"
            onClick={onOpenInfoModal}
            className="p-2.5 text-slate-400 hover:text-cyan-300 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            title="Render.com Free Tier Wake-up info"
            aria-label="Hosting info"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

