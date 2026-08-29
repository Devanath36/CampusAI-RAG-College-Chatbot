import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  FileText, 
  CheckCircle2, 
  Database, 
  AlertCircle, 
  Layers, 
  Sliders, 
  RefreshCw, 
  Trash2,
  Cpu,
  Sparkles
} from 'lucide-react';

interface AdminUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminUploadModal: React.FC<AdminUploadModalProps> = ({
  isOpen,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'documents' | 'telemetry'>('upload');
  const [dragOver, setDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [fileName, setFileName] = useState('');
  const [docCategory, setDocCategory] = useState('Academics');

  const [uploadedDocs, setUploadedDocs] = useState([
    { name: 'Academic_Regulations_2026.pdf', category: 'Academics', chunks: 342, date: '2 days ago', status: 'Indexed' },
    { name: 'Admission_Prospectus_v2.pdf', category: 'Admissions', chunks: 210, date: '1 week ago', status: 'Indexed' },
    { name: 'Hostel_Living_Code_2026.pdf', category: 'Residential', chunks: 118, date: '2 weeks ago', status: 'Indexed' },
    { name: 'Exam_CIA_Evaluation_Norms.pdf', category: 'Examinations', chunks: 156, date: '3 days ago', status: 'Indexed' }
  ]);

  const handleSimulateUpload = (name: string) => {
    setFileName(name);
    setIsProcessing(true);
    setUploadSuccess(false);

    setTimeout(() => {
      setIsProcessing(false);
      setUploadSuccess(true);
      setUploadedDocs(prev => [
        {
          name,
          category: docCategory,
          chunks: Math.floor(Math.random() * 80) + 40,
          date: 'Just now',
          status: 'Indexed'
        },
        ...prev
      ]);
    }, 1400);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="relative w-full max-w-4xl max-h-[85vh] bg-[#0A0F1D] border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-[#0D1529] px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-white">CampusAI Knowledge Admin Console</h3>
              <p className="text-xs font-mono text-purple-400">Institutional Governance & Ingestion Hub</p>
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

        {/* Tab Navigation */}
        <div className="px-6 py-3 bg-[#080C18] border-b border-white/10 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'upload'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Ingest Document</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('documents')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'documents'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Document Registry ({uploadedDocs.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('telemetry')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'telemetry'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Knowledge Gap Gating (3 Flagged)</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {activeTab === 'upload' && (
            <div className="space-y-6">
              {/* Category Selector */}
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-2">
                  Target Institutional Domain:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Academics', 'Admissions', 'Examinations', 'Hostel', 'Scholarships', 'Placements', 'Administration'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setDocCategory(cat)}
                      className={`p-2 rounded-xl text-xs font-medium text-center border transition-all ${
                        docCategory === cat
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                          : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Drag and drop upload zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  handleSimulateUpload('Official_Notification_Fall2026.pdf');
                }}
                className={`p-8 rounded-3xl border-2 border-dashed text-center transition-all cursor-pointer ${
                  dragOver 
                    ? 'border-purple-400 bg-purple-500/10' 
                    : 'border-white/15 bg-white/5 hover:border-purple-500/40'
                }`}
                onClick={() => handleSimulateUpload('Campus_Placement_Rules_Addendum.pdf')}
              >
                <div className="max-w-md mx-auto space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-white">
                    Drop University PDFs or Gazette Circulars Here
                  </h4>
                  <p className="text-xs text-slate-400">
                    Supports Handbooks, Syllabi, Admission Bylaws, Circulars (.PDF, .DOCX, max 50MB)
                  </p>
                  <button
                    type="button"
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md inline-block"
                  >
                    Select File from Device
                  </button>
                </div>
              </div>

              {/* Ingestion Processing feedback */}
              {isProcessing && (
                <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/30 flex items-center gap-3 text-xs font-mono text-purple-300">
                  <RefreshCw className="w-4 h-4 animate-spin text-purple-400" />
                  <div>
                    <p className="font-bold">Parsing "{fileName}"...</p>
                    <p className="text-[11px] text-purple-400/80">Extracting tables, semantic chunking & generating 1536-dim vector embeddings</p>
                  </div>
                </div>
              )}

              {uploadSuccess && (
                <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-xs font-mono text-emerald-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>"{fileName}" successfully indexed into the {docCategory} knowledge partition!</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded">
                    Ready for Querying
                  </span>
                </div>
              )}
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-1">
                <span>Indexed Documents</span>
                <span>Vector Embeddings</span>
              </div>

              {uploadedDocs.map((doc, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-800 text-slate-300">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{doc.name}</h4>
                      <p className="text-xs text-slate-400 font-mono">
                        {doc.category} • Indexed {doc.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono">
                    <span className="text-cyan-400">{doc.chunks} Chunks</span>
                    <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      {doc.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'telemetry' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                  Flagged Unanswered Student Questions (Knowledge Gaps)
                </h4>
                <p className="text-xs text-slate-400">
                  CampusAI safely declined to answer these questions due to missing institutional documentation:
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  { q: 'Exact placement packages for incoming batch 2027', missing: 'Placement Office Forecast Notice', status: 'Needs Document Upload' },
                  { q: 'Gymnasium weekend hours during summer break', missing: 'Sports Facility Summer Circular', status: 'Needs Document Upload' },
                  { q: 'Robotics lab key access procedure after 10 PM', missing: 'Department Lab Access Policy', status: 'Needs Document Upload' }
                ].map((item, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs font-mono">
                    <div>
                      <div className="text-white font-medium">“{item.q}”</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">Missing: {item.missing}</div>
                    </div>
                    <span className="text-purple-300 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20 text-[11px]">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#080C18] border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Enterprise Tenant: University-Main-Campus</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
