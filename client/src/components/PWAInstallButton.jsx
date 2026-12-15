import { useState } from "react";
import { Download, Smartphone, WifiOff, X } from "lucide-react";
import { useOnlineStatus, usePWAInstall } from "../hooks/usePWAInstall";
function PWAInstallButton({ compact = false }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  if (isInstalled) return null;
  if (isInstallable) {
    return <button
      type="button"
      onClick={() => void install()}
      aria-label="Install Onkar Portfolio App"
      className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[#22D3EE]/45 bg-[#22D3EE]/12 text-[#0891B2] dark:text-[#67E8F9] hover:bg-[#22D3EE]/20 transition-colors whitespace-nowrap shrink-0 ${compact ? "px-2.5 py-1.5 text-xs font-medium" : "px-3 py-1.5 text-xs font-medium"}`}
    >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Install App</span>
      </button>;
  }
  if (isIOS) {
    return <>
        <button
      type="button"
      onClick={() => setShowIOSGuide(true)}
      aria-label="Install portfolio on iOS"
      className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#101625]/95 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#22D3EE] transition-colors whitespace-nowrap shrink-0"
    >
          <Smartphone className="w-3.5 h-3.5 text-[#22D3EE]" aria-hidden="true" />
          <span>Install</span>
        </button>

        {showIOSGuide && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4">
            <div
      role="dialog"
      aria-modal="true"
      aria-label="Install on iPhone or iPad"
      className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1322] p-6 shadow-2xl space-y-4 text-left"
    >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Install on iPhone / iPad
                </h3>
                <button
      type="button"
      onClick={() => setShowIOSGuide(false)}
      aria-label="Close installation guide"
      className="cursor-pointer p-1 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
    >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-sm text-slate-600 dark:text-[#A1A9BB] space-y-2 list-decimal list-inside">
                <li>
                  Tap the <strong className="text-slate-900 dark:text-white">Share</strong> icon in
                  Safari&apos;s toolbar.
                </li>
                <li>
                  Scroll down and tap{" "}
                  <strong className="text-slate-900 dark:text-white">Add to Home Screen</strong>.
                </li>
              </ol>
              <button
      type="button"
      onClick={() => setShowIOSGuide(false)}
      className="cursor-pointer w-full rounded-lg bg-[#8B5CF6] py-2 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors"
    >
                Got it
              </button>
            </div>
          </div>}
      </>;
  }
  return null;
}
function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;
  return <div
    role="status"
    aria-live="polite"
    className="fixed bottom-4 left-4 z-[85] flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/95 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-lg backdrop-blur-md"
  >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Offline Mode — Viewing cached portfolio</span>
    </div>;
}
export {
  OfflineIndicator,
  PWAInstallButton
};
