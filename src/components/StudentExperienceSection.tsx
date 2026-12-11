import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  BookOpen,
  History,
  Send,
  FileText,
  ArrowRight,
  Bookmark,
  Search,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import { useSystemStatus } from '../context/SystemStatusContext';
import { useTheme } from '../context/ThemeContext';
import { CAMPUS_CATEGORIES } from '../constants/categories';

type ShowcaseStage = 'dashboard' | 'assistant' | 'sources' | 'history';

interface ShowcaseDoc {
  id: string;
  title: string;
  category: string;
  department: string;
  pageCount: number;
  chunkCount: number;
}

interface StudentExperienceSectionProps {
  onStartChat?: (query?: string) => void;
}

export const StudentExperienceSection: React.FC<StudentExperienceSectionProps> = ({
  onStartChat,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [activeStage, setActiveStage] = useState<ShowcaseStage>('dashboard');
  const { metrics, statistics, ragStatusLabel, isRagOnline } = useSystemStatus();

  const [realDocs, setRealDocs] = useState<ShowcaseDoc[]>([]);
  const [selectedSourceIndex, setSelectedSourceIndex] = useState(0);
  const [activePromptIndex, setActivePromptIndex] = useState(0);
  const [bookmarkedRows, setBookmarkedRows] = useState<Record<number, boolean>>({ 0: true, 2: true });

  useEffect(() => {
    let active = true;
    fetch('/api/documents')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && Array.isArray(data.documents)) {
          setRealDocs(
            data.documents.slice(0, 6).map((d: any) => ({
              id: d.id,
              title: d.title,
              category: d.category,
              department: d.department || 'Academic Affairs',
              pageCount: d.pageCount || 1,
              chunkCount: d.chunkCount || 0,
            }))
          );
        }
      })
      .catch(() => {
        // silent fallback to context metrics
      });
    return () => {
      active = false;
    };
  }, []);

  const stages: {
    id: ShowcaseStage;
    step: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    summary: string;
  }[] = [
    {
      id: 'dashboard',
      step: '01',
      label: 'Dashboard',
      icon: LayoutDashboard,
      summary: 'Browse indexed categories and institutional handbooks',
    },
    {
      id: 'assistant',
      step: '02',
      label: 'AI Assistant',
      icon: MessageSquare,
      summary: 'Ask natural questions and get grounded responses',
    },
    {
      id: 'sources',
      step: '03',
      label: 'Sources',
      icon: BookOpen,
      summary: 'Verify exact document excerpts and page references',
    },
    {
      id: 'history',
      step: '04',
      label: 'Chat History',
      icon: History,
      summary: 'Revisit past inquiry threads and saved answers',
    },
  ];

  const assistantThreads = [
    {
      question: 'What is the minimum attendance required to sit for end-semester exams?',
      answer:
        'Under Undergraduate Academic Regulations Section 3.2, every student must secure a minimum attendance of 75% in aggregate across lectures, tutorials, and practicals. Condonation between 65% and 74% requires a certified medical document submitted within 3 working days.',
      sourceTitle: 'Undergraduate Academic Regulations (R-2026)',
      page: 'Page 15',
      clause:
        'Section 3.2: Every student must secure a minimum attendance of 75% in aggregate across all lectures, tutorials, and practical sessions in each registered course.',
      category: 'Academic & Exams',
    },
    {
      question: 'What are the hostel night curfew timings and gate pass rules?',
      answer:
        'According to Campus Residential Code Section 2.1, weekday gate curfew is 21:00 hrs (21:30 hrs on Friday and Saturday). Overnight outstation passes must be requested digitally 24 hours in advance with parent OTP verification.',
      sourceTitle: 'Campus Residential Code & Hostel Living Manual',
      page: 'Page 6',
      clause:
        'Section 2.1: Residents wishing to leave the hostel overnight must apply for a Digital Outstation Pass at least 24 hours prior to departure.',
      category: 'Hostel & Facilities',
    },
  ];

  const activeThread = assistantThreads[activePromptIndex];
  const inspectedDoc = realDocs[selectedSourceIndex] || {
    id: 'preview-doc',
    title: activeThread.sourceTitle,
    category: activeThread.category,
    department: 'Office of Academic Registrar',
    pageCount: 64,
    chunkCount: 12,
  };

  const historyRecords = [
    {
      title: 'Attendance condonation & medical certificate timeline',
      category: 'Academic & Exams',
      time: 'Today · 09:42 AM',
      citations: 2,
    },
    {
      title: 'Digital outstation pass & parent OTP process',
      category: 'Hostel & Facilities',
      time: 'Yesterday · 04:15 PM',
      citations: 1,
    },
    {
      title: 'Merit scholarship CGPA renewal threshold',
      category: 'Fees & Scholarships',
      time: 'Nov 21 · 11:20 AM',
      citations: 2,
    },
    {
      title: 'Off-campus IEEE Xplore and ScienceDirect SSO access',
      category: 'Library',
      time: 'Nov 18 · 02:05 PM',
      citations: 1,
    },
  ];

  const categoryBreakdown = statistics?.categoryBreakdown || CAMPUS_CATEGORIES.map((c) => ({
    name: c,
    count: 0,
    readyCount: 0,
    chunks: 0,
  }));

  return (
    <section
      id="student-experience"
      className={`py-24 relative overflow-hidden border-t ${
        isDark
          ? 'bg-[#070B14] border-white/10 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Intro */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-3">
            <p className={`text-xs font-mono uppercase tracking-widest ${isDark ? 'text-cyan-400' : 'text-blue-700'}`}>
              Product Interface Preview
            </p>
            <h2
              id="student-experience-heading"
              className={`text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold tracking-tight text-balance ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              The Student Experience
            </h2>
            <p className={`text-base sm:text-lg leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Built as a cohesive academic workspace where every student moves seamlessly from discovery to verified source inspection.
            </p>
          </div>

          {onStartChat && (
            <button
              type="button"
              onClick={() => onStartChat()}
              className={`self-start lg:self-auto px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isDark
                  ? 'bg-white/10 hover:bg-white/15 text-white border border-white/15'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              <span>Launch Live Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Connected Journey Flow Bar: Dashboard -> AI Assistant -> Sources -> Chat History */}
        <div
          role="tablist"
          aria-label="Student Experience Interface Stages"
          className={`flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 p-2 rounded-2xl border mb-6 ${
            isDark ? 'bg-[#0B1120] border-white/10' : 'bg-slate-100 border-slate-200'
          }`}
        >
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            const isActive = activeStage === stage.id;
            return (
              <React.Fragment key={stage.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveStage(stage.id)}
                  className={`flex-1 min-w-[140px] px-4 py-3 rounded-xl text-left transition-all flex items-center gap-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isActive
                      ? isDark
                        ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-white border border-cyan-500/40 shadow-sm'
                        : 'bg-white text-slate-900 border border-slate-300 shadow-sm'
                      : isDark
                        ? 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? (isDark ? 'text-cyan-400' : 'text-blue-700') : ''}`} />
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold whitespace-nowrap truncate">
                      {stage.step}. {stage.label}
                    </div>
                  </div>
                </button>
                {index < stages.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className={`hidden lg:block w-4 h-4 shrink-0 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Unified Product Application Frame (Single-Elevation Workspace Window) */}
        <div
          className={`rounded-2xl border overflow-hidden ${
            isDark
              ? 'bg-[#0B1120] border-white/15 shadow-2xl'
              : 'bg-white border-slate-200 shadow-lg'
          }`}
        >
          {/* App Window Chrome Bar */}
          <div
            className={`px-5 py-3.5 border-b flex items-center justify-between gap-4 ${
              isDark ? 'bg-[#070B14] border-white/10' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className={`w-2.5 h-2.5 rounded-full ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`} />
                <span className={`w-2.5 h-2.5 rounded-full ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`} />
                <span className={`w-2.5 h-2.5 rounded-full ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`} />
              </div>
              <div className={`text-xs font-mono truncate ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                CampusAI Student Workspace <span aria-hidden="true">/</span>{' '}
                <span className={isDark ? 'text-slate-200' : 'text-slate-900'}>
                  {stages.find((s) => s.id === activeStage)?.label}
                </span>
              </div>
            </div>

            <div className={`text-xs font-mono tabular-nums whitespace-nowrap shrink-0 ${
              isRagOnline ? (isDark ? 'text-emerald-400' : 'text-emerald-700') : (isDark ? 'text-slate-400' : 'text-slate-600')
            }`}>
              {ragStatusLabel}
            </div>
          </div>

          {/* Workspace Split Layout: Persistent Left Navigation Rail + Active Viewport */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
            {/* Left Sidebar Rail (Col 3) */}
            <aside
              className={`lg:col-span-3 border-b lg:border-b-0 lg:border-r p-4 flex flex-col justify-between gap-6 ${
                isDark ? 'bg-[#080D1A] border-white/10' : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 px-2 py-1">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className={`text-sm font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      CampusAI
                    </div>
                    <div className={`text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Student Portal
                    </div>
                  </div>
                </div>

                <nav className="flex lg:flex-col gap-1 overflow-x-auto">
                  {stages.map((stage) => {
                    const Icon = stage.icon;
                    const isActive = activeStage === stage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setActiveStage(stage.id)}
                        className={`px-3 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? isDark
                              ? 'bg-cyan-500/15 text-cyan-300'
                              : 'bg-blue-50 text-blue-700'
                            : isDark
                              ? 'text-slate-400 hover:text-white hover:bg-white/5'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{stage.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className={`hidden lg:block pt-4 border-t text-xs space-y-1 ${
                isDark ? 'border-white/10 text-slate-400' : 'border-slate-200 text-slate-600'
              }`}>
                <div className="font-mono tabular-nums">
                  {metrics.totalDocuments} documents · {metrics.totalChunks} chunks
                </div>
                <div>{stages.find((s) => s.id === activeStage)?.summary}</div>
              </div>
            </aside>

            {/* Main Interactive Viewport (Col 9) */}
            <div className="lg:col-span-9 p-6 sm:p-8 flex flex-col justify-between">
              {/* STAGE 1: DASHBOARD */}
              {activeStage === 'dashboard' && (
                <div className="space-y-6">
                  <div className={`pb-4 border-b flex flex-wrap items-center justify-between gap-4 ${
                    isDark ? 'border-white/10' : 'border-slate-200'
                  }`}>
                    <div>
                      <h3 className={`text-lg font-heading font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        Student Knowledge Dashboard
                      </h3>
                      <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        Overview of verified campus categories and searchable institutional handbooks
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveStage('assistant')}
                      className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Open AI Assistant</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Clean Horizontal Metric Strip (No Nested Card Boxes) */}
                  <div className={`grid grid-cols-3 divide-x py-3 border-b ${
                    isDark ? 'divide-white/10 border-white/10' : 'divide-slate-200 border-slate-200'
                  }`}>
                    <div className="pr-4">
                      <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Indexed Handbooks</div>
                      <div className={`text-2xl font-mono font-bold tabular-nums mt-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {metrics.totalDocuments}
                      </div>
                    </div>
                    <div className="px-4">
                      <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Searchable Passages</div>
                      <div className={`text-2xl font-mono font-bold tabular-nums mt-1 ${isDark ? 'text-cyan-400' : 'text-blue-700'}`}>
                        {metrics.totalChunks}
                      </div>
                    </div>
                    <div className="pl-4">
                      <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Active Categories</div>
                      <div className={`text-2xl font-mono font-bold tabular-nums mt-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {categoryBreakdown.length}
                      </div>
                    </div>
                  </div>

                  {/* Clean Category Index List (Table-like rows, not a card grid) */}
                  <div className="space-y-2">
                    <div className={`text-xs font-mono uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Institutional Coverage by Category
                    </div>
                    <div className={`divide-y border-y ${
                      isDark ? 'divide-white/10 border-white/10' : 'divide-slate-200 border-slate-200'
                    }`}>
                      {categoryBreakdown.slice(0, 5).map((cat) => (
                        <div
                          key={cat.name}
                          className="py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm"
                        >
                          <span className={`font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                            {cat.name}
                          </span>
                          <span className={`font-mono tabular-nums ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            {cat.count} {cat.count === 1 ? 'document' : 'documents'} · {cat.chunks} chunks
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STAGE 2: AI ASSISTANT */}
              {activeStage === 'assistant' && (
                <div className="space-y-5 flex-1 flex flex-col justify-between">
                  <div className={`pb-3.5 border-b flex flex-wrap items-center justify-between gap-3 ${
                    isDark ? 'border-white/10' : 'border-slate-200'
                  }`}>
                    <div>
                      <h3 className={`text-lg font-heading font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        Grounded AI Assistant
                      </h3>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {activeThread.category} · Citation-backed synthesis
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {assistantThreads.map((t, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActivePromptIndex(idx)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            activePromptIndex === idx
                              ? isDark
                                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                              : isDark
                                ? 'text-slate-400 hover:text-white border border-white/10'
                                : 'text-slate-600 hover:text-slate-900 border border-slate-200'
                          }`}
                        >
                          {t.category}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Conversation Flow */}
                  <div className="space-y-4 py-2">
                    <div className="flex justify-end">
                      <div className="px-4 py-3 rounded-2xl rounded-tr-sm bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm max-w-xl">
                        {activeThread.question}
                      </div>
                    </div>

                    <div className="space-y-3 max-w-2xl">
                      <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                        {activeThread.answer}
                      </p>

                      <button
                        type="button"
                        onClick={() => setActiveStage('sources')}
                        className={`w-full py-2.5 px-3.5 rounded-xl border flex items-center justify-between gap-4 text-xs transition-colors cursor-pointer ${
                          isDark
                            ? 'bg-white/5 hover:bg-white/10 border-white/10 text-cyan-300'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-blue-700'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate font-medium">
                          <FileText className="w-4 h-4 shrink-0" />
                          <span className="truncate">{activeThread.sourceTitle}</span>
                        </span>
                        <span className="font-mono tabular-nums shrink-0 flex items-center gap-1.5">
                          <span>{activeThread.page}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Simulated Input Bar with real action */}
                  <div className={`pt-3 border-t flex items-center justify-between gap-3 ${
                    isDark ? 'border-white/10' : 'border-slate-200'
                  }`}>
                    <span className={`text-xs truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Ask a follow-up question in the live student workspace...
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartChat && onStartChat(activeThread.question)}
                      className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Ask Live</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STAGE 3: SOURCES (Split-Pane Passage Inspector) */}
              {activeStage === 'sources' && (
                <div className="space-y-5 flex-1 flex flex-col">
                  <div className={`pb-3.5 border-b flex items-center justify-between gap-4 ${
                    isDark ? 'border-white/10' : 'border-slate-200'
                  }`}>
                    <div>
                      <h3 className={`text-lg font-heading font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        Source Document Inspector
                      </h3>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        Inspect retrieved institutional documents and verbatim clauses
                      </p>
                    </div>
                    <span className={`text-xs font-mono flex items-center gap-1.5 ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Citation Verified</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1">
                    {/* Left Source List */}
                    <div className={`md:col-span-5 divide-y border-r pr-0 md:pr-4 ${
                      isDark ? 'divide-white/10 border-white/10' : 'divide-slate-200 border-slate-200'
                    }`}>
                      {(realDocs.length > 0 ? realDocs.slice(0, 4) : [inspectedDoc]).map((doc, idx) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => setSelectedSourceIndex(idx)}
                          className={`w-full py-3 px-2.5 text-left transition-colors rounded-lg cursor-pointer ${
                            selectedSourceIndex === idx
                              ? isDark
                                ? 'bg-cyan-500/15 text-white'
                                : 'bg-blue-50 text-slate-900'
                              : isDark
                                ? 'text-slate-300 hover:bg-white/5'
                                : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="text-xs font-semibold truncate">{doc.title}</div>
                          <div className={`text-[11px] font-mono tabular-nums mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                            {doc.category} · {doc.chunkCount} chunks
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Right Verbatim Excerpt Reader */}
                    <div className="md:col-span-7 space-y-4">
                      <div>
                        <div className={`text-xs font-mono ${isDark ? 'text-cyan-400' : 'text-blue-700'}`}>
                          {inspectedDoc.department} · {inspectedDoc.pageCount} pages
                        </div>
                        <h4 className={`text-base font-bold mt-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {inspectedDoc.title}
                        </h4>
                      </div>

                      <div className={`p-4 rounded-xl border text-xs sm:text-sm font-mono leading-relaxed ${
                        isDark
                          ? 'bg-[#070B14] border-white/10 text-slate-300'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}>
                        "{activeThread.clause}"
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
                          Every answer links directly to its originating PDF section.
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveStage('history')}
                          className={`font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                            isDark ? 'text-cyan-400 hover:text-cyan-300' : 'text-blue-700 hover:text-blue-900'
                          }`}
                        >
                          <span>View Chat History</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STAGE 4: CHAT HISTORY */}
              {activeStage === 'history' && (
                <div className="space-y-5 flex-1">
                  <div className={`pb-3.5 border-b flex items-center justify-between gap-4 ${
                    isDark ? 'border-white/10' : 'border-slate-200'
                  }`}>
                    <div>
                      <h3 className={`text-lg font-heading font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        Private Chat History & Saved Answers
                      </h3>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        Each student sees only their own conversations and bookmarked regulations
                      </p>
                    </div>
                    <Search className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                  </div>

                  <div className={`divide-y border-y ${
                    isDark ? 'divide-white/10 border-white/10' : 'divide-slate-200 border-slate-200'
                  }`}>
                    {historyRecords.map((item, idx) => {
                      const isSaved = Boolean(bookmarkedRows[idx]);
                      return (
                        <div
                          key={idx}
                          className="py-3 flex items-center justify-between gap-4 text-xs sm:text-sm"
                        >
                          <div className="min-w-0">
                            <div className={`font-medium truncate ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>
                              {item.title}
                            </div>
                            <div className={`text-xs font-mono tabular-nums mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              {item.category} · {item.time} · {item.citations} {item.citations === 1 ? 'source' : 'sources'}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setBookmarkedRows((prev) => ({ ...prev, [idx]: !prev[idx] }))
                              }
                              aria-label={isSaved ? 'Remove bookmark' : 'Save answer'}
                              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                                isSaved
                                  ? isDark
                                    ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300'
                                    : 'bg-blue-50 border-blue-200 text-blue-700'
                                  : isDark
                                    ? 'border-white/10 text-slate-400 hover:text-white'
                                    : 'border-slate-200 text-slate-500 hover:text-slate-900'
                              }`}
                            >
                              <Bookmark className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onStartChat && onStartChat(item.title)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                isDark
                                  ? 'bg-white/5 hover:bg-white/10 text-slate-200'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                              }`}
                            >
                              Resume
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
