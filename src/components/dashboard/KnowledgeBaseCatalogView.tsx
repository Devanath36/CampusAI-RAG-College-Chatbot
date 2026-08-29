import React, { useState } from 'react';
import { 
  Database, 
  Search, 
  FileText, 
  CheckCircle2, 
  Filter, 
  ShieldCheck, 
  Building2,
  AlertCircle
} from 'lucide-react';
import { CampusDocument } from '../../types';

interface KnowledgeBaseCatalogViewProps {
  documents: CampusDocument[];
  onInspectDoc?: (doc: CampusDocument) => void;
  onAskDocQuery?: (query: string) => void;
}

export const KnowledgeBaseCatalogView: React.FC<KnowledgeBaseCatalogViewProps> = ({
  documents,
  onInspectDoc,
  onAskDocQuery,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(documents.map((d) => d.category)))];

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.issuingBody.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (selectedCategory === 'All') return true;
    return doc.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-10 space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Database className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Campus Knowledge Base
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Official college documents indexed for verified semantic retrieval
          </p>
        </div>

        {documents.length > 0 && (
          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
            <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400">
              {documents.length} Indexed Documents
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-emerald-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Grounded
            </span>
          </div>
        )}
      </div>

      {documents.length === 0 ? (
        /* Required Empty State */
        <div 
          id="empty-kb-catalog-state"
          className="p-12 text-center rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4 max-w-md mx-auto"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Knowledge base is empty</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              An administrator needs to upload college documents before CampusAI can answer college-specific questions.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Search and Filters */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search official college handbooks, regulations, or issuing bodies..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            {/* Category Filter Pills */}
            {categories.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-xl text-xs transition-all shrink-0 ${
                      selectedCategory === cat
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Documents Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-4 group shadow-lg"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      {doc.category}
                    </span>
                    <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-mono">
                      <CheckCircle2 className="w-3 h-3" /> Indexed
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {doc.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-2">
                    {doc.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <div className="flex items-center space-x-1 text-slate-400">
                    <Building2 className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[160px]">{doc.issuingBody}</span>
                  </div>
                  <span>{doc.chunksCount} chunks • {doc.pages} pages</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

    </div>
  );
};
