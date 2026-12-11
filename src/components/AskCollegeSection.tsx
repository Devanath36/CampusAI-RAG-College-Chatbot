import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Mic,
  MicOff,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  AlertCircle,
  Loader2,
  FileText,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface DynamicSuggestion {
  id: string;
  question: string;
  category: string;
  department: string;
  documentId: string;
  documentTitle: string;
}

interface PublicSource {
  id: string;
  documentId: string;
  title: string;
  page: string;
  pageNumber: number;
  snippet: string;
  category: string;
  regulationCode: string;
  relevance: number;
}

interface AskCollegeResponse {
  query: string;
  answer: string;
  sources: PublicSource[];
  detectedCategory: string | null;
  latencyMs: number;
  chunksSearched: number;
  isRefusal: boolean;
}

interface AskCollegeSectionProps {
  onOpenFullChat: (initialQuery?: string) => void;
  onInspectDocument?: (title: string, page: string) => void;
}

export const AskCollegeSection: React.FC<AskCollegeSectionProps> = ({
  onOpenFullChat,
  onInspectDocument,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [query, setQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [answerResult, setAnswerResult] = useState<AskCollegeResponse | null>(null);

  // Real dynamic suggestions from indexed college documents
  const [suggestions, setSuggestions] = useState<DynamicSuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);

  // Real Web Speech API Voice Recognition state
  const [isListening, setIsListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    let active = true;
    const loadSuggestions = async () => {
      try {
        const res = await fetch('/api/public/suggestions');
        if (!res.ok) throw new Error('Failed to load suggestions');
        const data = await res.json();
        if (active && data.success && Array.isArray(data.suggestions)) {
          setSuggestions(data.suggestions);
        }
      } catch {
        if (active) setSuggestions([]);
      } finally {
        if (active) setLoadingSuggestions(false);
      }
    };

    loadSuggestions();
    return () => {
      active = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup error
        }
      }
    };
  }, []);

  const executeLiveQuery = async (searchText: string) => {
    const trimmed = searchText.trim();
    if (!trimmed) return;

    setIsProcessing(true);
    setAskError(null);
    setAnswerResult(null);

    try {
      const res = await fetch('/api/public/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Unable to retrieve answer from the knowledge base.');
      }

      setAnswerResult({
        query: data.query,
        answer: data.answer,
        sources: Array.isArray(data.sources) ? data.sources : [],
        detectedCategory: data.detectedCategory || null,
        latencyMs: data.latencyMs || 0,
        chunksSearched: data.chunksSearched || 0,
        isRefusal: Boolean(data.isRefusal),
      });
    } catch (err: any) {
      setAskError(err?.message || 'Unable to process your question right now.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isProcessing) return;
    executeLiveQuery(query);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (query.trim() && !isProcessing) {
        executeLiveQuery(query);
      }
    }
  };

  const handleSelectSuggestion = (sq: DynamicSuggestion) => {
    setQuery(sq.question);
    executeLiveQuery(sq.question);
  };

  const handleToggleVoiceInput = () => {
    setVoiceMessage(null);

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop failure
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setVoiceMessage('Voice recognition is not supported in this browser. Please type your question below.');
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceMessage('Listening... Speak your college question now.');
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setQuery(transcript.trimStart());
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setVoiceMessage('Microphone permission denied. Please enable microphone access or type your question.');
        } else {
          setVoiceMessage('Could not capture clear audio. Please try again or type your question.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setVoiceMessage((prev) =>
          prev?.startsWith('Listening') ? null : prev
        );
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceMessage('Unable to start microphone input in this browser.');
    }
  };

  return (
    <section
      id="ask-college"
      className={`py-24 relative overflow-hidden border-t ${
        isDark
          ? 'bg-[#0A0F1D] border-white/10 text-slate-100'
          : 'bg-slate-50 border-slate-200 text-slate-900'
      }`}
    >
      {/* Subtle ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[360px] bg-gradient-to-b from-cyan-500/10 via-blue-600/5 to-transparent rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <p className={`text-xs font-mono uppercase tracking-widest ${isDark ? 'text-cyan-400' : 'text-blue-700'}`}>
            Interactive College Inquiry
          </p>
          <h2
            id="ask-college-heading"
            className={`text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold tracking-tight text-balance ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Ask Your College
          </h2>
          <p className={`text-base sm:text-lg leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Type or speak your question to search indexed institutional handbooks and receive citation-backed answers.
          </p>
        </div>

        {/* Large Interactive Question Area */}
        <div
          className={`rounded-2xl border p-5 sm:p-8 transition-colors ${
            isDark
              ? 'bg-[#0E1629] border-white/10 shadow-2xl'
              : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <label htmlFor="main-college-query-input" className="sr-only">
                Ask anything about your college
              </label>
              <textarea
                id="main-college-query-input"
                rows={4}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your college..."
                className={`w-full rounded-xl p-4 sm:p-5 pr-36 text-base sm:text-lg leading-relaxed border focus:outline-none transition-colors resize-none ${
                  isDark
                    ? 'bg-[#070B14] text-white placeholder-slate-400 border-white/15 focus:border-cyan-400'
                    : 'bg-slate-50 text-slate-900 placeholder-slate-400 border-slate-300 focus:border-blue-600'
                }`}
              />

              {/* Voice Microphone + Send Action Cluster */}
              <div className="absolute right-3.5 bottom-3.5 flex items-center gap-2.5">
                <button
                  type="button"
                  id="query-mic-btn"
                  onClick={handleToggleVoiceInput}
                  aria-label={isListening ? 'Stop voice input' : 'Ask with voice microphone'}
                  title={isListening ? 'Stop voice listening' : 'Speak your question'}
                  className={`h-11 w-11 rounded-xl border flex items-center justify-center transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isListening
                      ? 'bg-rose-500/20 border-rose-400 text-rose-400'
                      : isDark
                        ? 'bg-slate-800/90 hover:bg-slate-700 border-white/10 text-cyan-400 hover:text-cyan-300'
                        : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-blue-700'
                  }`}
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>

                <button
                  type="submit"
                  id="query-send-btn"
                  disabled={!query.trim() || isProcessing}
                  aria-label="Send question"
                  className="h-11 px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-sm shadow-lg shadow-cyan-500/20 disabled:opacity-45 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>Send</span>
                </button>
              </div>
            </div>

            {/* Voice status / Helper bar */}
            <div className={`flex flex-wrap items-center justify-between gap-2 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              <span className="flex items-center gap-2">
                <ShieldCheck className={`w-4 h-4 shrink-0 ${isDark ? 'text-cyan-400' : 'text-blue-700'}`} />
                <span>Answers are retrieved strictly from verified institutional documents.</span>
              </span>
              {voiceMessage ? (
                <span className={`font-medium ${isListening ? 'text-cyan-400' : 'text-amber-400'}`}>
                  {voiceMessage}
                </span>
              ) : (
                <span className="font-mono text-[11px] hidden sm:inline">
                  Press Enter to search · Shift + Enter for new line
                </span>
              )}
            </div>
          </form>

          {/* Suggested-Question Placeholders (Derived Dynamically from Indexed Documents) */}
          <div className={`mt-7 pt-6 border-t ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between gap-4 mb-3.5">
              <span className={`text-xs font-mono uppercase tracking-wider font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Suggested Questions from Indexed Handbooks
              </span>
              <span className={`text-xs font-mono tabular-nums ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                {loadingSuggestions ? 'Loading...' : `${suggestions.length} topics available`}
              </span>
            </div>

            {loadingSuggestions ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className={`h-24 rounded-xl border animate-pulse ${
                      isDark ? 'bg-slate-900/60 border-white/5' : 'bg-slate-100 border-slate-200'
                    }`}
                  />
                ))}
              </div>
            ) : suggestions.length === 0 ? (
              <div
                className={`p-4 rounded-xl border text-sm flex items-center gap-3 ${
                  isDark
                    ? 'bg-slate-900/50 border-white/10 text-slate-400'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>No institutional documents are currently indexed. Upload handbooks in the Admin Console to generate topic suggestions.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {suggestions.map((sq) => (
                  <button
                    key={sq.id}
                    type="button"
                    onClick={() => handleSelectSuggestion(sq)}
                    className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      isDark
                        ? 'bg-[#070B14]/70 hover:bg-[#111A30] border-white/10 hover:border-cyan-500/40'
                        : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-blue-400'
                    }`}
                  >
                    <span className={`text-sm font-medium leading-snug line-clamp-2 ${
                      isDark ? 'text-slate-200 group-hover:text-white' : 'text-slate-800 group-hover:text-slate-950'
                    }`}>
                      {sq.question}
                    </span>

                    <div className={`flex items-center justify-between gap-2 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      <span className="truncate">
                        {sq.category} <span aria-hidden="true">·</span> {sq.documentTitle}
                      </span>
                      <ArrowRight className={`w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                        isDark ? 'text-cyan-400' : 'text-blue-700'
                      }`} />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Error Display */}
          {askError && (
            <div className="mt-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{askError}</span>
            </div>
          )}

          {/* Live Grounded Answer Preview */}
          {answerResult && (
            <div className={`mt-7 pt-6 border-t space-y-4 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className={`text-xs font-mono uppercase tracking-wider font-semibold ${
                  answerResult.isRefusal
                    ? 'text-amber-400'
                    : isDark ? 'text-cyan-400' : 'text-blue-700'
                }`}>
                  {answerResult.isRefusal ? 'Knowledge Boundary Notice' : 'Verified Grounded Answer'}
                </div>
                <div className={`text-xs font-mono tabular-nums flex items-center gap-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {answerResult.detectedCategory && (
                    <>
                      <span>{answerResult.detectedCategory}</span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span>{answerResult.chunksSearched} chunks searched</span>
                  <span aria-hidden="true">·</span>
                  <span>{answerResult.latencyMs}ms</span>
                </div>
              </div>

              <div className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                {answerResult.answer}
              </div>

              {/* Grounded Source References */}
              {answerResult.sources.length > 0 && (
                <div className={`pt-4 border-t space-y-2.5 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                  <div className={`text-xs font-mono uppercase tracking-wider font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Referenced College Documents
                  </div>
                  <div className="divide-y divide-white/10">
                    {answerResult.sources.slice(0, 3).map((src) => (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => onInspectDocument && onInspectDocument(src.title, src.page)}
                        className={`w-full py-2.5 px-2 text-left flex items-center justify-between gap-4 rounded-lg transition-colors cursor-pointer ${
                          isDark ? 'hover:bg-white/5' : 'hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className={`w-4 h-4 shrink-0 ${isDark ? 'text-cyan-400' : 'text-blue-700'}`} />
                          <span className={`text-sm font-medium truncate ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                            {src.title}
                          </span>
                        </div>
                        <div className={`text-xs font-mono tabular-nums shrink-0 flex items-center gap-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          <span>{src.page}</span>
                          <span aria-hidden="true">·</span>
                          <span>{src.relevance}% match</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setAnswerResult(null)}
                  className={`text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                    isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Response</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenFullChat(answerResult.query)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isDark
                      ? 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30'
                      : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Continue in Full Chat</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
