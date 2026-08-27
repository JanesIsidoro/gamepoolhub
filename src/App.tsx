/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { SpotlightHero } from './components/SpotlightHero';
import { QuickLinkBar } from './components/QuickLinkBar';
import { FilterBar } from './components/FilterBar';
import { GameCard } from './components/GameCard';
import { GameTheaterModal } from './components/GameTheaterModal';
import { GameDetailsModal } from './components/GameDetailsModal';
import { PreLaunchVoteModal } from './components/PreLaunchVoteModal';
import { PartyQRCodeModal } from './components/PartyQRCodeModal';
import { PartyVoterView } from './components/PartyVoterView';
import { PartyCandidatePickerModal } from './components/PartyCandidatePickerModal';
import { AddGameModal } from './components/AddGameModal';
import { HostingInfoModal } from './components/HostingInfoModal';
import { ToastContainer, ToastMessage } from './components/Toast';
import { INITIAL_GAMES } from './data/defaultGames';
import { Game, SortOption, ViewLayout, PartySession } from './types';
import { createPartyRoom, relayRoomReady } from './utils/partySync';
import { pingGamesAwake } from './utils/wakeGames';
import {
  Gamepad2,
  Sparkles,
  RotateCcw,
  ExternalLink,
  Layers,
  Heart,
  Share2,
  Vote,
  QrCode
} from 'lucide-react';

const STORAGE_KEY = 'game_pool_custom_data_v1';
const FAVORITES_KEY = 'game_pool_favorites_v1';
const RECORDS_KEY = 'game_pool_records_v1';
const VOTES_KEY = 'game_pool_votes_v1';

interface SavedVoteData {
  userVote?: 'up' | 'down' | null;
  userRating?: number | null;
  upvotesDelta?: number;
  downvotesDelta?: number;
  ratingCountDelta?: number;
  customRating?: number;
}

export default function App() {
  // Master games list
  const [games, setGames] = useState<Game[]>(() => {
    try {
      const savedCustom = localStorage.getItem(STORAGE_KEY);
      const savedFavs = localStorage.getItem(FAVORITES_KEY);
      const savedRecords = localStorage.getItem(RECORDS_KEY);
      const savedVotes = localStorage.getItem(VOTES_KEY);

      const favMap: Record<string, boolean> = savedFavs ? JSON.parse(savedFavs) : {};
      const recordMap: Record<string, { notes?: string; highScore?: string }> = savedRecords ? JSON.parse(savedRecords) : {};
      const votesMap: Record<string, SavedVoteData> = savedVotes ? JSON.parse(savedVotes) : {};

      const baseWithState = INITIAL_GAMES.map((g) => {
        const voteInfo = votesMap[g.id] || {};
        const upvotes = (g.upvotes || 200) + (voteInfo.upvotesDelta || 0);
        const downvotes = (g.downvotes || 10) + (voteInfo.downvotesDelta || 0);
        const rating = voteInfo.customRating !== undefined ? voteInfo.customRating : g.rating;
        const ratingCount = (g.ratingCount || 100) + (voteInfo.ratingCountDelta || 0);

        return {
          ...g,
          isFavorite: !!favMap[g.id],
          notes: recordMap[g.id]?.notes || '',
          highScore: recordMap[g.id]?.highScore || '',
          userVote: voteInfo.userVote || null,
          userRating: voteInfo.userRating || null,
          upvotes,
          downvotes,
          rating,
          ratingCount
        };
      });

      if (savedCustom) {
        const customGames: Game[] = JSON.parse(savedCustom);
        const customWithState = customGames.map((g) => {
          const voteInfo = votesMap[g.id] || {};
          const upvotes = (g.upvotes || 50) + (voteInfo.upvotesDelta || 0);
          const downvotes = (g.downvotes || 2) + (voteInfo.downvotesDelta || 0);
          const rating = voteInfo.customRating !== undefined ? voteInfo.customRating : g.rating;
          const ratingCount = (g.ratingCount || 20) + (voteInfo.ratingCountDelta || 0);

          return {
            ...g,
            isFavorite: !!favMap[g.id],
            notes: recordMap[g.id]?.notes || '',
            highScore: recordMap[g.id]?.highScore || '',
            userVote: voteInfo.userVote || null,
            userRating: voteInfo.userRating || null,
            upvotes,
            downvotes,
            rating,
            ratingCount
          };
        });
        return [...baseWithState, ...customWithState];
      }

      return baseWithState;
    } catch {
      return INITIAL_GAMES;
    }
  });

  // Filters and UI states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [viewLayout, setViewLayout] = useState<ViewLayout>('grid');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  // Modals & Active Viewers
  const [theaterGame, setTheaterGame] = useState<Game | null>(null);
  const [detailsGame, setDetailsGame] = useState<Game | null>(null);
  const [preLaunchGame, setPreLaunchGame] = useState<Game | null>(null);
  const [isPreLaunchModalOpen, setIsPreLaunchModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isHostingInfoOpen, setIsHostingInfoOpen] = useState(false);

  // Party QR Voting Session State
  const [isPartyVoteOpen, setIsPartyVoteOpen] = useState(false);
  const [isCandidatePickerOpen, setIsCandidatePickerOpen] = useState(false);
  const [partySession, setPartySession] = useState<PartySession | null>(null);
  const [activeVoterRoomCode, setActiveVoterRoomCode] = useState<string | null>(null);
  const [lastCandidateIds, setLastCandidateIds] = useState<string[]>([]);

  // Detect ?room=XXXX&view=voter in URL on initial load
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const room = urlParams.get('room');
      const view = urlParams.get('view');
      if (room && view === 'voter') {
        setActiveVoterRoomCode(room.toUpperCase());
      }
    } catch {
      // ignore url parse error
    }
  }, []);

  // Wake up every hibernating Render free-tier game the moment the hub loads,
  // so they're already warming up well before any vote concludes.
  useEffect(() => {
    pingGamesAwake(games);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Host clicks "PARTY QR VOTE" — pick candidate games before opening the room
  const handleOpenPartyVote = () => {
    setIsCandidatePickerOpen(true);
  };

  const startPartyRoom = async (candidateGameIds: string[]) => {
    setIsCandidatePickerOpen(false);
    setLastCandidateIds(candidateGameIds);

    const candidateGames = candidateGameIds.length
      ? games.filter((g) => candidateGameIds.includes(g.id))
      : games;
    pingGamesAwake(candidateGames);

    try {
      const session = await createPartyRoom(candidateGameIds.length ? candidateGameIds : undefined);
      setPartySession(session);
      setIsPartyVoteOpen(true);
      addToast('success', 'New Party Room Created!', `Share Room Code #${session.roomCode} or scan QR!`);
    } catch {
      addToast('warning', 'Connection Error', 'Could not create the party room. Check your connection and try again.');
    }
  };

  const handleConfirmCandidates = (candidateGameIds: string[]) => {
    startPartyRoom(candidateGameIds);
  };

  const handleNewPartySession = () => {
    startPartyRoom(lastCandidateIds);
  };

  const handleLaunchPartyWinner = (winnerGame: Game) => {
    setIsPartyVoteOpen(false);

    const hubOrigin = window.location.origin;
    const launchUrl = new URL(winnerGame.url);
    launchUrl.searchParams.set('hubOrigin', hubOrigin);

    // window.open must be the first synchronous statement in this handler —
    // if anything async runs before it, popup blockers may reject it even
    // though it originated from a real click.
    const popup = window.open(launchUrl.toString(), '_blank');
    if (!popup) {
      addToast('warning', 'Popup Blocked', `Allow popups, then open ${winnerGame.title} manually so players can join.`);
      return;
    }

    addToast('success', 'Winner Launched!', `Opening ${winnerGame.title} — set it up there, players will join automatically 🎮`);

    const expectedOrigin = new URL(winnerGame.url).origin;
    let settled = false;

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== expectedOrigin) return;
      if (event.data?.type !== 'GAMEPOOLHUB_ROOM_CREATED') return;
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      window.removeEventListener('message', onMessage);
      if (partySession) {
        relayRoomReady(partySession.roomCode, event.data.joinUrl);
      }
    };

    const timeoutId = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      window.removeEventListener('message', onMessage);
      addToast('info', 'Still Connecting…', `${winnerGame.title} may still be waking up — players can rejoin manually if it takes too long.`);
    }, 20000);

    window.addEventListener('message', onMessage);
  };

  // Feedback & Toasts
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'info' | 'warning', title: string, description?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, type, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Helper to persist votes
  const persistVotesMap = (updatedGames: Game[]) => {
    try {
      const votesMap: Record<string, SavedVoteData> = {};
      updatedGames.forEach((g) => {
        if (g.userVote || g.userRating !== null && g.userRating !== undefined) {
          votesMap[g.id] = {
            userVote: g.userVote,
            userRating: g.userRating,
            upvotesDelta: (g.upvotes || 0) - (INITIAL_GAMES.find((ig) => ig.id === g.id)?.upvotes || 0),
            downvotesDelta: (g.downvotes || 0) - (INITIAL_GAMES.find((ig) => ig.id === g.id)?.downvotes || 0),
            ratingCountDelta: (g.ratingCount || 0) - (INITIAL_GAMES.find((ig) => ig.id === g.id)?.ratingCount || 0),
            customRating: g.rating
          };
        }
      });
      localStorage.setItem(VOTES_KEY, JSON.stringify(votesMap));
    } catch {
      // ignore
    }
  };

  // User Upvote / Downvote Handler
  const handleVote = (gameId: string, voteType: 'up' | 'down') => {
    setGames((prev) => {
      const updated = prev.map((g) => {
        if (g.id !== gameId) return g;

        let newUpvotes = g.upvotes || 0;
        let newDownvotes = g.downvotes || 0;
        let newUserVote: 'up' | 'down' | null = voteType;

        if (g.userVote === voteType) {
          // Toggle off vote
          newUserVote = null;
          if (voteType === 'up') newUpvotes = Math.max(0, newUpvotes - 1);
          if (voteType === 'down') newDownvotes = Math.max(0, newDownvotes - 1);
        } else if (g.userVote === 'up' && voteType === 'down') {
          // Switch from up to down
          newUpvotes = Math.max(0, newUpvotes - 1);
          newDownvotes = newDownvotes + 1;
        } else if (g.userVote === 'down' && voteType === 'up') {
          // Switch from down to up
          newDownvotes = Math.max(0, newDownvotes - 1);
          newUpvotes = newUpvotes + 1;
        } else {
          // Fresh vote
          if (voteType === 'up') newUpvotes = newUpvotes + 1;
          if (voteType === 'down') newDownvotes = newDownvotes + 1;
        }

        return {
          ...g,
          upvotes: newUpvotes,
          downvotes: newDownvotes,
          userVote: newUserVote
        };
      });

      persistVotesMap(updated);

      const target = updated.find((g) => g.id === gameId);
      if (target) {
        if (target.userVote === 'up') {
          addToast('success', 'Upvoted!', `You recommended ${target.title} 👍`);
        } else if (target.userVote === 'down') {
          addToast('info', 'Vote Recorded', `You downvoted ${target.title}`);
        } else {
          addToast('info', 'Vote Removed', `Removed vote for ${target.title}`);
        }
      }

      return updated;
    });

    // Sync modal active objects
    if (theaterGame?.id === gameId) {
      setTheaterGame((prev) => (prev ? { ...prev, userVote: prev.userVote === voteType ? null : voteType } : null));
    }
    if (detailsGame?.id === gameId) {
      setDetailsGame((prev) => (prev ? { ...prev, userVote: prev.userVote === voteType ? null : voteType } : null));
    }
    if (preLaunchGame?.id === gameId) {
      setPreLaunchGame((prev) => (prev ? { ...prev, userVote: prev.userVote === voteType ? null : voteType } : null));
    }
  };

  // User 5-Star Rating Handler
  const handleRate = (gameId: string, ratingValue: number) => {
    setGames((prev) => {
      const updated = prev.map((g) => {
        if (g.id !== gameId) return g;

        const currentCount = g.ratingCount || 100;
        const currentAvg = g.rating || 4.8;
        const previousUserRating = g.userRating;

        let newCount = currentCount;
        let newRating = currentAvg;

        if (previousUserRating) {
          // Update previous user score in average
          const totalPoints = currentAvg * currentCount - previousUserRating + ratingValue;
          newRating = Math.round((totalPoints / currentCount) * 10) / 10;
        } else {
          // Fresh new review
          newCount = currentCount + 1;
          const totalPoints = currentAvg * currentCount + ratingValue;
          newRating = Math.round((totalPoints / newCount) * 10) / 10;
        }

        return {
          ...g,
          userRating: ratingValue,
          rating: Math.min(5.0, Math.max(1.0, newRating)),
          ratingCount: newCount
        };
      });

      persistVotesMap(updated);

      const target = updated.find((g) => g.id === gameId);
      if (target) {
        addToast('success', 'Rating Submitted!', `Rated ${target.title} ${ratingValue}★`);
      }

      return updated;
    });

    // Sync modal active objects
    if (theaterGame?.id === gameId) {
      setTheaterGame((prev) => (prev ? { ...prev, userRating: ratingValue } : null));
    }
    if (detailsGame?.id === gameId) {
      setDetailsGame((prev) => (prev ? { ...prev, userRating: ratingValue } : null));
    }
    if (preLaunchGame?.id === gameId) {
      setPreLaunchGame((prev) => (prev ? { ...prev, userRating: ratingValue } : null));
    }
  };

  // Initiate Launch with Pre-Launch Vote Dialog
  const handleInitiatePlay = (game: Game) => {
    setPreLaunchGame(game);
    setIsPreLaunchModalOpen(true);
  };

  // Confirm Launch after voting or skipping
  const handleConfirmLaunch = (game: Game, openExternal = false) => {
    setIsPreLaunchModalOpen(false);
    if (openExternal) {
      window.open(game.url, '_blank', 'noopener,noreferrer');
      addToast('info', 'Opening in New Tab', `Navigating to ${game.title}...`);
    } else {
      setTheaterGame(game);
    }
  };

  // Copy Game Link Handler
  const handleCopyLink = async (url: string, title: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(url);
      addToast('success', 'Link Copied!', `${title} URL copied to clipboard.`);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedId(url);
      addToast('success', 'Link Copied!', `${title} URL copied to clipboard.`);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  // Toggle Favorite
  const handleToggleFavorite = (gameId: string) => {
    setGames((prev) => {
      const updated = prev.map((g) => (g.id === gameId ? { ...g, isFavorite: !g.isFavorite } : g));
      
      // Persist favorites
      const favMap: Record<string, boolean> = {};
      updated.forEach((g) => {
        if (g.isFavorite) favMap[g.id] = true;
      });
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favMap));

      const target = updated.find((g) => g.id === gameId);
      if (target?.isFavorite) {
        addToast('info', 'Added to Favorites', `${target.title} saved to your favorites.`);
      }
      return updated;
    });

    if (detailsGame?.id === gameId) {
      setDetailsGame((prev) => (prev ? { ...prev, isFavorite: !prev.isFavorite } : null));
    }
  };

  // Save Notes & High Score
  const handleSaveNotes = (gameId: string, notes: string, highScore: string) => {
    setGames((prev) => {
      const updated = prev.map((g) => (g.id === gameId ? { ...g, notes, highScore } : g));
      
      const recordMap: Record<string, { notes?: string; highScore?: string }> = {};
      updated.forEach((g) => {
        if (g.notes || g.highScore) {
          recordMap[g.id] = { notes: g.notes, highScore: g.highScore };
        }
      });
      localStorage.setItem(RECORDS_KEY, JSON.stringify(recordMap));
      return updated;
    });

    if (detailsGame?.id === gameId) {
      setDetailsGame((prev) => (prev ? { ...prev, notes, highScore } : null));
    }
    addToast('success', 'Progress Saved', 'Personal notes & scores stored locally.');
  };

  // Add Custom Game
  const handleAddGame = (newGame: Game) => {
    setGames((prev) => {
      const updated = [...prev, newGame];
      const customOnes = updated.filter((g) => g.isCustom);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customOnes));
      return updated;
    });
    addToast('success', 'Game Added!', `${newGame.title} added to your Game Pool.`);
  };

  // Remove Custom Game
  const handleDeleteCustomGame = (gameId: string) => {
    setGames((prev) => {
      const updated = prev.filter((g) => g.id !== gameId);
      const customOnes = updated.filter((g) => g.isCustom);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customOnes));
      return updated;
    });
    addToast('info', 'Game Removed', 'Custom game was removed from your pool.');
  };

  // Reset to default 7 games
  const handleResetPool = () => {
    if (window.confirm('Reset Game Pool back to original 7 default games & clear saved votes?')) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(FAVORITES_KEY);
      localStorage.removeItem(RECORDS_KEY);
      localStorage.removeItem(VOTES_KEY);
      setGames(INITIAL_GAMES);
      addToast('info', 'Pool Reset', 'Restored the 7 original Render game links and default vote counts.');
    }
  };

  // Computed Filtered & Sorted Games
  const filteredGames = useMemo(() => {
    let result = [...games];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.tags.some((t) => t.toLowerCase().includes(q)) ||
          g.url.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (selectedCategory === 'Favorites') {
      result = result.filter((g) => g.isFavorite);
    } else if (selectedCategory !== 'All') {
      result = result.filter((g) => g.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    // Favorites only toggle
    if (favoritesOnly && selectedCategory !== 'Favorites') {
      result = result.filter((g) => g.isFavorite);
    }

    // Sorting
    switch (sortOption) {
      case 'upvotes-desc':
        result.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
        break;
      case 'rating-desc':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'name-asc':
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'name-desc':
        result.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'category':
        result.sort((a, b) => a.category.localeCompare(b.category));
        break;
      default:
        break;
    }

    return result;
  }, [games, searchQuery, selectedCategory, favoritesOnly, sortOption]);

  const favoritesCount = useMemo(() => games.filter((g) => g.isFavorite).length, [games]);

  // If user scanned QR code and landed on voter view (?room=XXXX&view=voter)
  if (activeVoterRoomCode) {
    return (
      <PartyVoterView
        roomCode={activeVoterRoomCode}
        games={games}
        onExitVoterView={() => {
          setActiveVoterRoomCode(null);
          // clear query string without full reload
          window.history.replaceState({}, '', window.location.pathname);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen immersive-canvas text-slate-100 flex flex-col font-sans selection:bg-cyan-400 selection:text-black relative overflow-x-hidden">
      {/* Background Ambient Glow Accents */}
      <div className="fixed -top-40 -left-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="fixed top-1/3 -right-40 w-96 h-96 bg-blue-600/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="fixed -bottom-40 left-1/3 w-96 h-96 bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none"></div>

      {/* Top App Bar Header */}
      <Header
        games={games}
        onPlayGame={handleInitiatePlay}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onOpenInfoModal={() => setIsHostingInfoOpen(true)}
        onOpenPartyVote={handleOpenPartyVote}
        favoritesCount={favoritesCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 relative z-10">
        {/* Spotlight Featured Showcase */}
        <section aria-label="Spotlight Game">
          <SpotlightHero
            games={games}
            onPlayGame={handleInitiatePlay}
            onOpenDetails={(game) => setDetailsGame(game)}
            onCopyLink={handleCopyLink}
            onVote={handleVote}
            onRate={handleRate}
            copiedId={copiedId}
          />
        </section>

        {/* 1-Click Fast Direct Link Bar */}
        <section aria-label="Direct Game Links">
          <QuickLinkBar
            games={games}
            onPlayGame={handleInitiatePlay}
            onCopyLink={handleCopyLink}
            copiedId={copiedId}
          />
        </section>

        {/* Filter and Search Bar */}
        <section aria-label="Game Catalog Filters">
          <FilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
            sortOption={sortOption}
            onSortChange={setSortOption}
            viewLayout={viewLayout}
            onLayoutChange={setViewLayout}
            favoritesOnly={favoritesOnly}
            onToggleFavorites={() => setFavoritesOnly(!favoritesOnly)}
            favoritesCount={favoritesCount}
            totalGames={games.length}
            filteredCount={filteredGames.length}
          />
        </section>

        {/* Games Collection Grid / List */}
        <section aria-label="Games Collection">
          {filteredGames.length === 0 ? (
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/60 p-12 text-center space-y-4 backdrop-blur-md glow-cyan-box">
              <div className="absolute inset-0 carbon-pattern opacity-30 pointer-events-none"></div>
              <div className="relative z-10 w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-400">
                <Gamepad2 className="w-7 h-7" />
              </div>
              <div className="relative z-10 space-y-1">
                <h3 className="text-lg font-black italic uppercase text-white font-display">NO ACTIVE UNITS DETECTED</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto font-mono">
                  No games matched your current search filters. Clear query parameters to restore the full arcade fleet.
                </p>
              </div>
              <div className="relative z-10 pt-2">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setFavoritesOnly(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-black text-xs font-black italic uppercase tracking-wider shadow-lg transition-all active:scale-95"
                >
                  RESET FILTERS
                </button>
              </div>
            </div>
          ) : (
            <div
              className={
                viewLayout === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                  : 'flex flex-col gap-3'
              }
            >
              {filteredGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  layout={viewLayout}
                  onPlay={handleInitiatePlay}
                  onOpenDetails={(g) => setDetailsGame(g)}
                  onToggleFavorite={handleToggleFavorite}
                  onCopyLink={handleCopyLink}
                  onVote={handleVote}
                  onRate={handleRate}
                  onDeleteCustom={handleDeleteCustomGame}
                  isCopied={copiedId === game.url}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/80 backdrop-blur-xl py-8 px-4 sm:px-6 lg:px-8 mt-12 text-xs text-slate-400 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <Gamepad2 className="w-4 h-4" />
            </div>
            <div>
              <span className="font-black italic uppercase tracking-wider text-white">ARCADE GAME POOL</span>
              <span className="text-cyan-400/80 font-mono text-[11px] ml-2">v2.0 IMMERSIVE MATRIX</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <button
              onClick={() => setIsHostingInfoOpen(true)}
              className="text-cyan-400 hover:text-cyan-300 font-bold uppercase transition-colors"
            >
              CLOUD HOSTING SPECS
            </button>
            <span className="text-white/20">•</span>
            <button
              onClick={handleResetPool}
              className="hover:text-rose-400 transition-colors flex items-center gap-1 uppercase"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>RESET FLEET & VOTES</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Candidate Games Picker — shown before a new party vote room opens */}
      <PartyCandidatePickerModal
        isOpen={isCandidatePickerOpen}
        games={games}
        onClose={() => setIsCandidatePickerOpen(false)}
        onConfirm={handleConfirmCandidates}
      />

      {/* Party QR Code Live Voting Station Modal */}
      <PartyQRCodeModal
        isOpen={isPartyVoteOpen}
        games={games}
        currentSession={partySession}
        onClose={() => setIsPartyVoteOpen(false)}
        onLaunchWinner={handleLaunchPartyWinner}
        onUpdateSession={(updated) => setPartySession(updated)}
        onNewSession={handleNewPartySession}
      />

      {/* Pre-Launch Review & Vote Modal */}
      <PreLaunchVoteModal
        isOpen={isPreLaunchModalOpen}
        game={preLaunchGame}
        onClose={() => setIsPreLaunchModalOpen(false)}
        onConfirmLaunch={handleConfirmLaunch}
        onVote={handleVote}
        onRate={handleRate}
      />

      {/* Embedded Theater Game Player Modal */}
      <GameTheaterModal
        game={theaterGame}
        onClose={() => setTheaterGame(null)}
        onCopyLink={handleCopyLink}
        onVote={handleVote}
        onRate={handleRate}
        isCopied={copiedId === theaterGame?.url}
      />

      {/* Full Details & Guide Modal */}
      <GameDetailsModal
        game={detailsGame}
        onClose={() => setDetailsGame(null)}
        onPlay={(g) => {
          setDetailsGame(null);
          handleInitiatePlay(g);
        }}
        onToggleFavorite={handleToggleFavorite}
        onCopyLink={handleCopyLink}
        onVote={handleVote}
        onRate={handleRate}
        onSaveNotes={handleSaveNotes}
        isCopied={copiedId === detailsGame?.url}
      />

      {/* Add Custom Game Modal */}
      <AddGameModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddGame={handleAddGame}
      />

      {/* Hosting & Render Status Modal */}
      <HostingInfoModal
        isOpen={isHostingInfoOpen}
        onClose={() => setIsHostingInfoOpen(false)}
      />

      {/* Notification Toasts */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
