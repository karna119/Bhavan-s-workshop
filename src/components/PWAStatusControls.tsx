import { CheckCircle2, Download, WifiOff, X } from 'lucide-react';
import { useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-orange-500/40 bg-[#161F33] hover:bg-[#1E2942] text-xs font-semibold text-orange-300 transition-colors whitespace-nowrap ${
          compact ? 'w-full px-3 py-2' : 'px-3 py-1.5'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>Install Offline App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#0F1523] hover:bg-[#161F33] text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap ${
            compact ? 'w-full px-3 py-2' : 'px-3 py-1.5'
          }`}
        >
          <Download className="w-3.5 h-3.5 shrink-0 text-orange-400" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              className="w-full max-w-sm rounded-2xl bg-[#0F1523] border border-slate-700 p-6 shadow-2xl space-y-4 text-left"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 id="ios-install-title" className="font-display text-base font-bold text-white">
                  Install Agentverse Offline
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                1. Tap the <strong className="text-white">Share</strong> icon in Safari&apos;s toolbar.
                <br />
                2. Scroll down and select{' '}
                <strong className="text-white">Add to Home Screen</strong> for offline access.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-[#F97316] hover:bg-[#EA580C] py-2 text-xs font-semibold text-white transition-colors"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator({
  pendingSyncCount,
  syncNotice,
}: {
  pendingSyncCount: number;
  syncNotice: string;
}) {
  const isOnline = useOnlineStatus();

  if (isOnline && !syncNotice && pendingSyncCount === 0) {
    return null;
  }

  if (!isOnline) {
    return (
      <div
        role="status"
        data-testid="offline-status-banner"
        className="print:hidden fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600/95 border border-amber-400/50 px-3.5 py-2 text-xs font-semibold text-white shadow-xl"
      >
        <WifiOff className="w-3.5 h-3.5 shrink-0" />
        <span>
          Offline Mode — Local database active
          {pendingSyncCount > 0 ? ` (${pendingSyncCount} queued)` : ''}
        </span>
      </div>
    );
  }

  if (syncNotice) {
    return (
      <div
        role="status"
        data-testid="sync-status-banner"
        className="print:hidden fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-emerald-700/95 border border-emerald-400/40 px-3.5 py-2 text-xs font-semibold text-white shadow-xl"
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{syncNotice}</span>
      </div>
    );
  }

  return null;
}
