import React from 'react';
import { X, Server, Zap, ExternalLink, RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react';

interface HostingInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HostingInfoModal: React.FC<HostingInfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-2xl bg-[#080816] border border-cyan-500/40 shadow-2xl overflow-hidden glow-cyan-box">
        <div className="absolute inset-0 carbon-pattern opacity-30 pointer-events-none"></div>

        <div className="relative z-10 p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black italic text-white uppercase tracking-wide font-display">
                CLOUD HOSTING ARCHITECTURE
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Live game nodes deployed across Render.com infrastructure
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

        <div className="relative z-10 p-6 space-y-4 text-xs text-slate-300 leading-relaxed max-h-[75vh] overflow-y-auto font-mono">
          {/* Cold Start Explanation */}
          <div className="p-4 rounded-xl bg-black/60 border border-amber-500/30 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold uppercase">
              <Zap className="w-4 h-4" />
              <span>Cold-Start Spin-Up Cycle (~30–50s)</span>
            </div>
            <p className="text-slate-400 font-sans text-xs">
              Render web instances spin down automatically after 15 minutes of inactivity. When a game link is initiated for the first time after idling, the micro-container allocates resources and warms up.
            </p>
          </div>

          {/* Quick Tips */}
          <div className="space-y-2">
            <h4 className="font-bold text-cyan-400 uppercase tracking-wider text-xs">
              OPTIMAL PLAY PROTOCOLS:
            </h4>
            <ul className="space-y-2 text-slate-400 list-disc list-inside bg-black/60 p-4 rounded-xl border border-white/10 font-sans text-xs">
              <li>
                <strong className="text-white">Arcade Theater:</strong> Launch directly inside the embedded viewport without leaving the central terminal.
              </li>
              <li>
                <strong className="text-white">External Port:</strong> If a game requires raw hardware focus or browser key capture, tap <strong className="text-cyan-300">OPEN TAB</strong>.
              </li>
              <li>
                <strong className="text-white">Pre-warming:</strong> Launching a game automatically sends an HTTP wake-up ping to the corresponding server node.
              </li>
              <li>
                <strong className="text-white">Custom Fleet:</strong> Deploy additional custom game links into your local storage database anytime.
              </li>
            </ul>
          </div>

          {/* Render Security note */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-200">
            <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div className="font-sans text-xs">
              <span className="font-bold text-white">Encrypted HTTPS:</span> All 7 arcade units are secured with SSL/TLS protocols and safe to execute in modern browser sandboxes.
            </div>
          </div>
        </div>

        <div className="relative z-10 p-4 bg-black/80 border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-black text-xs font-black italic uppercase tracking-wider shadow-lg transition-all active:scale-95"
          >
            ENTER THE POOL
          </button>
        </div>
      </div>
    </div>
  );
};
