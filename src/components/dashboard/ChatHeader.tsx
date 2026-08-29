import React, { useState } from 'react';
import { 
  Menu, 
  Search, 
  MoreVertical, 
  Layers, 
  ShieldCheck, 
  Download, 
  Trash2, 
  Sparkles, 
  PanelRight, 
  ExternalLink,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  Database
} from 'lucide-react';
import { useSystemStatus } from '../../context/SystemStatusContext';

interface ChatHeaderProps {
  onToggleSidebarMobile: () => void;
  onToggleRightPanel: () => void;
  isRightPanelOpen: boolean;
  onClearThread?: () => void;
  onOpenSettings?: () => void;
  onBackToLanding?: () => void;
  onSearchOpen?: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  onToggleSidebarMobile,
  onToggleRightPanel,
  isRightPanelOpen,
  onClearThread,
  onOpenSettings,
  onBackToLanding,
  onSearchOpen
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { ragState, badgeText, ragLabel, metrics, loading } = useSystemStatus();

  const getStatusBadgeClasses = () => {
    switch (ragState) {
      case 'online':
        return {
          container: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
          dot: 'bg-emerald-400 animate-pulse',
          icon: <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />,
        };
      case 'processing':
        return {
          container: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
          dot: 'bg-indigo-400',
          icon: <Loader2 className="w-2.5 h-2.5 animate-spin text-indigo-400" />,
        };
      case 'no_documents':
        return {
          container: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
          dot: 'bg-amber-400',
          icon: <Clock className="w-2.5 h-2.5 text-amber-400" />,
        };
      case 'unavailable':
      case 'error':
      default:
        return {
          container: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
          dot: 'bg-rose-400',
          icon: <AlertCircle className="w-2.5 h-2.5 text-rose-400" />,
        };
    }
  };

  const statusStyle = getStatusBadgeClasses();

  return (
    <header className="h-16 px-4 md:px-6 bg-[#0A0F1E]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between sticky top-0 z-30">
      
      {/* Left side: Hamburger + Assistant status */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebarMobile}
          className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 lg:hidden transition-colors"
          title="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-heading font-bold text-sm md:text-base text-white">
              CampusAI Assistant
            </h2>
            
            {/* Dynamic Status Indicator */}
            <div 
              id="header-system-status-badge"
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-mono transition-colors ${statusStyle.container}`}
            >
              {statusStyle.icon}
              <span>{badgeText}</span>
            </div>
          </div>
          
          <p className="text-[11px] text-slate-400 hidden sm:block">
            {ragState === 'online'
              ? 'Answers are generated from verified college documents'
              : ragState === 'processing'
              ? 'Institutional documents are currently being processed'
              : ragState === 'no_documents'
              ? 'No college documents have been uploaded to knowledge base yet'
              : 'Service is temporarily offline'}
          </p>
        </div>
      </div>

      {/* Right side: RAG badge + Search + Context Panel toggle + More */}
      <div className="flex items-center gap-2">
        {/* Dynamic RAG Status Badge */}
        <div 
          id="header-rag-pipeline-badge"
          className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-mono shadow-sm transition-all ${
            ragState === 'online'
              ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
              : ragState === 'processing'
              ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
              : ragState === 'no_documents'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          <Layers className={`w-3.5 h-3.5 ${ragState === 'online' ? 'text-cyan-400' : 'text-slate-400'}`} />
          <span className="font-semibold">{ragLabel}</span>
        </div>

        {/* Search button */}
        {onSearchOpen && (
          <button
            type="button"
            onClick={onSearchOpen}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            title="Search in current chat"
          >
            <Search className="w-4 h-4" />
          </button>
        )}

        {/* Context Panel Toggle */}
        <button
          type="button"
          onClick={onToggleRightPanel}
          className={`p-2 rounded-xl transition-all flex items-center gap-1.5 text-xs font-medium ${
            isRightPanelOpen
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
              : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
          }`}
          title="Toggle Knowledge Context Panel"
        >
          <PanelRight className="w-4 h-4" />
          <span className="hidden md:inline">Context</span>
        </button>

        {/* More Options Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            title="More Options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div 
              className="absolute right-0 mt-2 w-52 bg-[#0D1529] border border-white/15 rounded-2xl shadow-2xl py-1.5 z-50 animate-fadeIn"
              onClick={() => setMenuOpen(false)}
            >
              {onOpenSettings && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="w-full px-3.5 py-2 text-left text-xs text-slate-300 hover:text-white hover:bg-white/5 flex items-center gap-2.5"
                >
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  <span>RAG Configuration</span>
                </button>
              )}

              {onClearThread && (
                <button
                  type="button"
                  onClick={onClearThread}
                  className="w-full px-3.5 py-2 text-left text-xs text-slate-300 hover:text-white hover:bg-white/5 flex items-center gap-2.5"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span>Clear Conversation</span>
                </button>
              )}

              <div className="my-1 border-t border-white/10" />

              {onBackToLanding && (
                <button
                  type="button"
                  onClick={onBackToLanding}
                  className="w-full px-3.5 py-2 text-left text-xs text-slate-300 hover:text-white hover:bg-white/5 flex items-center gap-2.5"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-purple-400" />
                  <span>View Landing Showcase</span>
                </button>
              )}
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
