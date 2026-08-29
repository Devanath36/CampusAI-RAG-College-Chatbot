import React from 'react';
import { 
  X, 
  Layers, 
  Database, 
  FileText, 
  CheckCircle2, 
  Sliders, 
  Sparkles, 
  Clock, 
  Cpu, 
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { SourceReference, RagPipelineDetail } from '../../types';
import { useSystemStatus } from '../../context/SystemStatusContext';

interface RightContextPanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeSources?: SourceReference[];
  ragDetails?: RagPipelineDetail;
  onInspectSource?: (source: SourceReference) => void;
  onSelectSuggestedQuery?: (q: string) => void;
}

export const RightContextPanel: React.FC<RightContextPanelProps> = ({
  isOpen,
  onClose,
  activeSources = [],
  ragDetails,
  onInspectSource,
  onSelectSuggestedQuery
}) => {
  const { ragState, badgeText, metrics } = useSystemStatus();

  if (!isOpen) return null;

  return (
    <aside className="w-80 md:w-[320px] bg-[#0A0F1E] border-l border-white/10 flex flex-col h-full overflow-y-auto custom-scrollbar z-30 shrink-0">
      
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between sticky top-0 bg-[#0A0F1E]/95 backdrop-blur-md z-10">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-sm text-white">Knowledge Context</h3>
            <div className={`flex items-center gap-1.5 text-[10px] font-mono ${
              ragState === 'online' ? 'text-emerald-400' :
              ragState === 'processing' ? 'text-indigo-400' :
              ragState === 'no_documents' ? 'text-amber-400' :
              'text-rose-400'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${
                ragState === 'online' ? 'bg-emerald-400 animate-pulse' :
                ragState === 'processing' ? 'bg-indigo-400 animate-pulse' :
                ragState === 'no_documents' ? 'bg-amber-400' :
                'bg-rose-400'
              }`} />
              <span>{badgeText}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          title="Close Panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-5">
        
        {/* Section 1: Active Retrieved Citations */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span>Grounded Citations</span>
            </span>
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 text-[10px]">
              {activeSources.length} Sources
            </span>
          </div>

          {activeSources.length === 0 ? (
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center text-xs text-slate-400 space-y-1.5">
              <p className="font-medium text-slate-300">No active citations</p>
              <p className="text-[11px] text-slate-500">
                Ask a question to see real verified citations from the knowledge base.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeSources.map((source, idx) => (
                <div
                  key={source.id || idx}
                  onClick={() => onInspectSource && onInspectSource(source)}
                  className="p-3 rounded-2xl bg-[#0D1529] border border-white/10 hover:border-cyan-500/40 transition-all cursor-pointer group text-xs font-mono space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold">
                        {source.category || 'Official Document'}
                      </span>
                      <h4 className="text-white font-bold text-xs group-hover:text-cyan-300 transition-colors line-clamp-1 pt-1">
                        {source.title || source.documentTitle}
                      </h4>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded shrink-0">
                      {Math.round(source.relevance || (source.relevanceScore ?? 85))}%
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 font-sans line-clamp-3 leading-relaxed border-l-2 border-cyan-500/40 pl-2">
                    "{source.snippet}"
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/5">
                    <span>{source.page || `Page ${source.pageNumber || 1}`}</span>
                    <div className="flex items-center gap-1 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>View Excerpt</span>
                      <ExternalLink className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 2: Retrieval Telemetry Details (if active) */}
        {ragDetails && (
          <div className="p-3.5 rounded-2xl bg-[#0D1529] border border-white/10 space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between text-cyan-300 font-bold text-[11px] uppercase tracking-wider border-b border-white/10 pb-2">
              <span className="flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                <span>Retrieval Telemetry</span>
              </span>
              <span className="text-[10px] text-slate-400">{ragDetails.searchLatencyMs}ms</span>
            </div>

            <div className="space-y-2 text-[11px]">
              <div>
                <span className="text-slate-400 block text-[10px]">Active Query</span>
                <span className="text-white font-medium truncate block">"{ragDetails.query}"</span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-slate-400 block text-[10px]">Indexed Chunks</span>
                  <span className="text-cyan-300 font-bold">{ragDetails.relevantChunksFound} / {ragDetails.totalChunksSearched}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Top Relevance</span>
                  <span className="text-emerald-400 font-bold">{ragDetails.topRelevanceScore}%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section 3: Institutional Knowledge Base Stats (Real Live Metrics) */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between text-slate-300 font-bold text-[11px] uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-blue-400" />
              <span>College Knowledge Base</span>
            </span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded ${
              ragState === 'online' ? 'text-emerald-400 bg-emerald-500/10' :
              ragState === 'processing' ? 'text-indigo-400 bg-indigo-500/10' :
              ragState === 'no_documents' ? 'text-amber-400 bg-amber-500/10' :
              'text-rose-400 bg-rose-500/10'
            }`}>
              {ragState === 'online' ? 'Synced' : ragState === 'processing' ? 'Syncing' : ragState === 'no_documents' ? 'Empty' : 'Offline'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <div className="p-2 rounded-xl bg-black/30 border border-white/5">
              <span className="text-lg font-bold text-white block">{metrics.totalDocuments}</span>
              <span className="text-[10px] text-slate-400">Documents</span>
            </div>
            <div className="p-2 rounded-xl bg-black/30 border border-white/5">
              <span className="text-lg font-bold text-cyan-300 block">{metrics.totalChunks}</span>
              <span className="text-[10px] text-slate-400">Chunks</span>
            </div>
            <div className="p-2 rounded-xl bg-black/30 border border-white/5">
              <span className="text-lg font-bold text-purple-300 block">{metrics.totalVectors}</span>
              <span className="text-[10px] text-slate-400">Vectors</span>
            </div>
            <div className="p-2 rounded-xl bg-black/30 border border-white/5">
              <span className="text-lg font-bold text-emerald-400 block">{metrics.totalUsers}</span>
              <span className="text-[10px] text-slate-400">Users</span>
            </div>
          </div>
        </div>

      </div>
    </aside>
  );
};
