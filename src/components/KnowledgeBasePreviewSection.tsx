import React, { useState, useEffect } from 'react';
import { 
  Database, 
  FileText, 
  Search, 
  Layers, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Filter, 
  ExternalLink,
  ChevronRight,
  BookOpen,
  ArrowRight,
  Loader2,
  FolderOpen
} from 'lucide-react';
import { KnowledgeStatistics } from '../types';

interface RealDocItem {
  id: string;
  title: string;
  category: string;
  pages: number;
  chunks: number;
  lastUpdated: string;
  department: string;
  status: string;
  sampleClause?: string;
  description?: string;
}

interface KnowledgeBasePreviewSectionProps {
  onSelectDoc?: (doc: RealDocItem) => void;
  onAskDocQuery?: (query: string) => void;
}

export const KnowledgeBasePreviewSection: React.FC<KnowledgeBasePreviewSectionProps> = ({
  onSelectDoc,
  onAskDocQuery
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeDocPreview, setActiveDocPreview] = useState<RealDocItem | null>(null);
  
  // Real database-backed statistics and document catalog
  const [statistics, setStatistics] = useState<KnowledgeStatistics>({
    totalDocuments: 0,
    readyDocuments: 0,
    processingDocuments: 0,
    failedDocuments: 0,
    totalChunks: 0,
    departmentCount: 0,
    departments: [],
    indexingPercentage: 0,
    totalVectors: 0,
  });
  const [documents, setDocuments] = useState<RealDocItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fetch real statistics and documents from backend
  const fetchLiveKnowledgeData = async () => {
    try {
      const [statsRes, docsRes] = await Promise.all([
        fetch('/api/statistics'),
        fetch('/api/documents'),
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData.success && statsData.statistics) {
          setStatistics(statsData.statistics);
        } else if (statsData.success) {
          setStatistics({
            totalDocuments: statsData.totalDocuments ?? 0,
            readyDocuments: statsData.readyDocuments ?? 0,
            processingDocuments: statsData.processingDocuments ?? 0,
            failedDocuments: statsData.failedDocuments ?? 0,
            totalChunks: statsData.totalChunks ?? 0,
            departmentCount: statsData.departmentCount ?? 0,
            departments: statsData.departments ?? [],
            indexingPercentage: statsData.indexingPercentage ?? 0,
            totalVectors: statsData.totalVectors ?? 0,
          });
        }
      }

      if (docsRes.ok) {
        const docsData = await docsRes.json();
        if (docsData.success && Array.isArray(docsData.documents)) {
          const mapped: RealDocItem[] = docsData.documents.map((d: any) => ({
            id: d.id,
            title: d.title || 'Untitled Document',
            category: d.category || 'General',
            pages: d.pages || d.pageCount || 1,
            chunks: d.chunksCount || d.chunkCount || 0,
            lastUpdated: d.lastUpdated ? `Updated ${new Date(d.lastUpdated).toLocaleDateString()}` : 'Recently updated',
            department: d.department || 'Academic Affairs',
            status: d.status === 'completed' ? 'Indexed (100%)' : d.status === 'indexing' ? 'Indexing...' : d.status || 'Ready',
            description: d.description || '',
            sampleClause: d.description || `Official reference publication by ${d.department || 'Academic Affairs'} governing student guidelines.`,
          }));
          setDocuments(mapped);
          if (mapped.length > 0 && !activeDocPreview) {
            setActiveDocPreview(mapped[0]);
          }
        }
      }
    } catch (err) {
      console.warn('Failed to fetch real knowledge base data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveKnowledgeData();
    // Auto-refresh when window regains focus or every 10 seconds
    const interval = setInterval(fetchLiveKnowledgeData, 10000);
    window.addEventListener('focus', fetchLiveKnowledgeData);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', fetchLiveKnowledgeData);
    };
  }, []);

  const categories = ['All', ...Array.from(new Set(documents.map((d) => d.category).filter(Boolean)))];

  const filteredDocs = documents.filter((d) => {
    const matchesCat = selectedCategory === 'All' || d.category === selectedCategory;
    const matchesSearch = d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          d.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (d.sampleClause && d.sampleClause.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const selectedPreview = activeDocPreview || (filteredDocs.length > 0 ? filteredDocs[0] : null);

  return (
    <section 
      id="knowledge-base" 
      className="py-24 bg-[#0A0F1D] border-y border-white/10 relative overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
            <Database className="w-3.5 h-3.5" />
            <span>Structured Document Repository</span>
          </div>

          <h2 
            id="knowledge-base-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white tracking-tight"
          >
            A Living Knowledge Base for Your Campus
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Continuously synchronized, vectorized, and parsed into granular semantic chunks ready for sub-second retrieval.
          </p>
        </div>

        {/* 4 Real Database Statistics Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <div className="p-5 rounded-2xl glass-panel text-center space-y-1 hover:border-cyan-500/30 transition-colors">
            <span className="text-3xl sm:text-4xl font-mono font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
              {isLoading ? '...' : statistics.totalDocuments}
            </span>
            <div className="text-xs font-semibold text-white tracking-wide">Documents</div>
            <div className="text-[11px] font-mono text-slate-400">
              {statistics.readyDocuments} Ready
            </div>
          </div>

          <div className="p-5 rounded-2xl glass-panel text-center space-y-1 hover:border-blue-500/30 transition-colors">
            <span className="text-3xl sm:text-4xl font-mono font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
              {isLoading ? '...' : statistics.totalChunks.toLocaleString()}
            </span>
            <div className="text-xs font-semibold text-white tracking-wide">Knowledge Chunks</div>
            <div className="text-[11px] font-mono text-slate-400">
              {statistics.totalVectors.toLocaleString()} Vectors
            </div>
          </div>

          <div className="p-5 rounded-2xl glass-panel text-center space-y-1 hover:border-purple-500/30 transition-colors">
            <span className="text-3xl sm:text-4xl font-mono font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              {isLoading ? '...' : statistics.departmentCount}
            </span>
            <div className="text-xs font-semibold text-white tracking-wide">Departments</div>
            <div className="text-[11px] font-mono text-slate-400">Cross-College Coverage</div>
          </div>

          <div className="p-5 rounded-2xl glass-panel text-center space-y-1 hover:border-emerald-500/30 transition-colors">
            <span className="text-3xl sm:text-4xl font-mono font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              {isLoading ? '...' : `${statistics.indexingPercentage}%`}
            </span>
            <div className="text-xs font-semibold text-white tracking-wide">Indexed</div>
            <div className="text-[11px] font-mono text-slate-400">Semantic Coverage Rate</div>
          </div>
        </div>

        {/* Dashboard-Style Knowledge Base Preview Container */}
        <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
          
          {/* Top Bar: Search & Filter Tabs */}
          <div className="p-5 sm:p-6 bg-[#0B1222]/90 border-b border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Search input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your college knowledge..."
                className="w-full bg-[#111C35] text-white placeholder-slate-400 text-xs sm:text-sm rounded-xl pl-9 pr-4 py-2.5 border border-white/10 focus:border-cyan-400 focus:outline-none transition-colors"
              />
            </div>

            {/* Category pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full md:w-auto pb-1 md:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

          </div>

          {/* Main 2-Column Dashboard Body */}
          {documents.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <FolderOpen className="w-8 h-8" />
              </div>
              <div className="max-w-md space-y-1">
                <h4 className="text-lg font-bold text-white">No Knowledge Base Documents Yet</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Sign in as an administrator to upload institutional handbooks, syllabus guidelines, and campus regulations.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
              
              {/* Left Col: Document Catalog List (Span 7) */}
              <div className="lg:col-span-7 p-5 sm:p-6 space-y-3 max-h-[460px] overflow-y-auto">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                  <span>Active Knowledge Documents ({filteredDocs.length})</span>
                  <span>Vector Ingestion State</span>
                </div>

                {filteredDocs.map((doc) => {
                  const isSelected = selectedPreview?.id === doc.id;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => {
                        setActiveDocPreview(doc);
                        if (onSelectDoc) onSelectDoc(doc);
                      }}
                      className={`p-4 rounded-xl transition-all cursor-pointer border flex items-center justify-between gap-4 ${
                        isSelected
                          ? 'bg-cyan-500/10 border-cyan-500/40 shadow-md'
                          : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/15'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`p-2.5 rounded-xl ${isSelected ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'}`}>
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-white truncate">
                              {doc.title}
                            </h4>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-300 shrink-0">
                              {doc.category}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-3 mt-1 font-mono">
                            <span>{doc.pages} Pages</span>
                            <span>•</span>
                            <span className="text-cyan-400">{doc.chunks} Chunks</span>
                            <span>•</span>
                            <span>{doc.lastUpdated}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full hidden sm:inline">
                          {doc.status}
                        </span>
                        <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'text-cyan-400 translate-x-0.5' : 'text-slate-500'}`} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Col: Selected Document Deep-Dive & Chunk Inspector (Span 5) */}
              {selectedPreview && (
                <div className="lg:col-span-5 p-5 sm:p-6 bg-[#070B14]/60 space-y-5 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase text-cyan-400 font-bold tracking-wider">
                        Indexed Document Details
                      </span>
                      <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified Official Source
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-xl font-heading font-bold text-white">
                        {selectedPreview.title}
                      </h3>
                      <p className="text-xs text-slate-400 font-mono">
                        Department: {selectedPreview.department}
                      </p>
                    </div>

                    {/* Metadata stats pill */}
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                        <span className="text-slate-400 block text-[10px]">Vector Density</span>
                        <span className="text-white font-bold">{selectedPreview.chunks} Chunks</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                        <span className="text-slate-400 block text-[10px]">Total Pages</span>
                        <span className="text-white font-bold">{selectedPreview.pages} Standard Pages</span>
                      </div>
                    </div>

                    {/* Extracted Sample Clause */}
                    <div className="space-y-2">
                      <span className="text-xs font-mono text-slate-300 font-semibold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        Document Overview & Excerpt
                      </span>
                      <div className="p-3.5 rounded-xl bg-[#111C35] border border-cyan-500/30 text-xs text-slate-200 font-mono leading-relaxed">
                        "{selectedPreview.sampleClause || selectedPreview.description || 'Official institutional document processed and vectorized for grounded retrieval.'}"
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onAskDocQuery && onAskDocQuery(`What are the key policies and guidelines in ${selectedPreview.title}?`)}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-semibold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 focus:outline-none"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Ask CampusAI About This Document</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>
              )}

            </div>
          )}

        </div>

      </div>
    </section>
  );
};
