import React, { useState } from 'react';
import { X, Plus, Sparkles, Link2, Tag, Layers, Zap } from 'lucide-react';
import { Game } from '../types';
import { CATEGORIES } from '../data/defaultGames';

interface AddGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddGame: (game: Game) => void;
}

export const AddGameModal: React.FC<AddGameModalProps> = ({
  isOpen,
  onClose,
  onAddGame
}) => {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<string>('Arcade & Runner');
  const [description, setDescription] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [controls, setControls] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a game title.');
      return;
    }
    if (!url.trim()) {
      setError('Please provide a valid game link / URL.');
      return;
    }

    let finalUrl = url.trim();
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = 'https://' + finalUrl;
    }

    const tags = tagInput
      ? tagInput.split(',').map((t) => t.trim()).filter(Boolean)
      : ['Web Game', category.split(' ')[0]];

    const newGame: Game = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      url: finalUrl,
      category: category,
      shortTagline: description.trim() || `Custom web game in the ${category} category.`,
      description: description.trim() || 'A custom player-added web game ready to play.',
      tags: tags,
      accentGradient: 'from-cyan-500/20 via-blue-500/10 to-transparent',
      accentBorder: 'border-cyan-500/30',
      accentBorderHover: 'hover:border-cyan-400',
      accentBg: 'bg-cyan-500/10',
      accentText: 'text-cyan-400',
      iconName: 'Gamepad2',
      badge: 'CUSTOM',
      rating: 5.0,
      controlsSummary: controls.trim() || 'Standard Keyboard & Mouse / Touch controls',
      isCustom: true,
      isFavorite: false,
      cardGradient: 'from-cyan-950/40 via-[#0a0a1a] to-black',
      glowClass: 'glow-cyan-box',
      accentLine: 'bg-gradient-to-r from-cyan-400 to-blue-500',
      buttonBg: 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-black hover:from-cyan-300 hover:to-blue-400',
      genreTag: category.toUpperCase()
    };

    onAddGame(newGame);
    onClose();
    setTitle('');
    setUrl('');
    setDescription('');
    setTagInput('');
    setControls('');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl bg-[#080816] border border-cyan-500/40 shadow-2xl overflow-hidden glow-cyan-box">
        <div className="absolute inset-0 carbon-pattern opacity-30 pointer-events-none"></div>

        {/* Header */}
        <div className="relative z-10 p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black italic text-white uppercase tracking-wide font-display">
                DEPLOY GAME TO POOL
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Host link, sandbox, or Render prototype endpoint
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white bg-black/40 hover:bg-black border border-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="relative z-10 p-6 space-y-4 font-mono">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
              GAME TITLE *
            </label>
            <input
              type="text"
              placeholder="e.g. Space Defender 3000"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/10 focus:border-cyan-400 text-sm text-slate-100 placeholder-slate-600 outline-none font-sans"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
              GAME LINK / LIVE URL *
            </label>
            <input
              type="text"
              placeholder="e.g. https://my-game.onrender.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/10 focus:border-cyan-400 text-sm text-cyan-300 placeholder-slate-600 outline-none font-mono"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                CATEGORY
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black/70 border border-white/10 text-xs text-slate-200 focus:border-cyan-400 outline-none"
              >
                {CATEGORIES.filter((c) => c !== 'All' && c !== 'Favorites').map((c) => (
                  <option key={c} value={c} className="bg-slate-900 text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                TAGS (COMMA SEPARATED)
              </label>
              <input
                type="text"
                placeholder="Indie, 2D, Pixel"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black/70 border border-white/10 text-xs text-slate-100 placeholder-slate-600 outline-none font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
              SYNOPSIS / TAGLINE
            </label>
            <textarea
              rows={2}
              placeholder="Short overview of game mechanics and objectives..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-black/70 border border-white/10 focus:border-cyan-400 text-xs text-slate-100 placeholder-slate-600 outline-none resize-none font-sans"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
              CONTROLS SUMMARY
            </label>
            <input
              type="text"
              placeholder="e.g. WASD to move, Mouse click to shoot"
              value={controls}
              onChange={(e) => setControls(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/70 border border-white/10 text-xs text-slate-100 placeholder-slate-600 outline-none font-sans"
            />
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-black/50 hover:bg-black text-xs font-bold uppercase text-slate-300 border border-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-black text-xs font-black italic uppercase tracking-wider shadow-lg transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>DEPLOY TO POOL</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
