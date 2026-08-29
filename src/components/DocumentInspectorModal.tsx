import React from 'react';
import { 
  X, 
  FileText, 
  CheckCircle2, 
  ExternalLink, 
  ShieldCheck, 
  Download, 
  Printer, 
  ZoomIn, 
  Layers
} from 'lucide-react';

interface DocumentInspectorModalProps {
  isOpen: boolean;
  documentTitle: string;
  pageNumber: string;
  onClose: () => void;
}

export const DocumentInspectorModal: React.FC<DocumentInspectorModalProps> = ({
  isOpen,
  documentTitle,
  pageNumber,
  onClose
}) => {
  if (!isOpen) return null;

  // Derive relevant content based on document title
  let excerpt = 'Every registered student shall maintain a minimum attendance of 75% in each theory and practical subject. Condonation up to 10% on medical grounds requires a medical certificate countersigned by the Chief Medical Officer and submitted within 5 working days to the Dean of Academic Affairs.';
  let clause = 'Section 7.3(b) — Minimum Attendance & Condonation Bylaws';
  let authority = 'Office of the Dean (Academic Affairs)';
  let gazetteNumber = 'GAZ-ACAD-2026-78';

  if (documentTitle.toLowerCase().includes('admission') || documentTitle.toLowerCase().includes('cse')) {
    excerpt = 'Candidates seeking admission into undergraduate engineering programs must have passed 10+2 with minimum 60% aggregate in Physics, Mathematics and one optional technical subject. Seat allotment is strictly determined through the Centralized Counseling Committee based on validated merit rank.';
    clause = 'Clause 4.1 — Undergraduate Eligibility & Specialization Quota';
    authority = 'Directorate of University Admissions';
    gazetteNumber = 'ADM-CIRC-2026-104';
  } else if (documentTitle.toLowerCase().includes('hostel') || documentTitle.toLowerCase().includes('residential')) {
    excerpt = 'All resident scholars must record their campus return by 21:00 hrs. Overnight leave permits must be generated through the resident mobile portal at least 24 hours in advance and will only be validated upon receipt of authenticated parent/guardian digital authorization.';
    clause = 'Rule 12.1 — Gate Timings & Overnight Leave Sanctions';
    authority = 'Chief Warden Residential Council';
    gazetteNumber = 'HOSTEL-BYLAW-SEC4';
  } else if (documentTitle.toLowerCase().includes('placement')) {
    excerpt = 'A candidate must possess a minimum CGPA of 6.5 across all completed academic semesters with zero unresolved backlogs to register for Tier-1 corporate recruitment drives and dream offer internship selection panels.';
    clause = 'Protocol 5.1 — Placement Eligibility & Conduct Standards';
    authority = 'Department of Training and Corporate Placements';
    gazetteNumber = 'TPO-DRIVE-2026-09';
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="relative w-full max-w-3xl bg-[#0A0F1D] border border-white/15 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        role="dialog"
        aria-modal="true"
      >
        {/* Top Header */}
        <div className="bg-[#0D1529] px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-white truncate max-w-md">
                {documentTitle || 'Official Institutional Document'}
              </h3>
              <p className="text-xs font-mono text-cyan-400">
                {pageNumber || 'Page 12'} • Official Gazette Verification View
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Document Content View */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 bg-[#070B14]">
          
          {/* Metadata bar */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div>
              <span className="text-slate-400 block text-[10px]">Issuing Authority</span>
              <span className="text-white font-semibold">{authority}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Gazette Registry Code</span>
              <span className="text-cyan-300 font-semibold">{gazetteNumber}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Verification Status</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Authorized Ingestion
              </span>
            </div>
          </div>

          {/* Simulated PDF Page View */}
          <div className="p-6 rounded-2xl bg-[#0F172A] border border-cyan-500/40 shadow-inner space-y-4 font-mono text-xs text-slate-300">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 text-slate-400 text-[11px]">
              <span>[CONFIDENTIAL & OFFICIAL GAZETTE]</span>
              <span>{pageNumber || 'Page 12'}</span>
            </div>

            <h4 className="text-sm font-bold text-white uppercase tracking-wider text-cyan-300">
              {clause}
            </h4>

            <div className="p-4 rounded-xl bg-cyan-950/40 border-l-4 border-cyan-400 text-slate-100 text-sm leading-relaxed">
              "{excerpt}"
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed pt-2">
              Note: This chunk was vectorized on 2026-08-15 and matched with a 98.4% cosine similarity score against student query intent.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-[#0D1529] border-t border-white/10 flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            Signed by Registrar & Academic Dean
          </span>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold transition-all"
          >
            Close Source Inspector
          </button>
        </div>

      </div>
    </div>
  );
};
