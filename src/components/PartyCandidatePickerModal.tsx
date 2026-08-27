import React, { useEffect, useState } from 'react';
import { X, CheckSquare, Square, Vote, Sparkles } from 'lucide-react';
import { Game } from '../types';
import { GameIcon } from './GameIcon';

interface PartyCandidatePickerModalProps {
  isOpen: boolean;
  games: Game[];
  onClose: () => void;
  onConfirm: (candidateGameIds: string[]) => void;
}

export const PartyCandidatePickerModal: React.FC<PartyCandidatePickerModalProps> = ({
  isOpen,
  games,
  onClose,
  onConfirm
}) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (isOpen) {
      setSelectedIds(new Set(games.map((g) => g.id)));
    }
  }, [isOpen, games]);

  if (!isOpen) return null;

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allSelected = selectedIds.size === games.length;

  const handleStart = () => {
    const ids = Array.from(selectedIds);
    // Everything selected (or nothing) both mean "no restriction" — the server
    // treats an empty candidate list as unrestricted voting across the pool.
    onConfirm(allSelected || ids.length === 0 ? [] : ids);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-2xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[85vh] rounded-3xl bg-[#080816] border border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col overflow-hidden">
        <div className="absolute inset-0 carbon-pattern opacity-30 pointer-events-none"></div>

        <div className="relative z-10 p-5 sm:p-6 border-b border-white/10 flex items-center justify-between gap-4 bg-black/40">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
              <Vote className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                NEW PARTY VOTE
              </span>
              <h2 className="text-xl sm:text-2xl font-black italic tracking-tight text-white uppercase font-display mt-0.5">
                Pick Candidate Games
              </h2>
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

        <div className="relative z-10 p-5 sm:p-6 overflow-y-auto flex-1 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-400 font-mono">
              Choose which games players can vote on, or leave everything checked to include the whole catalog.
            </p>
            <button
              onClick={() => setSelectedIds(allSelected ? new Set() : new Set(games.map((g) => g.id)))}
              className="shrink-0 flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-cyan-300 hover:text-cyan-200"
            >
              {allSelected ? <Square className="w-3.5 h-3.5" /> : <CheckSquare className="w-3.5 h-3.5" />}
              <span>{allSelected ? 'Clear All' : 'Select All'}</span>
            </button>
          </div>

          <div className="space-y-2">
            {games.map((game) => {
              const checked = selectedIds.has(game.id);
              return (
                <button
                  key={game.id}
                  onClick={() => toggle(game.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                    checked
                      ? 'bg-cyan-500/10 border-cyan-500/40'
                      : 'bg-black/50 border-white/5 hover:border-white/20'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                    checked ? 'bg-cyan-500 border-cyan-300 text-black' : 'border-white/20 text-transparent'
                  }`}>
                    <CheckSquare className="w-3.5 h-3.5" />
                  </div>
                  <div className={`p-1.5 rounded-lg bg-black/60 border border-white/10 ${game.accentText} shrink-0`}>
                    <GameIcon name={game.iconName} className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-white uppercase italic tracking-tight font-display truncate">
                    {game.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 p-5 bg-black/90 border-t border-white/10 flex items-center justify-between gap-3">
          <span className="text-[11px] font-mono text-slate-400">
            {allSelected ? 'All games included' : `${selectedIds.size} of ${games.length} selected`}
          </span>
          <button
            onClick={handleStart}
            disabled={selectedIds.size === 0}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 hover:from-amber-400 hover:to-orange-400 text-black font-black italic uppercase text-xs tracking-wider shadow-lg transition-all active:scale-95 disabled:opacity-40 disabled:pointer-events-none"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start Vote</span>
          </button>
        </div>
      </div>
    </div>
  );
};
