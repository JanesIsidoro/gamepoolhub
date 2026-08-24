import React, { useEffect, useState, useRef } from 'react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import {
  X,
  QrCode,
  Users,
  Timer,
  Play,
  Trophy,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Flame,
  Volume2,
  VolumeX,
  Share2,
  Smartphone
} from 'lucide-react';
import { Game, PartySession } from '../types';
import { GameIcon } from './GameIcon';
import {
  savePartySession,
  getPartySession,
  subscribeToPartyUpdates
} from '../utils/partySync';

interface PartyQRCodeModalProps {
  isOpen: boolean;
  games: Game[];
  currentSession: PartySession | null;
  onClose: () => void;
  onLaunchWinner: (game: Game) => void;
  onUpdateSession: (session: PartySession) => void;
  onNewSession: () => void;
}

export const PartyQRCodeModal: React.FC<PartyQRCodeModalProps> = ({
  isOpen,
  games,
  currentSession,
  onClose,
  onLaunchWinner,
  onUpdateSession,
  onNewSession
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const roomCode = currentSession?.roomCode || '';
  const voteUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}?room=${roomCode}&view=voter`
    : '';

  // Generate QR Code
  useEffect(() => {
    if (voteUrl) {
      QRCode.toDataURL(voteUrl, {
        width: 320,
        margin: 2,
        color: {
          dark: '#00ffff',
          light: '#050714'
        }
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('QR generation error:', err));
    }
  }, [voteUrl]);

  // Subscribe to real-time votes & updates
  useEffect(() => {
    if (!roomCode || !isOpen) return;

    const unsubscribe = subscribeToPartyUpdates(roomCode, (updated) => {
      onUpdateSession(updated);

      // Play audio chime if vote count grew
      if (soundEnabled && updated.voters.length > (currentSession?.voters.length || 0)) {
        try {
          const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
          osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.2);
        } catch {
          // ignore audio failure
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [roomCode, isOpen, soundEnabled, currentSession?.voters.length, onUpdateSession]);

  // Countdown timer logic
  useEffect(() => {
    if (!isOpen || !currentSession || currentSession.status !== 'voting') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      const active = getPartySession(currentSession.roomCode);
      if (!active || active.status !== 'voting') return;

      if (active.timerSeconds > 1) {
        const updated = {
          ...active,
          timerSeconds: active.timerSeconds - 1
        };
        savePartySession(updated);
        onUpdateSession(updated);
      } else {
        // Conclude voting automatically when timer runs out!
        handleConcludeVoting(active);
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, currentSession?.status, currentSession?.roomCode]);

  // Calculate winner game
  const calculateWinner = (session: PartySession): Game | null => {
    const candidateGames = session.selectedCandidates && session.selectedCandidates.length > 0
      ? games.filter((g) => session.selectedCandidates?.includes(g.id))
      : games;

    let maxVotes = -1;
    let topGameId: string | null = null;

    // Check all candidates
    candidateGames.forEach((g) => {
      const voteCount = session.votes[g.id] || 0;
      if (voteCount > maxVotes) {
        maxVotes = voteCount;
        topGameId = g.id;
      }
    });

    if (!topGameId && candidateGames.length > 0) {
      topGameId = candidateGames[0].id;
    }

    return games.find((g) => g.id === topGameId) || games[0] || null;
  };

  const handleConcludeVoting = (sessionToConclude?: PartySession) => {
    const target = sessionToConclude || currentSession;
    if (!target) return;

    const winner = calculateWinner(target);
    const updated: PartySession = {
      ...target,
      status: 'concluded',
      timerSeconds: 0,
      winnerGameId: winner ? winner.id : null
    };

    savePartySession(updated);
    onUpdateSession(updated);

    // Fire winning party celebration confetti!
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 }
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(voteUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // fallback
    }
  };

  if (!isOpen || !currentSession) return null;

  const candidateGames = currentSession.selectedCandidates && currentSession.selectedCandidates.length > 0
    ? games.filter((g) => currentSession.selectedCandidates?.includes(g.id))
    : games;

  // Sort candidate games by current vote count descending
  const sortedByVotes = [...candidateGames].sort((a, b) => {
    const vA = currentSession.votes[a.id] || 0;
    const vB = currentSession.votes[b.id] || 0;
    return vB - vA;
  });

  const totalVotesCast = Object.values(currentSession.votes).reduce<number>((sum, count) => sum + (Number(count) || 0), 0);
  const winnerGame = currentSession.winnerGameId
    ? games.find((g) => g.id === currentSession.winnerGameId) || sortedByVotes[0]
    : sortedByVotes[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-2xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] rounded-3xl bg-[#080816] border border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col overflow-hidden">
        {/* Background Texture */}
        <div className="absolute inset-0 carbon-pattern opacity-30 pointer-events-none"></div>

        {/* Modal Header */}
        <div className="relative z-10 p-5 sm:p-6 border-b border-white/10 flex items-center justify-between gap-4 bg-black/40">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
              <QrCode className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  PARTY VOTE ROOM
                </span>
                <span className="text-white/30">•</span>
                <span className="text-xs font-mono font-bold text-amber-400">
                  ROOM CODE: <span className="text-white tracking-widest text-sm bg-black/60 px-2 py-0.5 rounded border border-white/10">{roomCode}</span>
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black italic tracking-tight text-white uppercase font-display flex items-center gap-2 mt-0.5">
                Scan QR & Vote Party Game
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-black/40 border border-white/10 transition-colors"
              title={soundEnabled ? 'Mute Chimes' : 'Enable Chimes'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-black/40 hover:bg-black border border-white/10 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="relative z-10 p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* Top Info Bar: Status, Countdown Timer, Voters Counter */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Status Card */}
            <div className="p-4 rounded-2xl bg-black/60 border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase text-slate-400">Room Status</div>
                <div className="text-sm font-bold uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
                  {currentSession.status === 'voting' ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                      <span className="text-emerald-400 font-mono">Live Poll Active</span>
                    </>
                  ) : (
                    <>
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <span className="text-amber-400 font-mono">Voting Concluded!</span>
                    </>
                  )}
                </div>
              </div>
              <Sparkles className="w-5 h-5 text-cyan-400 opacity-60" />
            </div>

            {/* Timer Card */}
            <div className={`p-4 rounded-2xl border flex items-center justify-between ${
              currentSession.timerSeconds <= 10 && currentSession.status === 'voting'
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-300 animate-pulse'
                : 'bg-black/60 border-white/10 text-white'
            }`}>
              <div>
                <div className="text-[10px] font-mono uppercase text-slate-400">Vote Countdown</div>
                <div className="text-xl font-black font-mono tracking-wider mt-0.5 flex items-center gap-2">
                  <Timer className="w-4 h-4 text-cyan-400" />
                  <span>{currentSession.timerSeconds}s remaining</span>
                </div>
              </div>
              {currentSession.status === 'voting' && (
                <button
                  onClick={() => handleConcludeVoting()}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-mono uppercase font-bold text-slate-200 transition-colors"
                >
                  End Now
                </button>
              )}
            </div>

            {/* Voters Joined Count */}
            <div className="p-4 rounded-2xl bg-black/60 border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase text-slate-400">Total Votes Cast</div>
                <div className="text-xl font-black font-mono text-cyan-300 mt-0.5 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-cyan-400" />
                  <span>{totalVotesCast} votes</span>
                  <span className="text-xs text-slate-400 font-normal">({currentSession.voters.length} players)</span>
                </div>
              </div>
              <Flame className="w-5 h-5 text-amber-400" />
            </div>
          </div>

          {/* Main Stage: QR Code on Left, Live Ranked Vote Leaderboard on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Big QR Code Station */}
            <div className="lg:col-span-5 p-5 rounded-2xl bg-black/70 border border-cyan-500/30 flex flex-col items-center text-center space-y-4">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-cyan-300">
                <Smartphone className="w-4 h-4 text-cyan-400" />
                <span>1. Scan with Phone Camera</span>
              </div>

              {/* QR Container */}
              <div className="p-3 bg-[#050714] rounded-2xl border-2 border-cyan-500/40 shadow-[0_0_30px_rgba(6,182,212,0.2)]">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Scan to Vote QR Code"
                    className="w-56 h-56 sm:w-64 sm:h-64 rounded-xl block"
                  />
                ) : (
                  <div className="w-56 h-56 flex items-center justify-center text-slate-500">
                    Generating QR...
                  </div>
                )}
              </div>

              <div className="w-full space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-xs font-mono text-slate-400">No scanner? Join via link:</span>
                </div>

                <div className="flex items-center gap-1.5 w-full bg-black/80 p-1.5 rounded-xl border border-white/10">
                  <input
                    type="text"
                    readOnly
                    value={voteUrl}
                    className="flex-1 bg-transparent px-2 text-xs font-mono text-cyan-300 truncate focus:outline-none"
                  />
                  <button
                    onClick={handleCopy}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-mono font-bold flex items-center gap-1 transition-all shrink-0"
                  >
                    {copiedLink ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <a
                  href={voteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-cyan-300 transition-colors pt-1"
                >
                  <span>Open voter view in tab for testing</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Right: Live Ranked Leaderboard with Vote Bars */}
            <div className="lg:col-span-7 p-5 rounded-2xl bg-black/70 border border-white/10 flex flex-col space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
                    2. Live Vote Leaderboard
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {currentSession.status === 'voting' ? 'Updating in real-time' : 'Final Results'}
                </span>
              </div>

              {/* Game candidate list with percentage progress bars */}
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {sortedByVotes.map((game, index) => {
                  const voteCount = currentSession.votes[game.id] || 0;
                  const votePercent = totalVotesCast > 0 ? Math.round((voteCount / totalVotesCast) * 100) : 0;
                  const isLeading = index === 0 && voteCount > 0;
                  const isConcludedWinner = currentSession.status === 'concluded' && (currentSession.winnerGameId === game.id || isLeading);

                  return (
                    <div
                      key={game.id}
                      className={`relative overflow-hidden p-3 rounded-xl border transition-all ${
                        isConcludedWinner
                          ? 'bg-amber-500/15 border-amber-400/80 shadow-[0_0_20px_rgba(251,191,36,0.3)] ring-1 ring-amber-400'
                          : isLeading
                          ? 'bg-cyan-500/10 border-cyan-500/40'
                          : 'bg-black/50 border-white/5 hover:border-white/20'
                      }`}
                    >
                      {/* Background fill percentage bar */}
                      <div
                        className={`absolute left-0 top-0 bottom-0 opacity-15 transition-all duration-500 ${
                          isConcludedWinner ? 'bg-amber-400' : 'bg-cyan-400'
                        }`}
                        style={{ width: `${Math.max(4, votePercent)}%` }}
                      ></div>

                      <div className="relative z-10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Rank Badge */}
                          <div className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                            index === 0
                              ? 'bg-amber-400 text-black'
                              : index === 1
                              ? 'bg-slate-300 text-black'
                              : index === 2
                              ? 'bg-amber-700 text-white'
                              : 'bg-black/60 text-slate-400 border border-white/10'
                          }`}>
                            #{index + 1}
                          </div>

                          <div className={`p-2 rounded-lg bg-black/60 border border-white/10 ${game.accentText} shrink-0`}>
                            <GameIcon name={game.iconName} className="w-4 h-4" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs sm:text-sm font-bold text-white uppercase italic tracking-tight font-display truncate">
                                {game.title}
                              </h4>
                              {isConcludedWinner && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black text-[9px] font-mono font-black uppercase">
                                  WINNER
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 line-clamp-1">
                              {game.shortTagline || game.category}
                            </p>
                          </div>
                        </div>

                        {/* Votes count & percentage */}
                        <div className="text-right shrink-0">
                          <div className="text-sm sm:text-base font-black font-mono text-white flex items-center justify-end gap-1">
                            <Flame className={`w-3.5 h-3.5 ${voteCount > 0 ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`} />
                            <span>{voteCount}</span>
                            <span className="text-[10px] text-slate-400 font-sans font-normal">votes</span>
                          </div>
                          <div className="text-[10px] font-mono text-cyan-300 font-bold">
                            {votePercent}%
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Recent voters feed ticker */}
              {currentSession.voters.length > 0 && (
                <div className="pt-2 border-t border-white/5">
                  <div className="text-[10px] font-mono uppercase text-slate-400 mb-1">
                    Recent Voters Joined:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentSession.voters.slice(-6).reverse().map((v, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300"
                      >
                        {v.voterName}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Winner Showcase Callout if concluded */}
          {currentSession.status === 'concluded' && winnerGame && (
            <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-500/20 via-black to-amber-500/20 border-2 border-amber-400/80 shadow-[0_0_40px_rgba(251,191,36,0.35)] flex flex-col md:flex-row items-center justify-between gap-4 animate-in zoom-in-95">
              <div className="flex items-center gap-4 text-center md:text-left">
                <div className="p-4 rounded-2xl bg-amber-400 text-black shadow-lg shadow-amber-400/40 shrink-0">
                  <Trophy className="w-8 h-8" />
                </div>
                <div>
                  <div className="text-xs font-mono font-black uppercase tracking-widest text-amber-300">
                    🏆 CROWD FAVORITE WINNER
                  </div>
                  <h3 className="text-2xl font-black italic tracking-tight text-white uppercase font-display">
                    {winnerGame.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Won with {currentSession.votes[winnerGame.id] || 0} votes! Ready to launch on main screen.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <button
                  onClick={() => onLaunchWinner(winnerGame)}
                  className={`w-full md:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl ${winnerGame.buttonBg || 'bg-amber-400 hover:bg-amber-300 text-black'} font-black italic uppercase tracking-wider text-sm shadow-xl hover:scale-105 active:scale-95 transition-all`}
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>LAUNCH WINNER NOW</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Controls */}
        <div className="relative z-10 p-5 bg-black/90 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={onNewSession}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/60 hover:bg-black text-xs font-mono text-slate-300 hover:text-white border border-white/10 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset & New Room</span>
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {currentSession.status === 'voting' ? (
              <button
                onClick={() => handleConcludeVoting()}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-black italic uppercase text-xs tracking-wider shadow-lg transition-all"
              >
                <Trophy className="w-4 h-4" />
                <span>CONCLUDE VOTE & PICK WINNER</span>
              </button>
            ) : (
              winnerGame && (
                <button
                  onClick={() => onLaunchWinner(winnerGame)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black italic uppercase text-xs tracking-wider shadow-lg transition-all"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>LAUNCH WINNER ({winnerGame.title})</span>
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
