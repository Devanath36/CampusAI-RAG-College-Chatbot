import React, { useState } from 'react';
import { 
  X, 
  Sliders, 
  ShieldCheck, 
  Layers, 
  Cpu, 
  Check, 
  Volume2, 
  Database,
  Sparkles
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose
}) => {
  const [similarityThreshold, setSimilarityThreshold] = useState(85);
  const [topK, setTopK] = useState(3);
  const [strictMode, setStrictMode] = useState(true);
  const [autoCite, setAutoCite] = useState(true);
  const [savedFeedback, setSavedFeedback] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    setSavedFeedback(true);
    setTimeout(() => {
      setSavedFeedback(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="relative w-full max-w-lg bg-[#0A0F1E] border border-white/15 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-[#0D1529] px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-white">
                RAG Engine & Grounding Settings
              </h3>
              <p className="text-xs font-mono text-cyan-400">Institutional Governance v2.6</p>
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

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh] font-mono text-xs text-slate-300">
          
          {/* Strict Grounding Toggle */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-white font-sans flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Zero-Hallucination Strict Mode
              </h4>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5 leading-snug">
                Forces AI to decline answering if query cannot be verified within indexed college documents.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStrictMode(!strictMode)}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 shrink-0 ${
                strictMode ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${strictMode ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* Similarity Threshold Slider */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white font-sans">Cosine Similarity Cutoff</span>
              <span className="text-cyan-300 font-bold">{similarityThreshold}% confidence</span>
            </div>
            <input
              type="range"
              min="70"
              max="95"
              step="5"
              value={similarityThreshold}
              onChange={(e) => setSimilarityThreshold(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span>70% (Broad Recall)</span>
              <span>85% (Optimal)</span>
              <span>95% (Exact Match Only)</span>
            </div>
          </div>

          {/* Top-K Chunks Selector */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white font-sans">Retrieved Context Budget (Top-K)</span>
              <span className="text-purple-300 font-bold">{topK} Chunks</span>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 font-sans">
              {[3, 5, 8].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTopK(k)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    topK === k
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-sm'
                      : 'bg-black/30 text-slate-400 border-white/5 hover:bg-white/5'
                  }`}
                >
                  {k} Chunks (~{k * 300} tokens)
                </button>
              ))}
            </div>
          </div>

          {/* Auto Citation Toggle */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-white font-sans flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-cyan-400" />
                Automatic Verbatim Citations
              </h4>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                Always append handbook titles, regulation codes, and page numbers to every AI response.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAutoCite(!autoCite)}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 shrink-0 ${
                autoCite ? 'bg-cyan-500' : 'bg-slate-700'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${autoCite ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-[#0D1529] border-t border-white/10 flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400">Target Tenant: University-Main</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold transition-all shadow-lg shadow-cyan-500/20"
            >
              {savedFeedback ? 'Saved!' : 'Apply Preferences'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
