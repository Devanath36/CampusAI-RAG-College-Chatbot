import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  BookOpen, 
  History, 
  Sparkles, 
  Search, 
  Send, 
  FileText, 
  ArrowUpRight, 
  ExternalLink,
  ChevronRight,
  FolderTree,
  CheckCircle2,
  Clock,
  Shield
} from 'lucide-react';
import { useSystemStatus } from '../context/SystemStatusContext';

export const StudentExperienceSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'assistant' | 'sources' | 'dashboard' | 'history'>('assistant');
  const { ragLabel, isRagOnline, metrics } = useSystemStatus();

  return (
    <section 
      id="student-experience" 
      className="py-20 bg-white border-b border-stone-300 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="text-[11px] font-mono font-bold tracking-widest text-stone-500 uppercase border-l-2 border-stone-900 pl-2.5 inline-block mb-3">
            09. STUDENT WORKSPACE
          </div>
          <h2 
            id="student-experience-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight font-serif"
          >
            The Student Experience
          </h2>
          <p className="text-base sm:text-lg text-stone-600 mt-2 leading-relaxed">
            A cohesive desktop and mobile workspace tailored for students and staff. Effortlessly navigate from initial inquiry to source document inspection and conversation continuity.
          </p>
        </div>

        {/* Product Showcase Tabs Navigation */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('assistant')}
            className={`px-4 py-2.5 rounded-xs text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 border ${
              activeTab === 'assistant'
                ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                : 'bg-white text-stone-700 border-stone-300 hover:border-stone-400'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>1. AI Assistant & Citations</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sources')}
            className={`px-4 py-2.5 rounded-xs text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 border ${
              activeTab === 'sources'
                ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                : 'bg-white text-stone-700 border-stone-300 hover:border-stone-400'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>2. Source Document Inspector</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2.5 rounded-xs text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 border ${
              activeTab === 'dashboard'
                ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                : 'bg-white text-stone-700 border-stone-300 hover:border-stone-400'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>3. Knowledge Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2.5 rounded-xs text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 border ${
              activeTab === 'history'
                ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                : 'bg-white text-stone-700 border-stone-300 hover:border-stone-400'
            }`}
          >
            <History className="w-4 h-4" />
            <span>4. Thread History & Bookmarks</span>
          </button>
        </div>

        {/* Large Browser / Desktop Application Window Mockup */}
        <div className="bg-[#FAFAF9] rounded-xs border border-stone-300 shadow-xs overflow-hidden">
          
          {/* Mock Window Top Bar */}
          <div className="bg-white px-5 py-3 border-b border-stone-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
              <span className="text-xs font-mono text-stone-500 ml-2 hidden sm:inline">
                https://campus.institution.edu/ai-assistant
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-stone-900 font-semibold">
              <span className="w-2 h-2 rounded-full bg-blue-700 animate-pulse" />
              <span>OFFICIAL INSTITUTIONAL SESSION</span>
            </div>
          </div>

          {/* Window Body: Interactive Views based on Tab */}
          <div className="p-6 sm:p-8 min-h-[440px] flex flex-col justify-between">
            
            {/* View 1: AI Assistant & Citations */}
            {activeTab === 'assistant' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xs bg-stone-900 flex items-center justify-center text-white">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">Institutional Assistant Thread</h3>
                      <p className="text-xs text-stone-500 font-mono">Topic: End-Semester Condonation & Examination Guidelines</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-1 rounded-xs bg-stone-100 border border-stone-200 text-stone-700 font-semibold">
                    Confidence: 99.4%
                  </span>
                </div>

                {/* Simulated Chat Dialogue */}
                <div className="space-y-4 max-w-3xl">
                  {/* User message */}
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-xs bg-stone-200 flex items-center justify-center text-xs font-bold text-stone-700 shrink-0 font-mono">
                      You
                    </div>
                    <div className="p-3.5 rounded-xs bg-white border border-stone-300 text-sm text-stone-900 shadow-xs">
                      What is the minimum attendance required for final exam eligibility, and how does medical condonation work?
                    </div>
                  </div>

                  {/* AI Response message */}
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-xs bg-stone-900 flex items-center justify-center text-white shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <div className="p-4 rounded-xs bg-white border border-stone-300 text-sm text-stone-800 space-y-3 shadow-xs">
                      <p className="leading-relaxed">
                        Under <strong className="text-stone-900">Academic Regulation Clause 7.3(b)</strong>, every student must secure at least <strong className="text-stone-900">75% attendance</strong> across registered courses.
                      </p>
                      <p className="text-stone-700 leading-relaxed">
                        If attendance falls between <strong className="text-stone-900">65% and 74.9%</strong>, you may apply for a medical condonation by submitting a recognized civil surgeon medical certificate to the Academic Dean within 5 working days of resuming classes.
                      </p>

                      {/* Source Citation Pill */}
                      <div className="p-3 rounded-xs bg-stone-50 border border-stone-200 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-blue-700" />
                          <span className="text-stone-900 font-medium">[Institutional Academic Handbook — Regulation 7.3]</span>
                        </div>
                        <span className="text-stone-600 font-mono text-[11px] font-bold">Page 42</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Input simulator bar */}
                <div className="p-3 rounded-xs bg-white border border-stone-300 flex items-center justify-between text-xs text-stone-500 shadow-xs">
                  <span>Ask a follow-up about condonation fees or submission forms...</span>
                  <div className="p-1.5 rounded-xs bg-stone-900 text-white">
                    <Send className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            )}

            {/* View 2: Source Document Inspector */}
            {activeTab === 'sources' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <div>
                    <h3 className="font-serif font-bold text-base text-stone-900">Document Passage Inspector</h3>
                    <p className="text-xs text-stone-500 font-mono">Viewing attached primary source gazette</p>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-1 rounded-xs bg-stone-100 border border-stone-200 text-stone-900 flex items-center gap-1 font-bold">
                    <CheckCircle2 className="w-3 h-3 text-blue-700" />
                    Authenticity Validated
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xs bg-white border border-stone-300 space-y-2 shadow-xs">
                    <span className="text-[10px] font-mono text-stone-500 uppercase font-bold block">Document Metadata</span>
                    <div className="text-sm font-serif font-bold text-stone-900">Academic Handbook & Regulations</div>
                    <div className="text-xs text-stone-600">Section 7.3 — Attendance Standards</div>
                    <div className="text-xs font-mono text-blue-700 font-bold">Target Page: 42 of 180</div>
                  </div>

                  <div className="lg:col-span-2 p-4 rounded-xs bg-white border border-stone-300 space-y-2 shadow-xs">
                    <span className="text-[10px] font-mono text-stone-500 uppercase font-bold block">Extracted Verbatim Paragraph</span>
                    <p className="text-xs sm:text-sm font-mono text-stone-800 leading-relaxed bg-stone-50 p-3 rounded-xs border-l-2 border-stone-900">
                      "7.3(b) Minimum attendance requirement: 75% aggregate. Students with attendance between 65% and 74.9% may apply for medical condonation subject to formal approval of the Dean."
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* View 3: Knowledge Dashboard */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <div>
                    <h3 className="font-serif font-bold text-base text-stone-900">Campus Knowledge Index</h3>
                    <p className="text-xs text-stone-500 font-mono">Institutional handbooks synchronized with AI Core</p>
                  </div>
                  <span className={`text-xs font-mono px-2.5 py-1 rounded-xs border font-bold ${
                    isRagOnline ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-stone-100 border-stone-200 text-stone-800'
                  }`}>
                    {isRagOnline ? `Status: ${ragLabel}` : `Status: ${metrics.totalDocuments} Documents Tracked`}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {['Admissions Manual', 'Academic Bylaws', 'Hostel Code', 'Examination Handouts', 'Placement Rules', 'Scholarship Gazette', 'Disciplinary Code', 'Library Guidelines'].map((doc, idx) => (
                    <div key={idx} className="p-3.5 rounded-xs bg-white border border-stone-200 space-y-1 shadow-xs">
                      <FileText className="w-4 h-4 text-blue-700 mb-1" />
                      <div className="text-xs font-semibold text-stone-900 truncate">{doc}</div>
                      <div className="text-[10px] font-mono text-stone-500 font-bold uppercase">Indexed & Grounded</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* View 4: Thread History */}
            {activeTab === 'history' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <div>
                    <h3 className="font-serif font-bold text-base text-stone-900">Recent Query Threads</h3>
                    <p className="text-xs text-stone-500 font-mono">Previous source-backed inquiry sessions</p>
                  </div>
                  <span className="text-xs font-mono text-stone-500 uppercase">Privacy Partitioned</span>
                </div>

                <div className="space-y-2">
                  {[
                    { topic: 'Attendance requirement for semester exam condonation', time: 'Active Session', tag: 'Academics' },
                    { topic: 'Hostel overnight gate leave pass protocol', time: 'Yesterday', tag: 'Hostel' },
                    { topic: 'Placement eligibility criteria for core drives', time: '3 days ago', tag: 'Placements' },
                    { topic: 'Merit scholarship annual renewal documentation', time: 'Last week', tag: 'Scholarships' }
                  ].map((item, idx) => (
                    <div key={idx} className="p-3 rounded-xs bg-white border border-stone-200 flex items-center justify-between text-xs shadow-xs">
                      <div className="flex items-center gap-3">
                        <Clock className="w-4 h-4 text-blue-700" />
                        <div>
                          <span className="text-stone-900 font-medium">{item.topic}</span>
                          <span className="text-[10px] text-stone-500 ml-2 font-mono">{item.time}</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-xs bg-stone-100 border border-stone-200 text-stone-700 text-[10px] font-mono font-bold">
                        {item.tag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </section>
  );
};
