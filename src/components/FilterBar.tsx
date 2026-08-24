import React from 'react';
import { Search, Filter, LayoutGrid, List, Sparkles, Star, ArrowUpDown, X } from 'lucide-react';
import { CATEGORIES } from '../data/defaultGames';
import { SortOption, ViewLayout } from '../types';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: string;
  onCategorySelect: (cat: string) => void;
  sortOption: SortOption;
  onSortChange: (sort: SortOption) => void;
  viewLayout: ViewLayout;
  onLayoutChange: (layout: ViewLayout) => void;
  favoritesOnly: boolean;
  onToggleFavorites: () => void;
  favoritesCount: number;
  totalGames: number;
  filteredCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategorySelect,
  sortOption,
  onSortChange,
  viewLayout,
  onLayoutChange,
  favoritesOnly,
  onToggleFavorites,
  favoritesCount,
  totalGames,
  filteredCount
}) => {
  return (
    <div className="space-y-4">
      {/* Search and Layout Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="game-search-input"
            type="text"
            placeholder="Search games, keywords, genres..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-black/50 border border-white/10 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all font-sans"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort & View toggles */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Favorites filter toggle button */}
          <button
            id="toggle-favorites-btn"
            onClick={onToggleFavorites}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-mono uppercase font-bold border transition-all ${
              favoritesOnly
                ? 'bg-amber-500/20 border-amber-400/60 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                : 'bg-black/40 border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20'
            }`}
            title="Show only favorites"
          >
            <Star className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span>Favorites ({favoritesCount})</span>
          </button>

          {/* Sort Selector */}
          <div className="relative">
            <select
              id="sort-select"
              value={sortOption}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="appearance-none pl-3 pr-8 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono uppercase font-bold text-slate-300 focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="default">Default Order</option>
              <option value="upvotes-desc">Most Upvoted / Hype 🔥</option>
              <option value="rating-desc">Highest Rated ⭐</option>
              <option value="name-asc">Name (A - Z)</option>
              <option value="name-desc">Name (Z - A)</option>
              <option value="category">By Category</option>
            </select>
            <ArrowUpDown className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Layout buttons */}
          <div className="flex items-center rounded-xl bg-black/40 border border-white/10 p-1">
            <button
              id="layout-grid-btn"
              onClick={() => onLayoutChange('grid')}
              className={`p-2 rounded-lg transition-colors ${
                viewLayout === 'grid'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Grid View"
              aria-label="Grid layout"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              id="layout-compact-btn"
              onClick={() => onLayoutChange('compact')}
              className={`p-2 rounded-lg transition-colors ${
                viewLayout === 'compact'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Compact List View"
              aria-label="Compact layout"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => onCategorySelect(cat)}
              className={`px-4 py-2 rounded-xl font-mono uppercase tracking-wider text-[11px] whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-cyan-400 text-black font-black shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                  : 'bg-black/40 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 hover:border-white/20'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Results summary if filtered */}
      {(searchQuery || selectedCategory !== 'All' || favoritesOnly) && (
        <div className="flex items-center justify-between text-xs text-slate-400 px-1 font-mono">
          <span>
            Filtering: <strong className="text-cyan-300">{filteredCount}</strong> of {totalGames} arcade units
          </span>
          <button
            onClick={() => {
              onSearchChange('');
              onCategorySelect('All');
              if (favoritesOnly) onToggleFavorites();
            }}
            className="text-cyan-400 hover:text-cyan-300 font-bold uppercase underline underline-offset-4"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
