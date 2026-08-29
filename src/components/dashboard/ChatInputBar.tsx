import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Send, 
  Mic, 
  MicOff, 
  Paperclip, 
  Sparkles, 
  ShieldCheck, 
  X,
  FileText,
  Upload,
  ArrowUp,
  AlertCircle,
  FileCheck2
} from 'lucide-react';

interface ChatInputBarProps {
  onSendMessage: (text: string, attachedFile?: File | null) => void;
  isLoading: boolean;
  onVoiceInput?: () => void;
  suggestedPrompts?: string[];
  onSelectPrompt?: (prompt: string) => void;
}

export const ChatInputBar: React.FC<ChatInputBarProps> = ({
  onSendMessage,
  isLoading,
  suggestedPrompts = [
    'B.Tech CSE eligibility',
    'Hostel fee details',
    'Credit requirement for graduation',
    'Attendance condonation rules'
  ],
  onSelectPrompt
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef(0);

  // Format file size in KB or MB
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Shared single validation and selection handler
  const handleSelectedFile = useCallback((file: File | undefined | null) => {
    setValidationError(null);

    if (!file) {
      return;
    }

    const fileName = file.name.toLowerCase();
    const isPdf = fileName.endsWith('.pdf') || file.type === 'application/pdf';

    // Validate supported file types (PDF at minimum, and plain text if applicable)
    if (!isPdf) {
      setValidationError('Invalid file type. Please upload a PDF document (.pdf).');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    // Validate empty file
    if (file.size === 0) {
      setValidationError('The selected file is empty (0 bytes). Please choose a valid PDF.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    // Validate file size limit (25 MB max)
    const MAX_SIZE = 25 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setValidationError('File is too large. Maximum supported size is 25 MB.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setSelectedFile(file);
    setValidationError(null);
  }, []);

  // Remove attached file handler
  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
    setValidationError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  // Trigger file browser from paperclip button
  const handlePaperclipClick = () => {
    if (fileInputRef.current) {
      // Clear value so user can re-select the exact same file if desired
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  // Handle native file input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleSelectedFile(files[0]);
    }
  };

  // Drag and drop event handlers
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current += 1;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) {
      setIsDragging(true);
    }
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current -= 1;
    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0;
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = 0;
    setIsDragging(false);

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      handleSelectedFile(droppedFiles[0]);
    }
  };

  // Global drag prevention to avoid browser opening dropped files outside dropzone
  useEffect(() => {
    const preventGlobalDrop = (e: DragEvent) => {
      e.preventDefault();
    };
    window.addEventListener('dragover', preventGlobalDrop);
    window.addEventListener('drop', preventGlobalDrop);
    return () => {
      window.removeEventListener('dragover', preventGlobalDrop);
      window.removeEventListener('drop', preventGlobalDrop);
    };
  }, []);

  // Voice recording timer simulation
  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 4) {
            setIsRecording(false);
            setInputText('What are the official eligibility requirements for B.Tech CSE?');
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      setRecordingTime(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const hasText = Boolean(inputText.trim());
    const hasFile = Boolean(selectedFile);

    if ((!hasText && !hasFile) || isLoading) return;

    const messageToSend = hasText
      ? inputText.trim()
      : selectedFile
      ? `Please review and summarize the attached document: ${selectedFile.name}`
      : '';

    onSendMessage(messageToSend, selectedFile);

    setInputText('');
    setSelectedFile(null);
    setValidationError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  const toggleVoice = () => {
    if (isRecording) {
      setIsRecording(false);
    } else {
      setIsRecording(true);
      setRecordingTime(0);
    }
  };

  const canSubmit = (inputText.trim().length > 0 || selectedFile !== null) && !isLoading;

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 pb-4 pt-2">
      
      {/* Hidden native file input element */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept=".pdf,application/pdf"
        className="hidden"
        aria-hidden="true"
      />

      {/* Quick Topic Chips */}
      {suggestedPrompts && suggestedPrompts.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-1 custom-scrollbar text-[11px]">
          <span className="text-slate-400 font-mono flex items-center gap-1 shrink-0 pl-1">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>Try:</span>
          </span>
          {suggestedPrompts.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectPrompt ? onSelectPrompt(prompt) : setInputText(prompt)}
              className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-500/30 text-slate-300 hover:text-cyan-200 transition-all shrink-0 font-medium"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Entire Chat Input Area with Drag and Drop Support */}
      <div 
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-2xl sm:rounded-3xl bg-[#0D1529]/95 border transition-all duration-200 shadow-2xl backdrop-blur-xl overflow-hidden ${
          isDragging
            ? 'border-cyan-400 ring-2 ring-cyan-500/50 bg-cyan-950/80 shadow-cyan-500/20'
            : 'border-white/15 focus-within:border-cyan-500/50 focus-within:ring-1 focus-within:ring-cyan-500/30'
        }`}
      >
        
        {/* Full-Area Visual Drag-Over Overlay */}
        {isDragging && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#070D1E]/95 border-2 border-dashed border-cyan-400 text-cyan-300 backdrop-blur-sm pointer-events-none animate-in fade-in duration-150">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center mb-2 animate-bounce">
              <Upload className="w-6 h-6 text-cyan-400" />
            </div>
            <p className="text-base font-bold text-white tracking-wide">Drop document here</p>
            <p className="text-xs text-cyan-300/80 mt-0.5">Attach PDF to index and query in CampusAI</p>
          </div>
        )}

        {/* Validation Error Banner */}
        {validationError && (
          <div className="px-4 py-2 bg-rose-950/70 border-b border-rose-500/30 flex items-center justify-between text-xs text-rose-300 animate-in slide-in-from-top-1">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{validationError}</span>
            </div>
            <button
              type="button"
              onClick={() => setValidationError(null)}
              className="p-1 text-rose-400 hover:text-white transition-colors"
              title="Dismiss error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Selected File Attachment Preview */}
        {selectedFile && (
          <div className="px-4 py-2.5 bg-gradient-to-r from-cyan-950/80 to-blue-950/60 border-b border-cyan-500/30 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="truncate">
                <span className="text-[11px] font-medium text-slate-300 block">
                  📄 Attached document
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-semibold text-white truncate max-w-[240px] sm:max-w-md">
                    {selectedFile.name}
                  </span>
                  <span className="text-[11px] font-mono text-cyan-300/80 shrink-0">
                    ({formatFileSize(selectedFile.size)})
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRemoveFile}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-transparent hover:border-rose-500/30 transition-all shrink-0"
              title="Remove attachment"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Voice recording overlay */}
        {isRecording && (
          <div className="px-4 py-3 bg-cyan-950/60 border-b border-cyan-500/30 flex items-center justify-between text-xs font-mono text-cyan-300 animate-pulse">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
              <span>Listening to student voice query... ({recordingTime}s)</span>
            </div>
            <button
              type="button"
              onClick={toggleVoice}
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/40 text-[11px]"
            >
              Stop Recording
            </button>
          </div>
        )}

        {/* Text Input Row */}
        <div className="flex items-end gap-2 p-3 sm:p-4">
          
          {/* Left Action Buttons */}
          <div className="flex items-center gap-1 pb-1">
            <button
              type="button"
              onClick={handlePaperclipClick}
              className={`p-2 rounded-xl transition-all ${
                selectedFile
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              title="Attach PDF document (Click or Drag & Drop)"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleVoice}
              className={`p-2 rounded-xl transition-colors ${
                isRecording
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              title={isRecording ? 'Stop Voice Recording' : 'Voice Query Input'}
            >
              {isRecording ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder={
              selectedFile
                ? `Ask a question about ${selectedFile.name} (or hit Send to index)...`
                : 'Ask anything about your college (admissions, exams, hostel, fees, credits)...'
            }
            className="flex-1 bg-transparent text-white placeholder-slate-500 text-sm sm:text-base resize-none focus:outline-none max-h-32 py-1.5 px-1 leading-relaxed custom-scrollbar"
          />

          {/* Send Button */}
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={!canSubmit}
            className={`p-3 rounded-xl sm:rounded-2xl transition-all shrink-0 flex items-center justify-center ${
              canSubmit
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25 scale-100 hover:scale-105 active:scale-95'
                : 'bg-white/10 text-slate-500 cursor-not-allowed'
            }`}
            title={selectedFile ? 'Upload document & query CampusAI' : 'Send query'}
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <ArrowUp className="w-4 h-4 font-bold" />
            )}
          </button>
        </div>
      </div>

      {/* Disclaimers & Grounding Note */}
      <div className="mt-2.5 text-center space-y-0.5">
        <p className="text-[11px] text-slate-400 font-medium">
          CampusAI answers using official documents indexed in the college knowledge base.
        </p>
        <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
          <ShieldCheck className="w-3 h-3 text-cyan-400" />
          <span>Supports PDF documents • Drag & Drop or click paperclip to attach</span>
        </p>
      </div>

    </div>
  );
};
