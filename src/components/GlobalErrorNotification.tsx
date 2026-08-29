import React, { useState, useEffect } from 'react';
import { AlertCircle, X, RefreshCw } from 'lucide-react';

export interface GlobalErrorEventDetail {
  code: string;
  status: number;
  message: string;
  friendlyMessage: string;
}

export const GlobalErrorNotification: React.FC = () => {
  const [currentError, setCurrentError] = useState<GlobalErrorEventDetail | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleErrorEvent = (event: Event) => {
      const customEvent = event as CustomEvent<GlobalErrorEventDetail>;
      if (customEvent.detail) {
        setCurrentError(customEvent.detail);
        setIsVisible(true);
      }
    };

    window.addEventListener('campusai:global_error', handleErrorEvent);
    return () => {
      window.removeEventListener('campusai:global_error', handleErrorEvent);
    };
  }, []);

  // Auto-dismiss after 6 seconds
  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 6000);
    return () => clearTimeout(timer);
  }, [isVisible, currentError]);

  if (!isVisible || !currentError) {
    return null;
  }

  return (
    <div 
      id="global-error-notification-toast"
      className="fixed bottom-6 right-6 z-50 max-w-md w-[calc(100vw-3rem)] animate-in slide-in-from-bottom-5 fade-in duration-300 pointer-events-auto"
      role="alert"
      aria-live="assertive"
    >
      <div className="rounded-2xl bg-rose-950/90 border border-rose-500/40 p-4 shadow-2xl backdrop-blur-xl text-rose-100 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center shrink-0 text-rose-400 mt-0.5">
          <AlertCircle className="w-5 h-5" />
        </div>

        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-white tracking-wide">
              {currentError.code.replace(/_/g, ' ')}
            </h4>
            {currentError.status > 0 && (
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                HTTP {currentError.status}
              </span>
            )}
          </div>
          <p className="text-xs text-rose-200/90 mt-1 leading-relaxed">
            {currentError.friendlyMessage || currentError.message}
          </p>
        </div>

        <button
          type="button"
          id="dismiss-global-error-btn"
          onClick={() => setIsVisible(false)}
          className="p-1.5 rounded-lg text-rose-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 focus:outline-none"
          title="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
