import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  FileText, 
  Upload, 
  Trash2, 
  Users, 
  BarChart3, 
  Layers, 
  LogOut, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  Search, 
  Bot, 
  Sparkles, 
  RefreshCw, 
  Database,
  Building2,
  Calendar,
  X,
  FileCheck,
  Activity,
  ArrowUpRight,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Eye,
  Sliders,
  AlertTriangle,
  Loader2,
  Edit3
} from 'lucide-react';
import { AuthUser, CampusDocument } from '../../types';
import { useSystemStatus } from '../../context/SystemStatusContext';
import { DocumentUploadModal } from './DocumentUploadModal';
import { DocumentDetailsModal } from './DocumentDetailsModal';
import { RagTestSearchPanel } from './RagTestSearchPanel';
import { CAMPUS_CATEGORIES, normalizeCategory } from '../../constants/categories';

interface AdminDashboardProps {
  user: AuthUser;
  onLogout: () => void;
  onSwitchToStudentView?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  onLogout,
  onSwitchToStudentView,
}) => {
  const [activeTab, setActiveTab] = useState<'documents' | 'test-rag' | 'analytics' | 'users' | 'system-health'>('documents');
  const { systemHealth, statistics, ragState, badgeText, ragLabel, services, metrics, refreshHealth, loading: healthLoading } = useSystemStatus();
  const [refreshingHealth, setRefreshingHealth] = useState(false);

  // Documents state (ZERO fake data)
  const [documents, setDocuments] = useState<CampusDocument[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');

  // Modals & Actions
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  
  // Delete Dialog state
  const [docToDelete, setDocToDelete] = useState<CampusDocument | null>(null);
  const [deletingDoc, setDeletingDoc] = useState(false);

  // Reprocess state
  const [reprocessingId, setReprocessingId] = useState<string | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [actionErrorMsg, setActionErrorMsg] = useState<string | null>(null);

  // Analytics state
  const [analytics, setAnalytics] = useState<any>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Users state
  const [usersList, setUsersList] = useState<AuthUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    fetchDocuments();
    fetchAnalytics();
    fetchUsers();
  }, []);

  const fetchDocuments = async () => {
    setLoadingDocs(true);
    try {
      const res = await fetch('/api/documents');
      const data = await res.json();
      if (data.success && data.documents) {
        setDocuments(data.documents);
      } else {
        setDocuments([]);
      }
    } catch (err) {
      console.error('Failed to fetch documents:', err);
      setDocuments([]);
    } finally {
      setLoadingDocs(false);
    }
  };

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    const token = localStorage.getItem('campusai_auth_token') || '';
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && data.analytics) {
        setAnalytics(data.analytics);
      }
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    const token = localStorage.getItem('campusai_auth_token') || '';
    try {
      const res = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && data.users) {
        setUsersList(data.users);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleDocumentUploaded = (newDoc: CampusDocument) => {
    fetchDocuments();
    fetchAnalytics();
    setActionSuccessMsg(`✓ Document "${newDoc.title}" indexed into knowledge base.`);
    setTimeout(() => setActionSuccessMsg(null), 5000);
  };

  const handleReprocess = async (doc: CampusDocument) => {
    setReprocessingId(doc.id);
    setActionErrorMsg(null);
    setActionSuccessMsg(null);

    const token = localStorage.getItem('campusai_auth_token') || '';
    try {
      const res = await fetch(`/api/documents/${doc.id}/reprocess`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) {
        setActionErrorMsg(data.message || 'Failed to reprocess document.');
      } else {
        setActionSuccessMsg(`✓ Successfully reprocessed "${doc.title}". Vector embeddings updated.`);
        fetchDocuments();
        fetchAnalytics();
      }
    } catch (err: any) {
      setActionErrorMsg(err.message || 'Network error during document reprocessing.');
    } finally {
      setReprocessingId(null);
      setTimeout(() => {
        setActionSuccessMsg(null);
        setActionErrorMsg(null);
      }, 5000);
    }
  };

  const confirmDeleteDocument = async () => {
    if (!docToDelete) return;
    setDeletingDoc(true);
    setActionErrorMsg(null);
    setActionSuccessMsg(null);

    const token = localStorage.getItem('campusai_auth_token') || '';
    try {
      const res = await fetch(`/api/documents/${docToDelete.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) {
        setActionErrorMsg(data.message || 'Failed to delete document.');
      } else {
        setActionSuccessMsg(`✓ Removed "${docToDelete.title}" and its vectors from knowledge base.`);
        setDocToDelete(null);
        fetchDocuments();
        fetchAnalytics();
      }
    } catch (err: any) {
      setActionErrorMsg(err.message || 'Network error during document deletion.');
    } finally {
      setDeletingDoc(false);
      setTimeout(() => {
        setActionSuccessMsg(null);
        setActionErrorMsg(null);
      }, 5000);
    }
  };

  const handleToggleUserStatus = async (targetUser: AuthUser) => {
    const newStatus = targetUser.status === 'active' ? 'disabled' : 'active';
    const token = localStorage.getItem('campusai_auth_token') || '';
    try {
      const res = await fetch(`/api/admin/users/${targetUser.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setUsersList((prev) =>
          prev.map((u) => (u.id === targetUser.id ? { ...u, status: newStatus } : u))
        );
      }
    } catch (err) {
      console.error('Failed to update user status:', err);
    }
  };

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = { All: documents.length };
    CAMPUS_CATEGORIES.forEach((c) => {
      counts[c] = 0;
    });
    documents.forEach((d) => {
      const normalized = normalizeCategory(d.category);
      counts[normalized] = (counts[normalized] || 0) + 1;
    });
    return counts;
  }, [documents]);

  const filteredDocs = documents.filter((d) => {
    const matchesSearch =
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.department && d.department.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedCategoryFilter === 'All' ||
      normalizeCategory(d.category) === selectedCategoryFilter ||
      d.category.toLowerCase() === selectedCategoryFilter.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-white">
      
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B14]/90 backdrop-blur-md px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center space-x-3.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white flex items-center justify-center shadow-lg shadow-indigo-950 font-bold text-sm tracking-wide">
            C
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-sm font-bold text-white tracking-tight">CampusAI</h1>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold">
                Admin Console
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Institutional Document Management & RAG Engine</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {onSwitchToStudentView && (
            <button
              onClick={onSwitchToStudentView}
              className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition-colors"
            >
              <Bot className="w-3.5 h-3.5 text-indigo-400" />
              <span>Student Chat View</span>
            </button>
          )}

          <div className="h-4 w-px bg-slate-800 hidden sm:block"></div>

          <div className="flex items-center space-x-2.5 pl-1">
            <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-xs">
              {user.name.charAt(0)}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-white leading-tight">{user.name}</p>
              <p className="text-[10px] text-slate-400 leading-tight">{user.department}</p>
            </div>
          </div>

          <button
            onClick={onLogout}
            title="Sign out"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col md:flex-row gap-6">
        
        {/* Left Navigation Sidebar */}
        <aside className="w-full md:w-64 shrink-0 space-y-6">
          <div className="space-y-1.5">
            <button
              id="tab-documents-btn"
              onClick={() => setActiveTab('documents')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'documents'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <FileText className="w-4 h-4" />
                <span>Knowledge Base</span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-950/60 font-mono">
                {documents.length}
              </span>
            </button>

            <button
              id="tab-test-rag-btn"
              onClick={() => setActiveTab('test-rag')}
              className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'test-rag'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Test Knowledge Base</span>
            </button>

            <button
              id="tab-analytics-btn"
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'analytics'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Analytics & Logs</span>
            </button>

            <button
              id="tab-users-btn"
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'users'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Users className="w-4 h-4" />
                <span>User Accounts</span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-950/60 font-mono">
                {usersList.length}
              </span>
            </button>

            <button
              id="tab-system-health-btn"
              onClick={() => setActiveTab('system-health')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'system-health'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Activity className="w-4 h-4" />
                <span>System Diagnostics</span>
              </div>
              <span className={`w-2 h-2 rounded-full ${
                ragState === 'online' ? 'bg-emerald-400 animate-pulse' :
                ragState === 'processing' ? 'bg-indigo-400 animate-pulse' :
                ragState === 'no_documents' ? 'bg-amber-400' :
                'bg-rose-400'
              }`} />
            </button>
          </div>

          {/* Institutional Real System Status Card */}
          <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 text-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-slate-300 flex items-center space-x-1.5">
                {ragState === 'online' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : ragState === 'processing' ? (
                  <Loader2 className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
                ) : ragState === 'no_documents' ? (
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                )}
                <span>{ragLabel}</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  setRefreshingHealth(true);
                  await refreshHealth();
                  setTimeout(() => setRefreshingHealth(false), 400);
                }}
                disabled={refreshingHealth}
                title="Refresh system diagnostics"
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <RefreshCw className={`w-3 h-3 ${refreshingHealth ? 'animate-spin text-indigo-400' : ''}`} />
              </button>
            </div>

            <div className="space-y-1.5 pt-1 border-t border-slate-800/60 font-mono text-[10px]">
              <div className="flex items-center justify-between text-slate-400">
                <span>Vector Store</span>
                <span className={services.vectorDatabase === 'online' ? 'text-emerald-400' : 'text-rose-400'}>
                  {services.vectorDatabase === 'online' ? `${metrics.totalVectors} Vectors` : 'Offline'}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>AI Service</span>
                <span className={services.aiService === 'online' ? 'text-emerald-400' : 'text-rose-400'}>
                  {services.aiService === 'online' ? 'Connected' : 'Unavailable'}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Ingestion</span>
                <span className={services.documentProcessing === 'processing' ? 'text-indigo-400 animate-pulse' : 'text-emerald-400'}>
                  {services.documentProcessing === 'processing' ? 'Processing' : 'Idle / Ready'}
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 min-w-0">
          
          {/* Action Alerts */}
          {actionSuccessMsg && (
            <div className="mb-5 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center space-x-2.5 text-xs animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{actionSuccessMsg}</span>
            </div>
          )}

          {actionErrorMsg && (
            <div className="mb-5 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center space-x-2.5 text-xs animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{actionErrorMsg}</span>
            </div>
          )}

          {/* VIEW: Knowledge Base Document Dashboard */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              
              {/* Header section matching exact requirements */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">Knowledge Base</h2>
                  <p className="text-xs text-slate-400">
                    Upload and manage the documents used by CampusAI.
                  </p>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search documents..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <button
                    id="new-document-upload-btn"
                    onClick={() => setUploadModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-lg shadow-indigo-950 transition-colors shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Upload Document</span>
                  </button>
                </div>
              </div>

              {/* Category Filter Chips Bar */}
              {documents.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                  <button
                    onClick={() => setSelectedCategoryFilter('All')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors flex items-center space-x-1.5 ${
                      selectedCategoryFilter === 'All'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <span>All</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-mono">
                      {categoryCounts['All'] || 0}
                    </span>
                  </button>

                  {CAMPUS_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors flex items-center space-x-1.5 ${
                        selectedCategoryFilter === cat
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        (categoryCounts[cat] || 0) > 0 ? 'bg-indigo-950 text-indigo-300 border border-indigo-800/50' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {categoryCounts[cat] || 0}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Documents List or Strict Empty State */}
              {loadingDocs ? (
                <div className="py-20 text-center text-slate-500 space-y-3">
                  <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs">Loading indexed documents...</p>
                </div>
              ) : documents.length === 0 ? (
                /* Strict Empty State matching Section 4 */
                <div 
                  id="empty-knowledge-base-state"
                  className="py-16 px-6 rounded-3xl bg-slate-900/40 border border-slate-800 text-center space-y-4 max-w-md mx-auto my-8"
                >
                  <div className="text-4xl select-none">📚</div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-white tracking-tight">Your knowledge base is empty</h3>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                      Upload your first college document to start building the RAG knowledge base.
                    </p>
                  </div>
                  <button
                    id="empty-state-upload-btn"
                    onClick={() => setUploadModalOpen(true)}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-950 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Document</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="text-xs font-mono text-slate-500 flex items-center justify-between px-1">
                    <span>{filteredDocs.length} Total Documents Indexed</span>
                    <span>Qdrant Vector Partition Active</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5">
                    {filteredDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="flex items-start space-x-3.5">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                          
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-semibold text-white">{doc.title}</h4>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                                Ready
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-950 text-indigo-300 border border-slate-800 font-mono">
                                {doc.category}
                              </span>
                            </div>

                            <p className="text-xs text-slate-400 line-clamp-1">{doc.description}</p>

                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5 font-mono">
                              <span>Dept: <strong className="text-slate-300">{doc.department || 'Academic Affairs'}</strong></span>
                              <span>•</span>
                              <span>{doc.pages || doc.pageCount || 1} Pages</span>
                              <span>•</span>
                              <span>{doc.chunksCount || doc.chunkCount || 0} Chunks</span>
                              <span>•</span>
                              <span>{doc.fileSize}</span>
                              <span>•</span>
                              <span>Updated {doc.lastUpdated}</span>
                            </div>
                          </div>
                        </div>

                        {/* Actions: View, Reprocess, Delete */}
                        <div className="flex items-center space-x-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800/60 justify-end">
                          <button
                            onClick={() => {
                              setSelectedDocId(doc.id);
                              setDetailsModalOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium flex items-center space-x-1.5 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>

                          <button
                            onClick={() => {
                              setSelectedDocId(doc.id);
                              setDetailsModalOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-indigo-300 hover:text-indigo-200 text-xs font-medium flex items-center space-x-1.5 transition-colors"
                            title="Edit metadata & department"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            disabled={reprocessingId === doc.id}
                            onClick={() => handleReprocess(doc)}
                            className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-indigo-300 text-xs font-medium flex items-center space-x-1.5 transition-colors disabled:opacity-50"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${reprocessingId === doc.id ? 'animate-spin text-indigo-400' : ''}`} />
                            <span>{reprocessingId === doc.id ? 'Reprocessing...' : 'Reprocess'}</span>
                          </button>

                          <button
                            onClick={() => setDocToDelete(doc)}
                            className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-transparent hover:border-rose-500/30 transition-colors"
                            title="Delete Document"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW: Test Knowledge Base (RAG Search Test Area) */}
          {activeTab === 'test-rag' && (
            <RagTestSearchPanel />
          )}

          {/* VIEW: Analytics & Logs */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Analytics & Operational Logs</h2>
                <p className="text-xs text-slate-400">
                  Real query metrics, student satisfaction ratings, and knowledge retrieval latencies.
                </p>
              </div>

              {loadingAnalytics ? (
                <div className="py-20 text-center text-slate-500 space-y-3">
                  <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs">Loading analytics data...</p>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  {/* Top Stats Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                      <span className="text-slate-400 text-xs font-medium">Total Documents</span>
                      <p className="text-2xl font-bold text-white">
                        {statistics?.totalDocuments ?? analytics?.totalDocuments ?? documents.length}
                      </p>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {statistics?.readyDocuments ?? analytics?.readyDocuments ?? 0} Ready • {statistics?.indexingPercentage ?? analytics?.indexingPercentage ?? 0}% Indexed
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                      <span className="text-slate-400 text-xs font-medium">Knowledge Chunks</span>
                      <p className="text-2xl font-bold text-cyan-400">
                        {(statistics?.totalChunks ?? analytics?.totalChunks ?? 0).toLocaleString()}
                      </p>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {(statistics?.totalVectors ?? analytics?.totalVectors ?? 0).toLocaleString()} Vectors
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                      <span className="text-slate-400 text-xs font-medium">Total Student Queries</span>
                      <p className="text-2xl font-bold text-indigo-400">{analytics?.totalQueries || 0}</p>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {analytics?.accuracyRate || 100}% Grounded Rate
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                      <span className="text-slate-400 text-xs font-medium">Registered Users</span>
                      <p className="text-2xl font-bold text-purple-400">{usersList.length}</p>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {statistics?.departmentCount ?? analytics?.departmentCount ?? 0} Active Depts
                      </span>
                    </div>
                  </div>

                  {/* Real Logs Table */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-white">Recent Student Retrieval Logs</h3>
                    {!analytics?.recentLogs || analytics.recentLogs.length === 0 ? (
                      <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-500">
                        No student queries recorded yet.
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden">
                        <div className="divide-y divide-slate-800/80">
                          {analytics.recentLogs.map((log: any) => (
                            <div key={log.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                              <div className="space-y-0.5">
                                <p className="text-slate-200 font-medium font-sans">"{log.query}"</p>
                                <div className="flex items-center space-x-2 text-[10px] text-slate-500 font-mono">
                                  <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                                  <span>•</span>
                                  <span>Latency: {log.latencyMs}ms</span>
                                  <span>•</span>
                                  <span>Sources: {log.sourcesCount}</span>
                                </div>
                              </div>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-medium self-start sm:self-auto ${
                                log.status === 'grounded'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : log.status === 'empty_kb'
                                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              }`}>
                                {log.status === 'grounded' ? 'Grounded (Verified)' : log.status === 'empty_kb' ? 'Empty KB Refusal' : 'Zero Match Refusal'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>
          )}

          {/* VIEW: Users Management */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Campus User Management</h2>
                <p className="text-xs text-slate-400">
                  Manage registered campus accounts, student access, and administrative role assignments.
                </p>
              </div>

              {loadingUsers ? (
                <div className="py-20 text-center text-slate-500 space-y-3">
                  <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs">Loading user directory...</p>
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden divide-y divide-slate-800/80">
                  {usersList.map((u) => (
                    <div key={u.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-full bg-slate-800 text-slate-300 font-bold flex items-center justify-center text-xs">
                          {u.name.charAt(0)}
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-white">{u.name}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                              u.role === 'admin'
                                ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold'
                                : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                            }`}>
                              {u.role.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-slate-400 text-[11px]">{u.email} • {u.department}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                          u.status === 'active'
                            ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                            : 'text-slate-400 bg-slate-800'
                        }`}>
                          {u.status.toUpperCase()}
                        </span>

                        <button
                          onClick={() => handleToggleUserStatus(u)}
                          className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
                        >
                          {u.status === 'active' ? 'Disable Account' : 'Enable Account'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: Real System Health & Diagnostics */}
          {activeTab === 'system-health' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                    <Activity className="w-5 h-5 text-indigo-400" />
                    <span>Real System Health & Services Status</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Live end-to-end diagnostics of the RAG pipeline, vector database, embeddings, database, and LLM engine.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    setRefreshingHealth(true);
                    await refreshHealth();
                    setTimeout(() => setRefreshingHealth(false), 500);
                  }}
                  disabled={refreshingHealth}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-950 transition-all flex items-center space-x-2 self-start sm:self-auto"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshingHealth ? 'animate-spin' : ''}`} />
                  <span>Run Live Diagnostics</span>
                </button>
              </div>

              {/* Top Banner Status */}
              <div className={`p-5 rounded-2xl border ${
                ragState === 'online'
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : ragState === 'processing'
                  ? 'bg-indigo-500/10 border-indigo-500/30'
                  : ragState === 'no_documents'
                  ? 'bg-amber-500/10 border-amber-500/30'
                  : 'bg-rose-500/10 border-rose-500/30'
              } flex flex-col md:flex-row md:items-center justify-between gap-4`}>
                <div className="flex items-start md:items-center space-x-3.5">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    ragState === 'online' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                    ragState === 'processing' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' :
                    ragState === 'no_documents' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}>
                    {ragState === 'online' ? <CheckCircle2 className="w-5 h-5" /> :
                     ragState === 'processing' ? <Loader2 className="w-5 h-5 animate-spin" /> :
                     <AlertCircle className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-white">{ragLabel}</h3>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        systemHealth?.status === 'healthy' ? 'bg-emerald-500/20 text-emerald-300' :
                        systemHealth?.status === 'degraded' ? 'bg-amber-500/20 text-amber-300' :
                        'bg-rose-500/20 text-rose-300'
                      }`}>
                        SYSTEM: {systemHealth?.status ? systemHealth.status.toUpperCase() : 'UNKNOWN'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {systemHealth?.summary || 'System health status retrieved directly from live backend diagnostics.'}
                    </p>
                  </div>
                </div>

                <div className="text-right text-[11px] font-mono text-slate-400 shrink-0">
                  <span>Last checked: {systemHealth?.timestamp ? new Date(systemHealth.timestamp).toLocaleTimeString() : 'Just now'}</span>
                </div>
              </div>

              {/* Subsystem Health Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* 1. Backend API */}
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-white flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-cyan-400" />
                      <span>Backend API</span>
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      services.backend === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {services.backend?.toUpperCase() || 'OFFLINE'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Express REST service on port 3000</p>
                </div>

                {/* 2. Database Store */}
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-white flex items-center gap-1.5">
                      <Database className="w-4 h-4 text-blue-400" />
                      <span>Database Store</span>
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      services.database === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {services.database?.toUpperCase() || 'OFFLINE'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Stores users, docs, threads & analytics</p>
                </div>

                {/* 3. Auth Service */}
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-white flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-purple-400" />
                      <span>Auth Service</span>
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      services.authentication === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {services.authentication?.toUpperCase() || 'OFFLINE'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">JWT token validation & RBAC security</p>
                </div>

                {/* 4. Document Processing */}
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-white flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-amber-400" />
                      <span>Doc Ingestion</span>
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      services.documentProcessing === 'processing' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse' :
                      services.documentProcessing === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {services.documentProcessing?.toUpperCase() || 'OFFLINE'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">PDF parsing, page mapping & chunking</p>
                </div>

                {/* 5. Embedding Service */}
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-white flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-emerald-400" />
                      <span>Embedding Service</span>
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      services.embeddings === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {services.embeddings?.toUpperCase() || 'OFFLINE'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">text-embedding-004 (768-D vectors)</p>
                </div>

                {/* 6. Vector DB */}
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-white flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-cyan-400" />
                      <span>Vector Store</span>
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      services.vectorDatabase === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {services.vectorDatabase?.toUpperCase() || 'OFFLINE'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{metrics.totalVectors} vectors loaded & indexed</p>
                </div>

                {/* 7. AI Service */}
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-white flex items-center gap-1.5">
                      <Bot className="w-4 h-4 text-indigo-400" />
                      <span>Gemini AI Engine</span>
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      services.aiService === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {services.aiService?.toUpperCase() || 'OFFLINE'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">gemini-2.5-flash LLM grounded reasoning</p>
                </div>

                {/* 8. RAG Pipeline State */}
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Grounded RAG</span>
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      ragState === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      ragState === 'processing' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                      ragState === 'no_documents' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {ragState.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{badgeText}</p>
                </div>

              </div>

              {/* Real Metrics Table */}
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                <h3 className="font-bold text-sm text-white">Live Knowledge Base Index Metrics</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-xl font-bold text-white block">{metrics.totalDocuments}</span>
                    <span className="text-[11px] text-slate-400">Indexed Documents</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-xl font-bold text-cyan-300 block">{metrics.totalChunks}</span>
                    <span className="text-[11px] text-slate-400">Total Chunks</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-xl font-bold text-indigo-300 block">{metrics.totalVectors}</span>
                    <span className="text-[11px] text-slate-400">Active Vectors (768-D)</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-xl font-bold text-emerald-400 block">{metrics.totalUsers}</span>
                    <span className="text-[11px] text-slate-400">Registered Users</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Upload Document Modal */}
      <DocumentUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUploadSuccess={handleDocumentUploaded}
      />

      {/* Document Details Modal */}
      <DocumentDetailsModal
        documentId={selectedDocId}
        isOpen={detailsModalOpen}
        onClose={() => {
          setDetailsModalOpen(false);
          setSelectedDocId(null);
        }}
        onDocumentUpdated={(updatedDoc) => {
          setDocuments((prev) =>
            prev.map((d) => (d.id === updatedDoc.id ? { ...d, ...updatedDoc } : d))
          );
          fetchDocuments();
          fetchAnalytics();
        }}
      />

      {/* Delete Confirmation Modal (Section 19) */}
      {docToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#0B1120] border border-slate-800 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-white tracking-tight">Delete this document?</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                This will remove "{docToDelete.title}" and its indexed knowledge from the RAG knowledge base. This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                disabled={deletingDoc}
                onClick={() => setDocToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deletingDoc}
                onClick={confirmDeleteDocument}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-950 transition-colors flex items-center space-x-1.5"
              >
                {deletingDoc ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
