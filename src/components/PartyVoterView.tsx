import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Flame,
  Check,
  Trophy,
  Gamepad2,
  ExternalLink,
  User,
  Zap
} from 'lucide-react';
import { Game, PartySession } from '../types';
import { GameIcon } from './GameIcon';
import {
  joinPartyRoom,
  submitPartyVote,
  subscribeToPartyUpdates,
  subscribeToNavigateToGame
} from '../utils/partySync';

interface PartyVoterViewProps {
  roomCode: string;
  games: Game[];
  onExitVoterView: () => void;
}

export const PartyVoterView: React.FC<PartyVoterViewProps> = ({
  roomCode,
  games,
  onExitVoterView
}) => {
  const [session, setSession] = useState<PartySession | null>(null);
  const [voterName, setVoterName] = useState<string>(() => {
    return localStorage.getItem('party_voter_name') || '';
  });
  const [voterId] = useState<string>(() => {
    let id = localStorage.getItem('party_voter_id');
    if (!id) {
      id = 'voter_' + Math.random().toString(36).substring(2, 9);
      localStorage.setItem('party_voter_id', id);
    }
    return id;
  });
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [isNameConfirmed, setIsNameConfirmed] = useState<boolean>(() => {
    return !!localStorage.getItem('party_voter_name');
  });
  const [voteSubmitted, setVoteSubmitted] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roomNotFound, setRoomNotFound] = useState(false);
  const [navigateFallbackVisible, setNavigateFallbackVisible] = useState(false);

  // Join the room and subscribe to real-time updates (works across separate devices)
  useEffect(() => {
    let cancelled = false;

    joinPartyRoom(roomCode, voterId, voterName || undefined).then((res) => {
      if (cancelled) return;
      if (res.ok && res.session) {
        setSession(res.session);
        const myRecord = res.session.voters.find((v) => v.voterId === voterId);
        if (myRecord) {
          setSelectedGameId(myRecord.gameId);
          setVoteSubmitted(true);
        }
      } else {
        setRoomNotFound(true);
      }
    });

    const unsubscribeUpdates = subscribeToPartyUpdates(roomCode, (updated) => {
      setRoomNotFound(false);
      setSession(updated);
      const myRecord = updated.voters.find((v) => v.voterId === voterId);
      if (myRecord) {
        setSelectedGameId(myRecord.gameId);
      }
    });

    const unsubscribeNavigate = subscribeToNavigateToGame(roomCode, (joinUrl) => {
      window.location.href = joinUrl;
    });

    return () => {
      cancelled = true;
      unsubscribeUpdates();
      unsubscribeNavigate();
    };
  }, [roomCode, voterId]);

  // Fallback: if the automatic redirect hasn't arrived a while after voting concluded
  // (host's popup still waking up, or a custom game with no handoff support), reveal a manual link.
  useEffect(() => {
    if (session?.status !== 'concluded') {
      setNavigateFallbackVisible(false);
      return;
    }
    const t = setTimeout(() => setNavigateFallbackVisible(true), 15000);
    return () => clearTimeout(t);
  }, [session?.status]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = voterName.trim() || `Player ${Math.floor(100 + Math.random() * 900)}`;
    setVoterName(finalName);
    localStorage.setItem('party_voter_name', finalName);
    setIsNameConfirmed(true);
  };

  const handleVoteForGame = async (gameId: string) => {
    const finalName = voterName.trim() || `Player ${Math.floor(100 + Math.random() * 900)}`;
    setSelectedGameId(gameId);

    const result = await submitPartyVote(roomCode, voterId, finalName, gameId);
    if (result.success && result.session) {
      setSession(result.session);
      setVoteSubmitted(true);

      // Mini mobile confetti
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 }
      });
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-[#050714] text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 rounded-2xl bg-black/60 border border-white/10 mb-4">
          <Gamepad2 className="w-10 h-10 text-cyan-400 animate-spin" />
        </div>
        <h2 className="text-xl font-bold font-display uppercase tracking-tight">
          {roomNotFound ? 'Room Not Found' : `Connecting to Party Room #${roomCode}...`}
        </h2>
        <p className="text-xs text-slate-400 mt-2 max-w-sm">
          {roomNotFound
            ? 'This room may have expired. Ask the host to start a new party vote and rescan the QR code.'
            : 'If this takes a while, ask the host to keep the QR code screen open on the main screen.'}
        </p>
        <button
          onClick={onExitVoterView}
          className="mt-6 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono uppercase"
        >
          Return to Arcade
        </button>
      </div>
    );
  }

  const candidateGames = session.selectedCandidates && session.selectedCandidates.length > 0
    ? games.filter((g) => session.selectedCandidates?.includes(g.id))
    : games;

  const filteredGames = candidateGames.filter((g) => {
    if (!searchQuery.trim()) return true;
    return (
      g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const totalVotesCast = Object.values(session.votes).reduce<number>((sum, count) => sum + (Number(count) || 0), 0);
  const winnerGame = session.winnerGameId
    ? games.find((g) => g.id === session.winnerGameId)
    : null;

  return (
    <div className="min-h-screen bg-[#050714] text-white flex flex-col justify-between pb-10">
      {/* Top Mobile Bar */}
      <header className="sticky top-0 z-30 bg-[#080816]/95 backdrop-blur-xl border-b border-cyan-500/20 p-4">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-400">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300">
                  PARTY VOTE
                </span>
                <span className="text-white/20">•</span>
                <span className="text-[10px] font-mono text-amber-400 font-bold">
                  ROOM {roomCode}
                </span>
              </div>
              <h1 className="text-base font-black italic uppercase font-display text-white">
                Pick Tonight's Game
              </h1>
            </div>
          </div>

          <button
            onClick={onExitVoterView}
            className="text-[10px] font-mono text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10"
          >
            Host View
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-md mx-auto w-full px-4 py-4 space-y-4 flex-1">
        {/* Step 1: Voter Name Prompt */}
        {!isNameConfirmed ? (
          <div className="p-5 rounded-2xl bg-black/70 border border-cyan-500/40 space-y-3.5 shadow-xl animate-in fade-in">
            <div className="flex items-center gap-2 text-cyan-300 text-xs font-mono font-bold uppercase">
              <User className="w-4 h-4" />
              <span>Enter Your Player Name:</span>
            </div>
            <form onSubmit={handleSaveName} className="space-y-3">
              <input
                type="text"
                placeholder="e.g. Alex, NeonRider..."
                value={voterName}
                onChange={(e) => setVoterName(e.target.value)}
                autoFocus
                className="w-full px-4 py-3 rounded-xl bg-black/90 border border-white/20 text-white font-mono placeholder-slate-500 focus:outline-none focus:border-cyan-400 text-sm"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-black uppercase text-xs tracking-wider shadow-lg transition-transform active:scale-95"
              >
                Join & Cast Vote
              </button>
            </form>
          </div>
        ) : (
          <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Voting as:</span>
              <span className="font-bold text-cyan-300">{voterName}</span>
            </div>
            <button
              onClick={() => setIsNameConfirmed(false)}
              className="text-[10px] text-slate-400 hover:text-white underline"
            >
              Change
            </button>
          </div>
        )}

        {/* Room Status Banner */}
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="p-3 rounded-xl bg-black/60 border border-white/10 flex flex-col items-center justify-center">
            <span className="text-[10px] font-mono uppercase text-slate-400">Status</span>
            <span className="text-xs font-mono font-bold text-emerald-400 uppercase mt-0.5">
              {session.status === 'voting' ? '🟢 Live Voting' : '🏁 Concluded'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-black/60 border border-white/10 flex flex-col items-center justify-center">
            <span className="text-[10px] font-mono uppercase text-slate-400">Time Remaining</span>
            <span className="text-xs font-mono font-bold text-amber-400 mt-0.5">
              {session.timerSeconds}s
            </span>
          </div>
        </div>

        {/* Concluded Winner Announcement if finished */}
        {session.status === 'concluded' && winnerGame && (
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/20 via-black to-amber-500/20 border-2 border-amber-400/80 shadow-[0_0_30px_rgba(251,191,36,0.3)] text-center space-y-2 animate-in zoom-in-95">
            <div className="inline-flex p-3 rounded-full bg-amber-400 text-black mx-auto shadow-md">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-300">
              VOTING CLOSED • WINNER CHOSEN!
            </div>
            <h3 className="text-xl font-black italic uppercase font-display text-white">
              {winnerGame.title}
            </h3>
            <p className="text-xs text-slate-300">
              {navigateFallbackVisible
                ? "Taking a little longer than usual — tap below if you weren't sent automatically."
                : "Hang tight — you'll be dropped straight into the lobby, no scanning needed!"}
            </p>
            {navigateFallbackVisible && (
              <a
                href={winnerGame.playerUrl ?? winnerGame.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-xl bg-amber-400 text-black text-xs font-black uppercase tracking-wider"
              >
                <span>Play on this phone</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        {/* Game Selection List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-cyan-400" />
              <span>Select Game To Vote:</span>
            </h2>
            <span className="text-[10px] font-mono text-slate-400">
              {totalVotesCast} total votes
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredGames.map((game) => {
              const isSelected = selectedGameId === game.id;
              const voteCount = session.votes[game.id] || 0;
              const votePercent = totalVotesCast > 0 ? Math.round((voteCount / totalVotesCast) * 100) : 0;

              return (
                <div
                  key={game.id}
                  onClick={() => session.status === 'voting' && handleVoteForGame(game.id)}
                  className={`relative overflow-hidden p-3.5 rounded-2xl border transition-all cursor-pointer select-none active:scale-[0.98] ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.3)] ring-2 ring-cyan-400/50'
                      : 'bg-black/60 border-white/10 hover:border-cyan-500/40'
                  }`}
                >
                  {/* Progress bar underlay */}
                  <div
                    className="absolute left-0 top-0 bottom-0 bg-cyan-400/10 transition-all duration-300"
                    style={{ width: `${Math.max(2, votePercent)}%` }}
                  ></div>

                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-2.5 rounded-xl bg-black/80 border border-white/10 ${game.accentText} shrink-0`}>
                        <GameIcon name={game.iconName} className="w-5 h-5" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-white uppercase italic tracking-tight font-display truncate">
                            {game.title}
                          </h3>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-1">
                          {game.shortTagline || game.category}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Vote Count Pill */}
                      <div className="text-right">
                        <div className="text-xs font-mono font-bold text-white flex items-center justify-end gap-1">
                          <Flame className={`w-3 h-3 ${voteCount > 0 ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`} />
                          <span>{voteCount}</span>
                        </div>
                        <div className="text-[10px] font-mono text-cyan-300">
                          {votePercent}%
                        </div>
                      </div>

                      {/* Select/Voted Checkbox */}
                      <div className={`w-7 h-7 rounded-xl flex items-center justify-center border transition-all ${
                        isSelected
                          ? 'bg-cyan-500 text-black border-cyan-300 font-bold'
                          : 'bg-black/50 border-white/20 text-transparent'
                      }`}>
                        <Check className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {voteSubmitted && selectedGameId && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Vote registered for {games.find((g) => g.id === selectedGameId)?.title}! You can switch your vote anytime before time runs out.
            </span>
          </div>
        )}
      </main>

      {/* Mobile Footer */}
      <footer className="max-w-md mx-auto w-full px-4 text-center text-[10px] font-mono text-slate-500">
        Party Game Curator • Real-time QR Room Sync
      </footer>
    </div>
  );
};
