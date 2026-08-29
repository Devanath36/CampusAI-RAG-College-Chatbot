import React, { useState, useEffect } from 'react';
import { 
  X, 
  FileText, 
  Database, 
  Layers, 
  Calendar, 
  Building2, 
  CheckCircle2, 
  HardDrive, 
  FileCode,
  Search,
  ExternalLink,
  Edit3,
  Save,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { CampusDocument } from '../../types';

interface DocumentDetailsModalProps {
  documentId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onDocumentUpdated?: (doc: CampusDocument) => void;
}

export const DocumentDetailsModal: React.FC<DocumentDetailsModalProps> = ({
  documentId,
  isOpen,
  onClose,
  onDocumentUpdated,
}) => {
  const [doc, setDoc] = useState<CampusDocument | null>(null);
  const [loading, setLoading] = useState(false);
  const [chunkFilter, setChunkFilter] = useState('');
  
  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDepartment, setEditDepartment] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editIssuingBody, setEditIssuingBody] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && documentId) {
      setIsEditing(false);
      setSaveSuccess(null);
      setSaveError(null);
      fetchDocDetails(documentId);
    } else {
      setDoc(null);
      setIsEditing(false);
    }
  }, [isOpen, documentId]);

  const fetchDocDetails = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/documents/${id}`);
      const data = await res.json();
      if (data.success && data.document) {
        setDoc(data.document);
        setEditTitle(data.document.title || '');
        setEditDepartment(data.document.department || 'Academic Affairs');
        setEditCategory(data.document.category || 'General');
        setEditIssuingBody(data.document.issuingBody || 'Academic Council');
        setEditDescription(data.document.description || '');
      }
    } catch (err) {
      console.error('Failed to fetch document details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartEdit = () => {
    if (!doc) return;
    setEditTitle(doc.title || '');
    setEditDepartment(doc.department || 'Academic Affairs');
    setEditCategory(doc.category || 'General');
    setEditIssuingBody(doc.issuingBody || 'Academic Council');
    setEditDescription(doc.description || '');
    setIsEditing(true);
    setSaveSuccess(null);
    setSaveError(null);
  };

  const handleSaveMetadata = async () => {
    if (!doc || !documentId) return;
    if (!editTitle.trim()) {
      setSaveError('Document title cannot be empty.');
      return;
    }

    setSaving(true);
    setSaveError(null);
    setSaveSuccess(null);

    const token = localStorage.getItem('campusai_auth_token') || localStorage.getItem('auth_token') || '';

    try {
      const res = await fetch(`/api/documents/${documentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          department: editDepartment.trim(),
          category: editCategory.trim(),
          issuingBody: editIssuingBody.trim(),
          description: editDescription.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setSaveError(data.message || data.error || 'Failed to update document metadata.');
      } else {
        setDoc(data.document);
        setIsEditing(false);
        setSaveSuccess('✓ Metadata and department updated successfully.');
        if (onDocumentUpdated) {
          onDocumentUpdated(data.document);
        }
        setTimeout(() => setSaveSuccess(null), 4000);
      }
    } catch (err: any) {
      setSaveError(err.message || 'Network error updating document.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !documentId) return null;

  const filteredChunks = doc?.chunks?.filter((c) =>
    c.snippet.toLowerCase().includes(chunkFilter.toLowerCase()) ||
    (c.regulationCode && c.regulationCode.toLowerCase().includes(chunkFilter.toLowerCase()))
  ) || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-3xl bg-[#0B1120] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/40">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {doc?.title || 'Document Inspector'}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                ID: {documentId} • Category: {doc?.category}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {!isEditing && doc && (
              <button
                type="button"
                onClick={handleStartEdit}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Metadata</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {saveSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{saveSuccess}</span>
            </div>
          )}

          {saveError && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center text-slate-500 space-y-3">
              <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs">Loading document vector metadata...</p>
            </div>
          ) : !doc ? (
            <div className="py-16 text-center text-slate-500 text-xs">
              Document could not be found or loaded.
            </div>
          ) : isEditing ? (
            /* EDIT METADATA FORM */
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-white">Edit Document Metadata</h4>
                  <p className="text-xs text-slate-400">Update title, assigned department, category, and governing authority.</p>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Admin Authority
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Document Title</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 font-medium"
                    placeholder="Official document title"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Assigned Department</label>
                    <input
                      type="text"
                      value={editDepartment}
                      onChange={(e) => setEditDepartment(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 font-mono text-[11px]"
                      placeholder="e.g. Academic Affairs, Financial Aid"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Category / Domain</label>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-indigo-500 font-mono text-[11px]"
                    >
                      <option value="Admissions">Admissions</option>
                      <option value="Academic & Exams">Academic & Exams</option>
                      <option value="Fees & Scholarships">Fees & Scholarships</option>
                      <option value="Hostel & Facilities">Hostel & Facilities</option>
                      <option value="Library">Library</option>
                      <option value="Placement & Internship">Placement & Internship</option>
                      <option value="Student Policies">Student Policies</option>
                      <option value="Clubs & Events">Clubs & Events</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Issuing Authority / Council</label>
                  <input
                    type="text"
                    value={editIssuingBody}
                    onChange={(e) => setEditIssuingBody(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 font-mono text-[11px]"
                    placeholder="e.g. Academic Council, Office of the Registrar"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Institutional Description</label>
                  <textarea
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                    placeholder="Summary of document scope and policies..."
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveMetadata}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-950 flex items-center space-x-1.5 transition-colors disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving Changes...' : 'Save Metadata'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Metadata Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 block uppercase">Pages</span>
                  <span className="text-base font-bold text-white">{doc.pageCount || doc.pages || 1}</span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 block uppercase">Vector Chunks</span>
                  <span className="text-base font-bold text-cyan-400">{doc.chunkCount || doc.chunksCount || doc.chunks?.length || 0}</span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 block uppercase">File Size</span>
                  <span className="text-base font-bold text-purple-400">{doc.fileSize}</span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 block uppercase">Status</span>
                  <span className="text-base font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Ready</span>
                  </span>
                </div>
              </div>

              {/* Scope & Governance */}
              <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2 text-xs">
                <div className="flex flex-wrap gap-4 text-slate-400 font-mono text-[11px]">
                  <span>Department: <strong className="text-slate-200">{doc.department || 'Academic Affairs'}</strong></span>
                  <span>•</span>
                  <span>Authority: <strong className="text-slate-200">{doc.issuingBody || 'Academic Council'}</strong></span>
                  <span>•</span>
                  <span>Indexed Date: <strong className="text-slate-200">{doc.lastUpdated}</strong></span>
                </div>
                {doc.description && (
                  <p className="text-slate-300 text-xs pt-1">{doc.description}</p>
                )}
              </div>

              {/* Chunks Inspector */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Indexed Vector Chunks ({doc.chunks?.length || 0})</span>
                  </h4>

                  <div className="relative">
                    <Search className="w-3 h-3 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Filter chunks..."
                      value={chunkFilter}
                      onChange={(e) => setChunkFilter(e.target.value)}
                      className="pl-7 pr-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {filteredChunks.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6 bg-slate-900/30 rounded-2xl border border-slate-800/60">
                    No matching chunks found.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {filteredChunks.map((chunk, idx) => (
                      <div
                        key={chunk.id || idx}
                        className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 text-xs space-y-1.5 transition-colors"
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span className="px-2 py-0.5 rounded-md bg-slate-950 text-indigo-300 border border-slate-800">
                            Page {chunk.pageNumber}
                          </span>
                          <span className="text-slate-500">{chunk.regulationCode || `CHK-${idx + 1}`}</span>
                        </div>
                        <p className="text-slate-200 leading-relaxed font-sans text-xs">
                          {chunk.snippet}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800/80 bg-slate-900/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

