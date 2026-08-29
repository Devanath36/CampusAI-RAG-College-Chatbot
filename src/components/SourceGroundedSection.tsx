import React, { useState } from 'react';
import { 
  CheckCircle2, 
  FileText, 
  BookOpen, 
  ExternalLink, 
  Search, 
  Layers, 
  ShieldCheck, 
  Hash, 
  ArrowRight,
  Eye,
  FileCode,
  Sparkles
} from 'lucide-react';
import { DEMO_SOURCE_PREVIEWS } from '../data/campusContent';

export const SourceGroundedSection: React.FC = () => {
  const [selectedDemoIndex, setSelectedDemoIndex] = useState<number>(0);
  const currentDemo = DEMO_SOURCE_PREVIEWS[selectedDemoIndex];

  return (
    <section 
      id="source-grounded" 
      className="py-20 bg-white border-b border-stone-300 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="text-[11px] font-mono font-bold tracking-widest text-stone-500 uppercase border-l-2 border-stone-900 pl-2.5 mb-3">
            05. GROUNDED ANSWERS
          </div>
          <h2 
            id="source-grounded-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight font-serif"
          >
            Answers You Can Verify
          </h2>
          <p className="text-base sm:text-lg text-stone-600 mt-2 leading-relaxed">
            Every AI-generated answer connects directly to the exact source document, chapter, page number, and original verbatim passage. No black-box guesses.
          </p>
        </div>

        {/* Demo Selector Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {DEMO_SOURCE_PREVIEWS.map((demo, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedDemoIndex(idx)}
              className={`px-3.5 py-2 rounded-xs text-xs font-semibold uppercase tracking-wider transition-all border flex items-center gap-2 ${
                idx === selectedDemoIndex
                  ? 'bg-stone-900 border-stone-900 text-white shadow-xs'
                  : 'bg-white hover:bg-stone-50 border-stone-300 text-stone-700 hover:text-stone-950'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Sample 0{idx + 1}: {demo.questionTitle.split(' ').slice(0, 4).join(' ')}...</span>
            </button>
          ))}
        </div>

        {/* Realistic Source-Preview Dual Workbench Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Workbench: AI Response with Active Citation Tags (Col 6) */}
          <div className="lg:col-span-6 bg-[#FAFAF9] rounded-xs border border-stone-300 p-6 sm:p-7 shadow-xs space-y-5">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div className="flex items-center gap-2 text-xs font-mono text-blue-700 font-bold uppercase">
                <Sparkles className="w-4 h-4 text-blue-700" />
                <span>1. AI SYNTHESIZED RESPONSE</span>
              </div>
              <span className="text-[11px] font-mono text-stone-800 font-semibold px-2 py-0.5 rounded-xs bg-stone-100 border border-stone-300">
                Grounding: Deterministic
              </span>
            </div>

            {/* Question Title */}
            <div>
              <span className="text-[11px] font-mono uppercase text-stone-500 font-semibold">Inquired Topic:</span>
              <h3 className="text-lg sm:text-xl font-serif font-bold text-stone-900 mt-0.5">
                {currentDemo.questionTitle}
              </h3>
            </div>

            {/* AI Generated Text with Interactive Citation Marker */}
            <div className="p-4 rounded-xs bg-white border border-stone-200 text-stone-800 text-sm sm:text-base leading-relaxed space-y-3 shadow-xs">
              <p>
                {currentDemo.aiAnswer}
              </p>
              
              {/* Inline Source Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-stone-100 border border-stone-300 text-stone-900 text-xs font-mono">
                <BookOpen className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                <span className="font-semibold">{currentDemo.sourceDocName}</span>
              </div>
            </div>

            {/* Verification Flow Stepper Guide */}
            <div className="p-4 rounded-xs bg-white border border-stone-200 text-xs text-stone-700 space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-stone-500 font-bold block">
                Attribution Pathway
              </span>
              <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono">
                <div className="p-2 rounded-xs bg-stone-50 border border-stone-200 text-stone-800 font-semibold">
                  AI Answer
                </div>
                <div className="p-2 rounded-xs bg-stone-50 border border-stone-200 text-stone-800 font-semibold">
                  Source Doc
                </div>
                <div className="p-2 rounded-xs bg-stone-50 border border-stone-200 text-stone-800 font-semibold">
                  Page №
                </div>
                <div className="p-2 rounded-xs bg-stone-900 border border-stone-900 text-white font-bold">
                  Passage
                </div>
              </div>
            </div>

          </div>

          {/* Right Workbench: The Real Document Viewer & Highlighted Passage (Col 6) */}
          <div className="lg:col-span-6 bg-[#FAFAF9] rounded-xs border border-stone-300 p-6 sm:p-7 shadow-xs space-y-5 relative">
            
            {/* Document Header */}
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div className="flex items-center gap-2 text-xs font-mono text-stone-900 font-bold uppercase">
                <FileCode className="w-4 h-4 text-blue-700" />
                <span>2. RELEVANT SOURCE ATTACHMENT</span>
              </div>
              <span className="text-[11px] font-mono text-stone-700 px-2 py-0.5 rounded-xs bg-white border border-stone-300 font-bold">
                {currentDemo.regulationCode}
              </span>
            </div>

            {/* Document Details Box */}
            <div className="space-y-2">
              <div>
                <span className="text-[11px] font-mono uppercase text-stone-500 font-semibold">Institutional Document:</span>
                <div className="text-base font-serif font-bold text-stone-900 mt-0.5">
                  {currentDemo.sourceDocName}
                </div>
                <p className="text-xs text-stone-600 mt-0.5">{currentDemo.documentCategory}</p>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-blue-700 font-bold">
                <Hash className="w-3.5 h-3.5" />
                <span>{currentDemo.pageNumber}</span>
              </div>
            </div>

            {/* Highlighted Verbatim Passage Extract */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-stone-500">
                <span className="font-semibold">VERBATIM HANDBOOK EXTRACT</span>
                <span className="text-stone-900 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-700" /> Grounded
                </span>
              </div>

              <div className="p-4 rounded-xs bg-white border-l-4 border-stone-900 border-y border-r border-stone-200 text-stone-800 text-xs sm:text-sm font-mono leading-relaxed shadow-xs">
                {currentDemo.relevantPassage}
              </div>
            </div>

            {/* Verification Metadata Footer */}
            <div className="pt-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 font-mono">
              <span>{currentDemo.timestamp}</span>
              <span className="text-blue-700 font-bold">SOURCE VERIFIED</span>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
