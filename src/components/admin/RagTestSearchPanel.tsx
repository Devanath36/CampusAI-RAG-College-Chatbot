import React, { useState } from 'react';
import { 
  Sparkles, 
  Search, 
  Database, 
  Layers, 
  FileText, 
  Loader2, 
  AlertCircle, 
  CheckCircle2,
  Sliders
} from 'lucide-react';
import { RagTestChunkResult, RagTestResponse } from '../../types';

export const RagTestSearchPanel: React.FC = () => {
  const [query, setQuery] = useState('');
  const [topK, setTopK] = useState(4);
  const [minScore, setMinScore] = useState(0.25);
  const [loading, setLoading] = useState(false);
  const [testResult, setTestResult] = useState<RagTestResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleExecuteSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setErrorMsg(null);

    const token = localStorage.getItem('campusai_auth_token') || '';

    try {
      const response = await fetch('/api/documents/test-search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query: query.trim(),
          topK,
          minScore,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || data.error || 'Vector search test failed.');
        return;
      }

      setTestResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to connect to backend server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Test Knowledge Base</h2>
        <p className="text-xs text-slate-400">
          Execute real-time vector similarity searches against indexed document chunks in the Qdrant vector database.
        </p>
      </div>

      {/* Query Form */}
      <form onSubmit={handleExecuteSearch} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Ask a question about uploaded documents (e.g., What is the minimum attendance required for exams?)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={!query.trim() || loading}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition-all shrink-0 ${
              !query.trim() || loading
                ? 'bg-indigo-600/50 text-indigo-300 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Searching Vectors...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Test Retrieval</span>
              </>
            )}
          </button>
        </div>

        {/* Search controls */}
        <div className="flex flex-wrap items-center gap-6 pt-1 text-xs text-slate-400 font-mono">
          <div className="flex items-center space-x-2">
            <span>Top-K Results:</span>
            <select
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
            >
              <option value={2}>2 chunks</option>
              <option value={4}>4 chunks (Default)</option>
              <option value={6}>6 chunks</option>
              <option value={10}>10 chunks</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span>Min Similarity Threshold:</span>
            <select
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
            >
              <option value={0.20}>20% (Broad match)</option>
              <option value={0.25}>25% (Balanced)</option>
              <option value={0.35}>35% (Strict grounding)</option>
            </select>
          </div>
        </div>
      </form>

      {/* Error alert */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center space-x-2 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Results */}
      {testResult && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>
              Query: "<strong className="text-white">{testResult.query}</strong>"
            </span>
            <div className="flex items-center space-x-3">
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-indigo-300">
                {testResult.totalMatches} Matches Found
              </span>
              <span>Total Vectors: {testResult.totalVectorsInDb}</span>
            </div>
          </div>

          {testResult.results.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-300">No matching chunks above threshold.</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                The similarity threshold prevented returning irrelevant chunks (Hallucination Guard active).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {testResult.results.map((item, idx) => (
                <div
                  key={item.chunkId || idx}
                  className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 space-y-2.5 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-2.5">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-indigo-400" />
                      <span className="text-xs font-bold text-white">{item.documentTitle}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-950 text-slate-400 font-mono border border-slate-800">
                        Page {item.pageNumber}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold">
                        {item.score}% Similarity Match
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {item.regulationCode || 'REG'}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed font-sans">
                    {item.snippet}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
