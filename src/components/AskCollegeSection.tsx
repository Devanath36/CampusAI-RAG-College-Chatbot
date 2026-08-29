import React, { useState } from 'react';
import { Send, Mic, Sparkles, BookOpen, FileCheck, ArrowRight, CornerDownLeft, ShieldCheck, Check, RotateCcw, AlertCircle } from 'lucide-react';
import { SUGGESTED_QUESTIONS } from '../data/campusContent';
import { SuggestedQuestion } from '../types';

interface AskCollegeSectionProps {
  onVoiceTrigger: () => void;
  onOpenFullChat: (initialQuery?: string) => void;
}

export const AskCollegeSection: React.FC<AskCollegeSectionProps> = ({
  onVoiceTrigger,
  onOpenFullChat
}) => {
  const [query, setQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [simulatedAnswer, setSimulatedAnswer] = useState<{
    query: string;
    answer: string;
    source: string;
    page: string;
    clause: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    runSimulatedSearch(query.trim());
  };

  const handleSelectSuggested = (sq: SuggestedQuestion) => {
    setQuery(sq.question);
    runSimulatedSearch(sq.question);
  };

  const runSimulatedSearch = (q: string) => {
    setIsProcessing(true);
    setSimulatedAnswer(null);

    setTimeout(() => {
      // Generate authentic source-grounded response based on prompt context
      let ans = 'Based on the institutional documentation, this inquiry is governed by the published campus academic and administrative regulations. All official guidelines and procedural steps must be followed through the student portal.';
      let src = '[Institutional Academic Regulations Handbook — Regulation Code § 7.3]';
      let pg = 'Page 42, Section 7';
      let cl = '"Every registered student shall adhere to the statutory guidelines outlined in the institutional gazette approved by the Academic Council."';

      const lower = q.toLowerCase();
      if (lower.includes('attendance') || lower.includes('semester exam')) {
        ans = 'According to Academic Regulations Section § 7.3(b), students must secure a minimum aggregate attendance of 75% across all registered theory and laboratory courses to qualify for the end-semester examinations. Medical condonations between 65% and 74.9% require a civil surgeon certificate submitted to the Academic Dean within 5 working days.';
        src = '[Academic Regulations Handbook — Ordinance 7.3(b)]';
        pg = 'Page 42, Clause 7.3';
        cl = '"Clause 7.3(b): 75% minimum aggregate attendance required for semester exam eligibility. Condonation range: 65% - 74.9% with certified medical endorsement."';
      } else if (lower.includes('hostel') || lower.includes('gate pass') || lower.includes('leave')) {
        ans = 'According to the Campus Residential Code Section 4.12, overnight leave requests must be submitted through the resident portal at least 24 hours prior to departure. The request requires registered parent verification acknowledgment before the Resident Warden generates the e-gate clearance QR pass.';
        src = '[Campus Residential Code & Hostel Manual — Section 4.12]';
        pg = 'Page 19, Rule 12.1';
        cl = '"Rule 12.1: Overnight leave requires digital parent confirmation and Warden authorization minimum 24 hours in advance."';
      } else if (lower.includes('placement') || lower.includes('recruitment') || lower.includes('internship')) {
        ans = 'Under the Training & Placement Cell Bylaws Article 6, students maintaining a minimum CGPA without active disciplinary backlogs are eligible for campus recruitment drives. Acceptance of a Tier-1 Dream Offer concludes active placement registration as per single-offer regulations.';
        src = '[Placement Office Charter & Drive Protocol — Section 6.2]';
        pg = 'Page 31, Article 6';
        cl = '"Article 6.2: All registered eligible students must maintain 85% attendance in mandatory pre-placement training modules to retain drive eligibility."';
      } else if (lower.includes('scholarship') || lower.includes('merit') || lower.includes('fee')) {
        ans = 'The Institutional Merit-cum-Means Scholarship requires renewal documentation submitted within 30 days of odd-semester commencement. Students must maintain the stipulated minimum SGPA and submit certified family income tax certificates.';
        src = '[Student Financial Aid & Scholarship Gazette — Rule 9]';
        pg = 'Page 14, Regulation 9.4';
        cl = '"Regulation 9.4: Merit renewals are reviewed annually based on academic progress and validated financial eligibility thresholds."';
      } else if (lower.includes('library') || lower.includes('ieee') || lower.includes('book')) {
        ans = 'Remote and on-campus digital access to IEEE Xplore, ScienceDirect, and ACM Digital Library is enabled via institutional single-sign-on credentials. Physical book loans permit up to 4 volumes for 14 calendar days with online renewal eligibility.';
        src = '[Central Library Resource & Digital Access Handbook]';
        pg = 'Page 8, Clause 3.1';
        cl = '"Clause 3.1: All authenticated student ID credentials provide off-campus proxy access to subscribed digital journals."';
      }

      setSimulatedAnswer({
        query: q,
        answer: ans,
        source: src,
        page: pg,
        clause: cl
      });
      setIsProcessing(false);
    }, 600);
  };

  return (
    <section 
      id="ask-college" 
      className="py-20 bg-white border-b border-stone-300 relative overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="text-[11px] font-mono font-bold tracking-widest text-stone-500 uppercase border-l-2 border-stone-900 pl-2.5 inline-block mb-3">
            03. INTERACTIVE INQUIRY
          </div>
          <h2 
            id="ask-college-heading"
            className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight font-serif"
          >
            Ask Your College
          </h2>
          <p className="text-base text-stone-600 mt-2">
            Ask any question regarding admissions, regulations, examinations, hostel rules, or scholarships. Experience instant, citation-backed answers.
          </p>
        </div>

        {/* Large Interactive Question Area */}
        <div className="bg-[#FAFAF9] rounded-xs border border-stone-300 shadow-xs p-5 sm:p-7">
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <textarea
                id="main-college-query-input"
                rows={3}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask anything about your college..."
                className="w-full bg-white text-stone-900 placeholder-stone-400 rounded-xs p-4 pr-24 text-base border border-stone-300 focus:border-stone-900 focus:outline-none transition-all resize-none shadow-xs"
              />
              
              <div className="absolute right-3 bottom-3 flex items-center gap-2">
                {/* Voice / Mic Button */}
                <button
                  type="button"
                  id="query-mic-btn"
                  onClick={onVoiceTrigger}
                  className="p-2.5 rounded-xs bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 transition-all active:scale-95 focus:outline-none"
                  title="Ask by Voice"
                >
                  <Mic className="w-4 h-4 text-blue-700" />
                </button>

                {/* Submit / Send Button */}
                <button
                  type="submit"
                  id="query-send-btn"
                  disabled={!query.trim() || isProcessing}
                  className="p-2.5 rounded-xs bg-stone-900 hover:bg-stone-800 text-white font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 shadow-xs border border-stone-900 focus:outline-none flex items-center justify-center"
                  title="Send Question"
                >
                  {isProcessing ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-stone-500">
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-stone-900" />
                Every response strictly cited from official institutional documentation.
              </span>
              <span className="font-mono text-[11px] text-stone-500 hidden sm:inline-block">
                Press Enter to run instant retrieval
              </span>
            </div>
          </form>

          {/* Suggested Question Placeholders */}
          <div className="mt-6 pt-5 border-t border-stone-200">
            <div className="text-xs font-mono uppercase tracking-wider text-stone-500 font-semibold mb-3 flex items-center justify-between">
              <span>Suggested Institutional Inquiry Placeholders</span>
              <span className="text-[10px] text-blue-700 font-normal uppercase">Click to try instant test</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {SUGGESTED_QUESTIONS.map((sq) => (
                <button
                  key={sq.id}
                  type="button"
                  onClick={() => handleSelectSuggested(sq)}
                  className="text-left p-3 rounded-xs bg-white hover:bg-stone-50 border border-stone-200 hover:border-stone-400 transition-all text-xs group flex flex-col justify-between shadow-xs"
                >
                  <span className="text-stone-800 group-hover:text-stone-950 font-medium line-clamp-2 leading-relaxed">
                    {sq.question}
                  </span>
                  <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-stone-500">
                    <span className="px-1.5 py-0.5 rounded-xs bg-stone-100 border border-stone-200 text-stone-700 font-semibold uppercase">
                      {sq.domain}
                    </span>
                    <ArrowRight className="w-3 h-3 text-stone-400 group-hover:text-stone-900 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Simulated Answer Response Preview */}
          {simulatedAnswer && (
            <div className="mt-6 pt-6 border-t border-stone-300 animate-fadeIn">
              <div className="bg-white rounded-xs p-5 border border-stone-300 shadow-xs space-y-4">
                
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-700 font-bold uppercase">
                    <Sparkles className="w-4 h-4 text-blue-700" />
                    <span>SYNTHESIZED GROUNDED RESPONSE</span>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-xs bg-stone-100 border border-stone-300 text-stone-800 font-semibold flex items-center gap-1">
                    <Check className="w-3 h-3 text-stone-900" />
                    Document Verified
                  </span>
                </div>

                {/* Answer Text */}
                <p className="text-sm sm:text-base text-stone-900 leading-relaxed font-normal">
                  {simulatedAnswer.answer}
                </p>

                {/* Grounding Source Citation Box */}
                <div className="p-3.5 rounded-xs bg-stone-50 border border-stone-200 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-stone-800">
                    <span className="font-semibold text-stone-900 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-blue-700" />
                      {simulatedAnswer.source}
                    </span>
                    <span className="font-mono text-stone-700 text-[11px] px-2 py-0.5 rounded-xs bg-white border border-stone-200 font-bold">
                      {simulatedAnswer.page}
                    </span>
                  </div>
                  <div className="p-2 rounded-xs bg-white border-l-2 border-stone-900 text-stone-600 text-[11px] italic leading-relaxed">
                    {simulatedAnswer.clause}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setSimulatedAnswer(null)}
                    className="text-xs text-stone-500 hover:text-stone-900 flex items-center gap-1 uppercase font-semibold"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Clear Response
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenFullChat(simulatedAnswer.query)}
                    className="text-xs font-bold uppercase tracking-wider text-blue-700 hover:text-blue-900 flex items-center gap-1 group"
                  >
                    <span>Open full conversation thread</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>

              </div>
            </div>
          )}

        </div>

      </div>
    </section>
  );
};
