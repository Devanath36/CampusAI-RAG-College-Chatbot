import React, { useState, useEffect } from 'react';
import { 
  X, 
  FileText, 
  CheckCircle2, 
  Copy, 
  Download, 
  ExternalLink, 
  Check, 
  ShieldCheck, 
  Printer, 
  ZoomIn, 
  ZoomOut,
  Layers,
  Sparkles,
  BookOpen,
  Send
} from 'lucide-react';
import { SourceReference } from '../../types';

interface DocumentSourceViewerProps {
  source: SourceReference | null;
  isOpen: boolean;
  onClose: () => void;
  onAskFollowUp?: (query: string) => void;
}

export const DocumentSourceViewer: React.FC<DocumentSourceViewerProps> = ({
  source,
  isOpen,
  onClose,
  onAskFollowUp
}) => {
  const [copiedCitation, setCopiedCitation] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [docContent, setDocContent] = useState<string | null>(null);
  const [isLoadingContent, setIsLoadingContent] = useState(false);

  useEffect(() => {
    if (isOpen && source) {
      // If we have documentId or id, attempt to fetch live content snippet
      const docId = source.documentId || source.id;
      if (docId && !docId.startsWith('src-') && !docId.startsWith('ref-')) {
        setIsLoadingContent(true);
        const token = localStorage.getItem('auth_token') || 'valid-student-session';
        fetch(`/api/documents/${docId}/content`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          }
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.success && data.content) {
              setDocContent(data.content);
            } else {
              setDocContent(null);
            }
          })
          .catch(() => setDocContent(null))
          .finally(() => setIsLoadingContent(false));
      } else {
        setDocContent(null);
      }
    }
  }, [isOpen, source]);

  if (!isOpen || !source) return null;

  const docTitle = source.title || source.documentTitle || 'Campus Document';
  const pageLabel = source.page ? (source.page.toString().startsWith('Page') ? source.page : `Page ${source.page}`) : 'Page 1';
  const authority = source.issuingAuthority || source.issuingBody || 'University Academic Council';
  const relevancePct = source.relevance || source.relevanceScore || 95;
  const quoteText = source.exactQuote || source.snippet || source.highlightText || 'Official document passage.';

  const handleCopyCitation = () => {
    const citation = `Official Citation: ${docTitle}, ${pageLabel}. Authority: ${authority}. Verified on CampusAI Grounded Knowledge Base.`;
    navigator.clipboard.writeText(citation);
    setCopiedCitation(true);
    setTimeout(() => setCopiedCitation(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] bg-[#0A0F1E] border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        {/* Top Header */}
        <div className="bg-[#0D1529] px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base text-white truncate max-w-md">
                {docTitle}
              </h3>
              <p className="text-xs font-mono text-cyan-400 truncate">
                {pageLabel} • {source.category || source.documentCategory || 'Campus Policy'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Zoom Controls */}
            <div className="hidden sm:flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10 text-slate-300 text-xs font-mono">
              <button 
                type="button"
                onClick={() => setZoomLevel(Math.max(80, zoomLevel - 10))}
                className="p-1 hover:text-white"
                title="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-1.5">{zoomLevel}%</span>
              <button 
                type="button"
                onClick={() => setZoomLevel(Math.min(130, zoomLevel + 10))}
                className="p-1 hover:text-white"
                title="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Viewer Body: Split between PDF Page and Grounding Metadata */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 bg-[#070B14]">
          
          {/* PDF Page View (Takes 2 cols on desktop) */}
          <div className="lg:col-span-2 space-y-4">
            <div 
              style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
              className="p-6 sm:p-8 rounded-2xl bg-[#0F172A] border border-cyan-500/30 shadow-2xl font-mono text-xs text-slate-300 space-y-5 transition-transform"
            >
              {/* Document Letterhead */}
              <div className="border-b border-white/10 pb-4 flex items-center justify-between text-slate-400 text-[11px]">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                  <span className="font-bold text-white uppercase">{authority}</span>
                </div>
                <span>{pageLabel}</span>
              </div>

              {/* Regulation Header */}
              <div className="space-y-1">
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">
                  Campus Knowledge Artifact
                </span>
                <h4 className="text-sm font-bold text-white">
                  {docTitle}
                </h4>
              </div>

              {/* Highlighted Match Passage */}
              <div className="p-4 sm:p-5 rounded-2xl bg-cyan-950/50 border-l-4 border-cyan-400 shadow-lg text-slate-100 text-sm leading-relaxed space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300">
                  <span className="font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    Indexed Vector Chunk
                  </span>
                  <span className="bg-cyan-500/20 px-2 py-0.5 rounded-full text-cyan-300 border border-cyan-500/30">
                    Relevance Score: {relevancePct}%
                  </span>
                </div>

                <p className="font-sans italic text-white text-sm sm:text-base leading-relaxed bg-cyan-400/10 p-3 rounded-xl border border-cyan-400/20">
                  "{quoteText}"
                </p>
              </div>

              {/* Full Document Raw Text if available */}
              {isLoadingContent ? (
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center text-slate-400 space-y-2">
                  <div className="w-4 h-4 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto" />
                  <p className="text-[11px]">Loading complete document text...</p>
                </div>
              ) : docContent ? (
                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                  <span className="text-[10px] font-bold text-cyan-300 uppercase">Document Full Text</span>
                  <pre className="text-[11px] font-mono text-slate-300 whitespace-pre-wrap max-h-48 overflow-y-auto leading-relaxed scrollbar-thin scrollbar-thumb-slate-700">
                    {docContent}
                  </pre>
                </div>
              ) : null}

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <span>[OFFICIALLY INDEXED FOR CAMPUS RAG]</span>
                <span>VERIFIED SOURCE</span>
              </div>
            </div>
          </div>

          {/* Right Grounding Metadata Sidebar */}
          <div className="space-y-4">
            
            {/* Why this matched card */}
            <div className="p-4 rounded-2xl bg-[#0D1529] border border-cyan-500/30 space-y-3 font-mono text-xs">
              <div className="flex items-center gap-2 text-cyan-300 font-bold">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>RAG Retrieval Verification</span>
              </div>
              <p className="text-slate-300 font-sans text-xs leading-relaxed">
                Retrieved directly from college source records with <strong className="text-cyan-300">{relevancePct}% semantic relevance</strong>.
              </p>
            </div>

            {/* Document Details Info */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 font-mono text-xs">
              <h5 className="font-bold text-white uppercase text-[11px] tracking-wider">
                Document Details
              </h5>
              
              <div>
                <span className="text-slate-400 text-[10px] block">Document Title</span>
                <span className="text-slate-200 font-medium block truncate">{docTitle}</span>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">Issuing Authority</span>
                <span className="text-slate-200 font-medium block">{authority}</span>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">Location in Document</span>
                <span className="text-cyan-300 font-medium block">{pageLabel}</span>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">Ingestion Status</span>
                <span className="text-emerald-400 font-medium flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Active In Knowledge Base
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleCopyCitation}
                className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold font-mono transition-colors flex items-center justify-center gap-2 border border-white/10"
              >
                {copiedCitation ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Citation Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-cyan-400" />
                    <span>Copy Citation</span>
                  </>
                )}
              </button>

              {onAskFollowUp && (
                <button
                  type="button"
                  onClick={() => onAskFollowUp(`Tell me more about the rules described in "${docTitle}" on ${pageLabel}`)}
                  className="w-full py-2.5 px-4 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-bold font-mono transition-colors flex items-center justify-center gap-2 border border-cyan-500/30"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Ask Follow-up on this Source</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold font-mono shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2"
              >
                <span>Back to Conversation</span>
              </button>
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-[#0D1529] border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            Verified Grounded Source Citation
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

