import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ThumbsUp, 
  ThumbsDown, 
  Copy, 
  Bookmark, 
  RotateCcw, 
  Check, 
  FileText, 
  ChevronDown, 
  ChevronUp, 
  ExternalLink, 
  ShieldCheck, 
  CheckCircle2, 
  Layers, 
  AlertTriangle,
  Send,
  MessageSquare,
  X
} from 'lucide-react';
import { ChatMessage, SourceReference } from '../../types';
import { useTheme } from '../../context/ThemeContext';

interface ChatMessageItemProps {
  message: ChatMessage;
  animateTypewriter?: boolean;
  onTypewriterComplete?: () => void;
  onTypewriterProgress?: () => void;
  onInspectSource?: (source: SourceReference) => void;
  onSaveToggle?: (messageId: string) => void;
  onSaveAnswer?: (message: ChatMessage) => void;
  onFeedback?: (messageId: string, type: 'helpful' | 'unhelpful', reason?: string) => void;
  onRegenerate?: (messageId: string) => void;
}

const HELPFUL_TAGS = [
  'Accurate & grounded',
  'Clear explanation',
  'Helpful citations',
  'Direct & concise',
];

const UNHELPFUL_TAGS = [
  'Missing required details',
  'Citation not relevant',
  'Too generic',
  'Outdated policy',
  'Confusing wording',
];

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  animateTypewriter = false,
  onTypewriterComplete,
  onTypewriterProgress,
  onInspectSource,
  onSaveToggle,
  onSaveAnswer,
  onFeedback,
  onRegenerate,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [copied, setCopied] = useState(false);
  const [feedbackState, setFeedbackState] = useState<'helpful' | 'unhelpful' | null>(message.feedback || null);
  const [selectedReason, setSelectedReason] = useState<string>(message.feedbackReason || '');
  const [showReasonPicker, setShowReasonPicker] = useState(false);
  const [customReason, setCustomReason] = useState('');
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [expandedSourceId, setExpandedSourceId] = useState<string | null>(null);

  // Typewriter reveal state for newly generated AI responses
  const fullText = message.text || '';
  const [visibleChars, setVisibleChars] = useState<number>(() =>
    animateTypewriter && message.sender === 'ai' ? 0 : fullText.length
  );

  useEffect(() => {
    if (!animateTypewriter || message.sender !== 'ai') {
      setVisibleChars(fullText.length);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || fullText.length === 0) {
      setVisibleChars(fullText.length);
      onTypewriterComplete?.();
      return;
    }

    setVisibleChars(0);

    // Dynamic pacing: keeps short answers brisk (~1s) and longer answers readable (~2.5-3.5s max)
    const totalLength = fullText.length;
    const charsPerTick = Math.max(2, Math.min(8, Math.ceil(totalLength / 130)));
    const tickIntervalMs = 18;
    let current = 0;
    let tickCount = 0;

    const timer = window.setInterval(() => {
      let next = Math.min(totalLength, current + charsPerTick);

      // Avoid stopping right in the middle of a "**" bold token
      if (next < totalLength && fullText[next - 1] === '*' && fullText[next] === '*') {
        next = Math.min(totalLength, next + 1);
      }

      current = next;
      setVisibleChars(current);
      tickCount += 1;

      if (tickCount % 6 === 0) {
        onTypewriterProgress?.();
      }

      if (current >= totalLength) {
        window.clearInterval(timer);
        onTypewriterProgress?.();
        onTypewriterComplete?.();
      }
    }, tickIntervalMs);

    return () => {
      window.clearInterval(timer);
    };
  }, [message.id, fullText, animateTypewriter]);

  const isTyping = animateTypewriter && message.sender === 'ai' && visibleChars < fullText.length;

  const handleSkipTypewriter = () => {
    setVisibleChars(fullText.length);
    onTypewriterComplete?.();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    if (onSaveAnswer) {
      onSaveAnswer(message);
    } else if (onSaveToggle) {
      onSaveToggle(message.id);
    }
  };

  const triggerFeedback = (type: 'helpful' | 'unhelpful', reasonText?: string) => {
    const finalReason = reasonText || (type === 'helpful' ? 'Accurate & grounded' : 'Needs improvement');
    setFeedbackState(type);
    setSelectedReason(finalReason);
    
    if (onFeedback) {
      onFeedback(message.id, type, finalReason);
    }

    setFeedbackToast(
      type === 'helpful' 
        ? '✓ Marked as helpful. Feedback recorded for answer quality tracking.' 
        : 'Feedback noted. Flagged for institutional knowledge review.'
    );
    setTimeout(() => {
      setFeedbackToast(null);
    }, 3500);
  };

  const handleFeedbackClick = (type: 'helpful' | 'unhelpful') => {
    if (feedbackState === type && !showReasonPicker) {
      // Toggle off
      setFeedbackState(null);
      setSelectedReason('');
      setShowReasonPicker(false);
      if (onFeedback) {
        onFeedback(message.id, type, '');
      }
      return;
    }

    setShowReasonPicker(true);
    triggerFeedback(type);
  };

  const handleSelectReasonTag = (tag: string) => {
    if (!feedbackState) return;
    triggerFeedback(feedbackState, tag);
    setShowReasonPicker(false);
  };

  const handleSubmitCustomReason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customReason.trim() || !feedbackState) return;
    triggerFeedback(feedbackState, customReason.trim());
    setCustomReason('');
    setShowReasonPicker(false);
  };

  // 1. User Message Layout
  if (message.sender === 'user') {
    return (
      <div className="flex justify-end gap-3 max-w-2xl ml-auto animate-fadeIn group">
        <div className="flex flex-col items-end">
          <div className="px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-cyan-600/10 text-sm leading-relaxed rounded-tr-none">
            {message.text}
          </div>
          <span className={`text-[10px] font-mono mt-1 px-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {message.timestamp || 'Just now'}
          </span>
        </div>

        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-md">
          S
        </div>
      </div>
    );
  }

  // 2. AI Response Layout
  const isUnknown = message.isUnknownQuestion;
  const sourcesCount = message.sources?.length || 0;

  // Format text with bolding, line breaks, and optional inline typewriter cursor
  const formatText = (content: string, showCursor: boolean) => {
    const lines = content.split('\n');
    const lastLineIndex = lines.length - 1;
    return lines.map((line, idx) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={idx} className={line.trim() === '' && !(showCursor && idx === lastLineIndex) ? 'h-2' : 'mb-2'}>
          {parts.map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={pIdx} className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {part.slice(2, -2)}
                </strong>
              );
            }
            return part;
          })}
          {showCursor && idx === lastLineIndex && (
            <span
              aria-hidden="true"
              className="inline-block w-2 h-4 ml-1 align-middle bg-cyan-400 animate-pulse rounded-[1px]"
            />
          )}
        </p>
      );
    });
  };

  const displayedText = isTyping ? fullText.slice(0, visibleChars) : fullText;

  return (
    <div className="flex items-start gap-3 max-w-3xl mr-auto animate-fadeIn group">
      {/* AI Avatar */}
      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-cyan-500/20 border border-white/20 mt-1">
        <Sparkles className="w-4 h-4" />
      </div>

      {/* Main AI Body */}
      <div className="flex-1 space-y-3 min-w-0">
        {/* Header line */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`font-heading font-bold text-sm flex items-center gap-1.5 ${isDark ? 'text-cyan-300' : 'text-blue-700'}`}>
              <span>✦ CampusAI</span>
            </span>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
              isDark 
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' 
                : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}>
              {isTyping ? 'Generating...' : 'Verified Grounded'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {isTyping && (
              <button
                type="button"
                onClick={handleSkipTypewriter}
                className={`text-[10px] font-mono underline cursor-pointer ${
                  isDark ? 'text-cyan-400 hover:text-cyan-300' : 'text-blue-700 hover:text-blue-900'
                }`}
              >
                Skip animation
              </button>
            )}
            <span className={`text-[10px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {message.timestamp || 'Just now'}
            </span>
          </div>
        </div>

        {/* AI Answer Bubble */}
        <div className={`p-4 sm:p-5 rounded-2xl border text-sm sm:text-base leading-relaxed ${
          isUnknown 
            ? isDark
              ? 'bg-amber-950/20 border-amber-500/30 text-amber-100 shadow-inner'
              : 'bg-amber-50 border-amber-200 text-amber-900 shadow-sm'
            : isDark
              ? 'bg-[#0D1529] border-white/10 text-slate-200 shadow-lg'
              : 'bg-white border-slate-200 text-slate-800 shadow-sm'
        }`}>
          {formatText(displayedText, isTyping)}

          {/* If this is an Unknown Question Guardrail demonstration */}
          {!isTyping && isUnknown && (
            <div className={`mt-4 p-4 rounded-xl border space-y-3 font-mono text-xs ${
              isDark ? 'bg-black/40 border-amber-500/30 text-amber-200' : 'bg-amber-100/60 border-amber-300 text-amber-900'
            }`}>
              <div className="flex items-center gap-2 font-bold text-amber-500">
                <AlertTriangle className="w-4 h-4" />
                <span>Knowledge Base Result: No sufficiently relevant verified documents found.</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                <div className={`p-2 rounded-lg border flex items-center gap-1.5 ${isDark ? 'bg-white/5 border-white/5 text-emerald-300' : 'bg-white border-slate-200 text-emerald-700'}`}>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>No guessing</span>
                </div>
                <div className={`p-2 rounded-lg border flex items-center gap-1.5 ${isDark ? 'bg-white/5 border-white/5 text-emerald-300' : 'bg-white border-slate-200 text-emerald-700'}`}>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Zero hallucination</span>
                </div>
                <div className={`p-2 rounded-lg border flex items-center gap-1.5 ${isDark ? 'bg-white/5 border-white/5 text-cyan-300' : 'bg-white border-slate-200 text-blue-700'}`}>
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Strictly grounded</span>
                </div>
              </div>
            </div>
          )}

          {/* Answer grounded badge */}
          {!isTyping && !isUnknown && sourcesCount > 0 && (
            <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs font-mono ${
              isDark ? 'border-white/10' : 'border-slate-200'
            }`}>
              <span className={`flex items-center gap-1.5 font-semibold ${isDark ? 'text-cyan-300' : 'text-blue-700'}`}>
                <CheckCircle2 className="w-4 h-4 text-cyan-500" />
                Answer grounded in {sourcesCount} official source{sourcesCount > 1 ? 's' : ''}
              </span>

              {/* Expandable "How this answer was generated" toggle */}
              <button
                type="button"
                onClick={() => setShowHowItWorks(!showHowItWorks)}
                className={`text-[11px] flex items-center gap-1 transition-colors ${
                  isDark ? 'text-slate-400 hover:text-cyan-300' : 'text-slate-500 hover:text-blue-600'
                }`}
              >
                <span>How this was generated</span>
                {showHowItWorks ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            </div>
          )}
        </div>

        {/* Expandable "How this answer was generated" RAG Pipeline Steps */}
        {showHowItWorks && !isUnknown && (
          <div className={`p-4 rounded-2xl border space-y-3 font-mono text-xs animate-fadeIn ${
            isDark ? 'bg-[#090F1E] border-cyan-500/30 text-slate-300' : 'bg-slate-50 border-blue-200 text-slate-700'
          }`}>
            <div className={`flex items-center justify-between border-b pb-2 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
              <span className={`font-bold flex items-center gap-1.5 ${isDark ? 'text-cyan-300' : 'text-blue-700'}`}>
                <Layers className="w-3.5 h-3.5 text-cyan-500" />
                Retrieval-Augmented Generation (RAG) Architecture
              </span>
              <span className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Latency: ~240ms</span>
            </div>

            <div className="space-y-2 text-[11px]">
              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px] shrink-0 font-bold">1</span>
                <div>
                  <strong className={isDark ? 'text-white' : 'text-slate-900'}>Query processed:</strong> Student query parsed and vectorized into 768-dimensional semantic embedding space.
                </div>
              </div>

              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px] shrink-0 font-bold">2</span>
                <div>
                  <strong className={isDark ? 'text-white' : 'text-slate-900'}>Relevant knowledge retrieved:</strong> Matched top official passages across indexed institutional document chunks.
                </div>
              </div>

              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px] shrink-0 font-bold">3</span>
                <div>
                  <strong className={isDark ? 'text-white' : 'text-slate-900'}>Context provided to AI:</strong> Verified official clauses injected into isolated context envelope.
                </div>
              </div>

              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px] shrink-0 font-bold">4</span>
                <div>
                  <strong className={isDark ? 'text-white' : 'text-slate-900'}>Answer generated:</strong> Formatted concise student-friendly answer strictly without speculative guessing.
                </div>
              </div>

              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px] shrink-0 font-bold">5</span>
                <div>
                  <strong className={isDark ? 'text-white' : 'text-slate-900'}>Sources attached:</strong> Exact document titles, pages, and verbatim excerpts linked for student verification.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Source References Section (revealed once typewriter completes) */}
        {!isTyping && !isUnknown && sourcesCount > 0 && (
          <div className="space-y-2 pt-1">
            <div className={`flex items-center justify-between text-xs font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              <span className={`flex items-center gap-1.5 font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                <span>📚 Sources used</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-normal ${isDark ? 'bg-white/10 text-slate-400' : 'bg-slate-200 text-slate-700'}`}>
                  {sourcesCount}
                </span>
              </span>
              <span className="text-[11px]">Click to expand excerpt</span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {message.sources?.map((source) => {
                const isExpanded = expandedSourceId === source.id;
                const isAttachedDoc = source.sourceType === 'attached_document' || source.category === 'Attached Document';

                return (
                  <div
                    key={source.id}
                    className={`p-3 sm:p-3.5 rounded-2xl border transition-all text-xs font-mono space-y-2 ${
                      isDark 
                        ? 'bg-white/5 border-white/10 hover:border-cyan-500/40' 
                        : 'bg-white border-slate-200 hover:border-blue-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`p-2 rounded-xl shrink-0 ${isAttachedDoc ? 'bg-cyan-500/10 text-cyan-400' : 'bg-indigo-500/10 text-indigo-400'}`}>
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          {isAttachedDoc ? (
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${isDark ? 'bg-cyan-500/20 text-cyan-300' : 'bg-cyan-100 text-cyan-800'}`}>
                                  Attached Document
                                </span>
                              </div>
                              <h4 className={`font-bold text-xs truncate mt-0.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                📄 {source.title}
                              </h4>
                              <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                Type: Attached Document • {source.page} • <span className="text-cyan-500 font-semibold">Relevance {source.relevance}%</span>
                              </p>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${isDark ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-100 text-indigo-800'}`}>
                                  📚 Official College Knowledge Base
                                </span>
                              </div>
                              <h4 className={`font-bold text-xs truncate mt-0.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                Document: {source.documentTitle || source.title}
                              </h4>
                              <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                {source.page} • <span className="text-cyan-500 font-semibold">Relevance {source.relevance}%</span>
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onInspectSource && onInspectSource(source)}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors flex items-center gap-1 ${
                            isDark 
                              ? 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300' 
                              : 'bg-blue-100 hover:bg-blue-200 text-blue-700'
                          }`}
                        >
                          <span>View Source →</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedSourceId(isExpanded ? null : source.id)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isDark ? 'text-slate-400 hover:text-white bg-white/5' : 'text-slate-500 hover:text-slate-900 bg-slate-100'
                          }`}
                          title="Toggle Excerpt Preview"
                        >
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className={`mt-2 p-3 rounded-xl border text-xs leading-relaxed space-y-2 animate-fadeIn ${
                        isDark ? 'bg-black/40 border-cyan-500/30 text-slate-300' : 'bg-slate-50 border-blue-200 text-slate-700'
                      }`}>
                        <div className={`text-[10px] uppercase tracking-wider flex items-center justify-between border-b pb-1 ${
                          isDark ? 'border-white/5 text-slate-400' : 'border-slate-200 text-slate-500'
                        }`}>
                          <span>{source.regulationCode || (isAttachedDoc ? 'Attached Document Excerpt' : 'Official Regulation Excerpt')}</span>
                          <span>{source.issuingAuthority || source.issuingBody || (isAttachedDoc ? 'Attached Document' : 'Official College Knowledge Base')}</span>
                        </div>
                        <p className={`font-sans italic ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                          "{source.snippet}"
                        </p>
                        <div className="pt-1 flex items-center justify-between text-[11px]">
                          <span className="text-cyan-500 font-mono">
                            Highlighted clause matched query
                          </span>
                          <button
                            type="button"
                            onClick={() => onInspectSource && onInspectSource(source)}
                            className="text-cyan-500 hover:underline flex items-center gap-1"
                          >
                            <span>Open in Document Inspector</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* FEEDBACK & MESSAGE ACTIONS BAR (revealed once typewriter completes) */}
        {!isTyping && (
        <div className="pt-1 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {/* THUMBS-UP (HELPFUL) BUTTON */}
            <button
              id={`feedback-helpful-btn-${message.id}`}
              type="button"
              onClick={() => handleFeedbackClick('helpful')}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-medium transition-all ${
                feedbackState === 'helpful'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm shadow-emerald-500/10 scale-105'
                  : isDark
                    ? 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
              }`}
              title="Mark response as helpful & relevant"
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${feedbackState === 'helpful' ? 'fill-emerald-400/30 text-emerald-400' : ''}`} />
              <span className="text-[11px]">Helpful</span>
              {feedbackState === 'helpful' && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5"></span>
              )}
            </button>

            {/* THUMBS-DOWN (NOT HELPFUL) BUTTON */}
            <button
              id={`feedback-unhelpful-btn-${message.id}`}
              type="button"
              onClick={() => handleFeedbackClick('unhelpful')}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-medium transition-all ${
                feedbackState === 'unhelpful'
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-sm shadow-rose-500/10 scale-105'
                  : isDark
                    ? 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
              }`}
              title="Mark response as unhelpful or inaccurate"
            >
              <ThumbsDown className={`w-3.5 h-3.5 ${feedbackState === 'unhelpful' ? 'fill-rose-400/30 text-rose-400' : ''}`} />
              <span className="text-[11px]">Not helpful</span>
              {feedbackState === 'unhelpful' && (
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse ml-0.5"></span>
              )}
            </button>

            {/* COPY BUTTON */}
            <button
              id={`copy-answer-btn-${message.id}`}
              type="button"
              onClick={handleCopy}
              className={`px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors ${
                isDark ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
              title="Copy answer to clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[11px] text-emerald-400 font-medium">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="text-[11px]">Copy</span>
                </>
              )}
            </button>

            {/* SAVE / BOOKMARK BUTTON */}
            <button
              id={`bookmark-answer-btn-${message.id}`}
              type="button"
              onClick={handleSave}
              className={`px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors ${
                message.isSaved
                  ? 'text-amber-300 bg-amber-500/15 border border-amber-500/30'
                  : isDark
                    ? 'text-slate-400 hover:text-white hover:bg-white/5'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
              title={message.isSaved ? 'Saved to bookmarks' : 'Save this answer'}
            >
              <Bookmark className={`w-3.5 h-3.5 ${message.isSaved ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span className="text-[11px]">{message.isSaved ? 'Saved' : 'Save'}</span>
            </button>

            {/* REGENERATE */}
            {onRegenerate && (
              <button
                type="button"
                onClick={() => onRegenerate(message.id)}
                className={`px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors ml-auto ${
                  isDark ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
                title="Regenerate grounded answer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="text-[11px]">Regenerate</span>
              </button>
            )}
          </div>

          {/* FEEDBACK TOAST / STATUS CONFIRMATION */}
          {feedbackToast && (
            <div className={`px-3 py-1.5 rounded-xl text-[11px] font-mono flex items-center justify-between animate-fadeIn ${
              feedbackState === 'helpful'
                ? isDark 
                  ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-300'
                  : 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                : isDark
                  ? 'bg-rose-950/40 border border-rose-500/30 text-rose-300'
                  : 'bg-rose-50 border border-rose-300 text-rose-800'
            }`}>
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{feedbackToast}</span>
              </div>
              <button 
                type="button" 
                onClick={() => setFeedbackToast(null)}
                className="opacity-70 hover:opacity-100 p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* REASON / QUALITY TAGS SELECTOR */}
          {showReasonPicker && feedbackState && (
            <div className={`p-3 rounded-2xl border space-y-2 animate-fadeIn text-xs ${
              isDark 
                ? 'bg-slate-900/90 border-slate-800 text-slate-300' 
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}>
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-semibold uppercase tracking-wider ${
                  feedbackState === 'helpful' ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {feedbackState === 'helpful' ? 'Why was this helpful?' : 'Help us improve answer relevance:'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowReasonPicker(false)}
                  className={`text-[10px] ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  Dismiss
                </button>
              </div>

              {/* Tag options */}
              <div className="flex flex-wrap gap-1.5">
                {(feedbackState === 'helpful' ? HELPFUL_TAGS : UNHELPFUL_TAGS).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleSelectReasonTag(tag)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] border transition-all ${
                      selectedReason === tag
                        ? feedbackState === 'helpful'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-semibold'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/50 font-semibold'
                        : isDark
                          ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* Optional custom input */}
              <form onSubmit={handleSubmitCustomReason} className="flex items-center gap-1.5 pt-1">
                <input
                  type="text"
                  placeholder="Optional detail (e.g. section 4.2 was missing)..."
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  className={`flex-1 px-2.5 py-1 rounded-lg border text-[11px] focus:outline-none ${
                    isDark 
                      ? 'bg-black/40 border-slate-700 text-white placeholder:text-slate-600 focus:border-cyan-500' 
                      : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500'
                  }`}
                />
                <button
                  type="submit"
                  disabled={!customReason.trim()}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 disabled:opacity-40 transition-colors ${
                    isDark ? 'bg-cyan-600 hover:bg-cyan-500 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white'
                  }`}
                >
                  <span>Submit</span>
                  <Send className="w-3 h-3" />
                </button>
              </form>
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
};
