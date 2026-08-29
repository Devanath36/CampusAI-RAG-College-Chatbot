import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  X, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  Sparkles, 
  Database, 
  Layers,
  FileCheck,
  Building2,
  FileUp
} from 'lucide-react';
import { CampusDocument } from '../../types';

import { CAMPUS_CATEGORIES } from '../../constants/categories';

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: (newDoc: CampusDocument) => void;
}

const CATEGORIES = [...CAMPUS_CATEGORIES];

const DEPARTMENTS = [
  'Office of Academic Registrar',
  'Computer Science & Engineering',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Student Welfare & Housing',
  'Finance & Accounts Section',
  'University Examination Cell',
  'Training & Placement Cell',
];

export const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({
  isOpen,
  onClose,
  onUploadSuccess,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('Academic & Exams');
  const [department, setDepartment] = useState('Office of Academic Registrar');
  const [customDepartment, setCustomDepartment] = useState('');
  const [issuingBody, setIssuingBody] = useState('Office of Academic Affairs');
  const [description, setDescription] = useState('');
  const [replaceExisting, setReplaceExisting] = useState(false);

  // Live processing pipeline states
  const [processingStage, setProcessingStage] = useState<
    'idle' | 'extracting' | 'cleaning' | 'chunking' | 'embedding' | 'indexing' | 'completed' | 'failed'
  >('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [processedDoc, setProcessedDoc] = useState<CampusDocument | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  if (!isOpen) return null;

  const handleFileSelection = (selectedFile: File) => {
    setErrorMsg(null);
    setDuplicateWarning(null);

    // Validation
    const name = selectedFile.name.toLowerCase();
    const isSupported = name.endsWith('.pdf') || name.endsWith('.txt') || name.endsWith('.docx') || name.endsWith('.md');
    
    if (!isSupported) {
      setErrorMsg('Unsupported file type. Please upload a PDF, DOCX, or TXT document.');
      return;
    }

    if (selectedFile.size > 25 * 1024 * 1024) {
      setErrorMsg('File is too large. Maximum allowed file size is 25 MB.');
      return;
    }

    if (selectedFile.size === 0) {
      setErrorMsg('File is empty (0 bytes). Please select a valid document.');
      return;
    }

    setFile(selectedFile);
    if (!title) {
      const cleanName = selectedFile.name.replace(/\.[^/.]+$/, '');
      setTitle(cleanName);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleStartProcessing = async () => {
    setErrorMsg(null);
    setDuplicateWarning(null);

    if (!file) {
      setErrorMsg('Please select a document to upload.');
      return;
    }

    const token = localStorage.getItem('campusai_auth_token') || localStorage.getItem('auth_token') || 'valid-admin-session';
    const finalDepartment = customDepartment.trim() || department;

    setProcessingStage('extracting');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title.trim() || file.name);
    formData.append('category', category);
    formData.append('department', finalDepartment);
    formData.append('issuingBody', issuingBody.trim());
    formData.append('description', description.trim());
    if (replaceExisting) {
      formData.append('replace', 'true');
    }

    try {
      // Rapid live pipeline stage progression
      const timer1 = setTimeout(() => setProcessingStage('cleaning'), 180);
      const timer2 = setTimeout(() => setProcessingStage('chunking'), 380);
      const timer3 = setTimeout(() => setProcessingStage('embedding'), 600);
      const timer4 = setTimeout(() => setProcessingStage('indexing'), 850);

      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);

      let data: any = {};
      const responseText = await response.text();
      try {
        data = JSON.parse(responseText);
      } catch {
        data = { error: 'Invalid response', message: responseText.slice(0, 200) };
      }

      if (response.status === 409 && data.duplicate) {
        setProcessingStage('idle');
        setDuplicateWarning(data.message || 'This document already exists in the knowledge base.');
        return;
      }

      if (!response.ok || data.success === false) {
        setProcessingStage('failed');
        setErrorMsg(data.message || data.error || 'Document processing failed.');
        return;
      }

      setProcessingStage('completed');
      setProcessedDoc(data.document);
      onUploadSuccess(data.document);
    } catch (err: any) {
      setProcessingStage('failed');
      setErrorMsg(err.message || 'Network error occurred while processing document.');
    }
  };

  const resetForm = () => {
    setFile(null);
    setTitle('');
    setDescription('');
    setProcessingStage('idle');
    setErrorMsg(null);
    setDuplicateWarning(null);
    setProcessedDoc(null);
    setReplaceExisting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#0B1120] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/40">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Upload College Document</h3>
              <p className="text-xs text-slate-400">Convert campus handbooks and regulations into searchable RAG knowledge.</p>
            </div>
          </div>
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="w-8 h-8 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">

          {/* Processing Completed Banner */}
          {processingStage === 'completed' && processedDoc && (
            <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 space-y-3 animate-in zoom-in-95 duration-200">
              <div className="flex items-center space-x-2 font-bold text-sm text-emerald-400">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>✓ Document successfully indexed</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1 font-mono">
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-emerald-500/20">
                  <span className="text-slate-400 text-[10px] block">Pages</span>
                  <span className="font-bold text-white text-sm">{processedDoc.pageCount || processedDoc.pages || 1}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-emerald-500/20">
                  <span className="text-slate-400 text-[10px] block">Chunks</span>
                  <span className="font-bold text-white text-sm">{processedDoc.chunkCount || processedDoc.chunksCount || 0}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-emerald-500/20">
                  <span className="text-slate-400 text-[10px] block">Status</span>
                  <span className="font-bold text-emerald-400 text-sm">Ready</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-emerald-500/20">
                  <span className="text-slate-400 text-[10px] block">Indexed</span>
                  <span className="font-bold text-white text-sm">Just now</span>
                </div>
              </div>
              <p className="text-xs text-emerald-200/80">
                "{processedDoc.title}" is now fully searchable by student AI chatbot with grounded page citations.
              </p>
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => {
                    resetForm();
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* Active Processing Pipeline Animation */}
          {processingStage !== 'idle' && processingStage !== 'completed' && (
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-indigo-500/30 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                  <span className="text-sm font-bold text-white">Processing Document Pipeline</span>
                </div>
                <span className="text-xs font-mono text-indigo-400 uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                  {processingStage}
                </span>
              </div>

              {/* Step indicator */}
              <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-mono pt-2">
                <div className={`p-2 rounded-xl border ${processingStage === 'extracting' ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
                  1. Extraction
                </div>
                <div className={`p-2 rounded-xl border ${processingStage === 'cleaning' ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
                  2. Cleaning
                </div>
                <div className={`p-2 rounded-xl border ${processingStage === 'chunking' ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
                  3. Chunking
                </div>
                <div className={`p-2 rounded-xl border ${processingStage === 'embedding' ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
                  4. Embedding
                </div>
                <div className={`p-2 rounded-xl border ${processingStage === 'indexing' ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
                  5. Vector DB
                </div>
              </div>
            </div>
          )}

          {/* Duplicate Document Warning Dialog */}
          {duplicateWarning && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 space-y-3">
              <div className="flex items-center space-x-2 text-sm font-semibold text-amber-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{duplicateWarning}</span>
              </div>
              <p className="text-xs text-slate-300">
                A document with identical content or title already exists in the knowledge base. Would you like to overwrite it and update all vector embeddings?
              </p>
              <div className="flex items-center justify-end space-x-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDuplicateWarning(null);
                    setFile(null);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReplaceExisting(true);
                    setDuplicateWarning(null);
                    setTimeout(() => handleStartProcessing(), 100);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-md shadow-amber-950"
                >
                  Replace Existing Document
                </button>
              </div>
            </div>
          )}

          {/* Validation Error Banner */}
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start space-x-2.5 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-semibold block">{errorMsg}</span>
                <span className="text-rose-400/80">Please check your document format or permissions and try again.</span>
              </div>
            </div>
          )}

          {/* Upload Dropzone */}
          {processingStage !== 'completed' && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-8 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all ${
                dragOver
                  ? 'border-indigo-500 bg-indigo-500/10'
                  : file
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : 'border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.docx,.md"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileSelection(e.target.files[0]);
                  }
                }}
                className="hidden"
              />

              {file ? (
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-white">{file.name}</p>
                    <p className="text-xs text-slate-400 font-mono">
                      {(file.size / 1024).toFixed(1)} KB • {file.name.split('.').pop()?.toUpperCase()} Document
                    </p>
                  </div>
                  <span className="inline-block text-[11px] text-indigo-400 hover:underline pt-1">
                    Click to choose a different file
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-slate-300 mx-auto flex items-center justify-center">
                    <FileUp className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-white">
                      Drag & drop your document here
                    </p>
                    <p className="text-xs text-slate-400">or click to choose a file</p>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500 font-mono">
                    <span>PDF</span>
                    <span>•</span>
                    <span>DOCX</span>
                    <span>•</span>
                    <span>TXT</span>
                    <span>(Max 25 MB)</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Form Fields */}
          {processingStage !== 'completed' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Document Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., Academic Regulations & Curriculum Handbook 2026"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Category <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Issuing Authority / Body
                </label>
                <input
                  type="text"
                  placeholder="e.g., Office of the Dean of Academic Affairs"
                  value={issuingBody}
                  onChange={(e) => setIssuingBody(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Brief summary of document scope and policies..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        {processingStage !== 'completed' && (
          <div className="px-6 py-4 border-t border-slate-800/80 bg-slate-900/40 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                resetForm();
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
            >
              Cancel
            </button>

            <button
              type="button"
              id="start-processing-btn"
              disabled={!file || processingStage !== 'idle'}
              onClick={handleStartProcessing}
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all ${
                !file || processingStage !== 'idle'
                  ? 'bg-indigo-600/50 text-indigo-300 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950'
              }`}
            >
              {processingStage !== 'idle' ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Start Processing</span>
                </>
              )}
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
