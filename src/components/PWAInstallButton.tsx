import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!canInstall && !isIOS)) {
    return null;
  }

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => {
          if (canInstall) {
            void promptInstall();
          } else if (isIOS) {
            setShowIOSGuide((v) => !v);
          }
        }}
        className="inline-flex items-center gap-2 rounded-lg border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#160F29] px-3 py-1.5 text-xs font-medium text-purple-900 dark:text-purple-100 hover:border-purple-400 dark:hover:border-purple-500 transition-colors cursor-pointer"
      >
        <Download className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
        Install Tidyups App
      </button>

      {showIOSGuide && (
        <div className="absolute bottom-full left-0 mb-2 w-64 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1A1030] p-3.5 text-xs text-slate-700 dark:text-purple-100 shadow-lg z-50">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <span className="font-semibold text-purple-950 dark:text-white flex items-center gap-1.5">
              <Share className="h-3.5 w-3.5 text-purple-600" />
              Add to Home Screen
            </span>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              aria-label="Close install instructions"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="leading-relaxed">
            Tap Safari’s <strong>Share</strong> icon, then choose <strong>Add to Home Screen</strong> for instant 1-tap booking access.
          </p>
        </div>
      )}
    </div>
  );
}
