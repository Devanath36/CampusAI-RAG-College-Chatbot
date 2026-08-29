import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  X, 
  Send, 
  Sparkles, 
  FileText, 
  Mic, 
  MicOff, 
  RotateCcw, 
  GraduationCap, 
  CheckCircle2, 
  ExternalLink,
  Search,
  BookOpen,
  HelpCircle,
  Clock,
  ShieldCheck,
  ChevronDown,
  Paperclip,
  Upload,
  AlertCircle,
  FileCheck2
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'student' | 'ai';
  text: string;
  timestamp: string;
  sources?: {
    title: string;
    page: string;
    clause: string;
    docCode?: string;
  }[];
  relevance?: string;
  confidence?: 'verified' | 'unknown';
}

interface InteractiveChatModalProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onInspectDocument?: (title: string, page: string) => void;
}

export const InteractiveChatModal: React.FC<InteractiveChatModalProps> = ({
  isOpen,
  initialQuery,
  onClose,
  onInspectDocument
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState('All');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef(0);

  const samplePrompts = [
    'What are the eligibility requirements for B.Tech CSE?',
    'What is the minimum attendance requirement for semester exams?',
    'How do I apply for hostel overnight leave and night pass?',
    'What documents are needed to renew the merit scholarship?',
    'What will be the exact placement package for every student next year?',
    'What are the revaluation fees and submission deadlines?'
  ];

  // Initialize conversation
  useEffect(() => {
    if (isOpen) {
      const defaultGreeting: ChatMessage = {
        id: 'msg-welcome',
        sender: 'ai',
        text: 'Hello! I am CampusAI, your verified college knowledge assistant. Ask me anything about admissions, courses, examinations, hostel guidelines, fees, scholarships, or placements. Every response is strictly grounded in official university documents.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        confidence: 'verified'
      };

      if (initialQuery) {
        setMessages([
          defaultGreeting,
          {
            id: 'msg-user-init',
            sender: 'student',
            text: initialQuery,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        processAIResponse(initialQuery);
      } else {
        setMessages([defaultGreeting]);
      }
    }
  }, [isOpen, initialQuery]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Shared file handling function
  const handleSelectedFile = useCallback((file: File | undefined | null) => {
    setValidationError(null);
    if (!file) return;

    const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';
    if (!isPdf) {
      setValidationError('Invalid file type. Please upload a PDF document (.pdf).');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size === 0) {
      setValidationError('The selected file is empty (0 bytes). Please choose a valid PDF.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const MAX_SIZE = 25 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setValidationError('File is too large. Maximum supported size is 25 MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSelectedFile(file);
    setValidationError(null);
  }, []);

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setValidationError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Drag and drop handlers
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
    if (!isDragging) setIsDragging(true);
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

  const processAIResponse = async (query: string, attachedFile?: File | null) => {
    setIsTyping(true);

    try {
      const token =
        localStorage.getItem('campusai_auth_token') ||
        sessionStorage.getItem('campusai_auth_token') ||
        'valid-student-session';

      let response: Response;

      if (attachedFile) {
        const formData = new FormData();
        formData.append('file', attachedFile);
        formData.append('query', query);
        formData.append('message', query);
        formData.append('userRole', 'student');

        response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });
      } else {
        response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            query,
            message: query,
            userRole: 'student',
          }),
        });
      }

      const data = await response.json().catch(() => null);

      if (data && (data.response || data.data?.message || data.message)) {
        const aiResp = data.response || data.data?.message || data.message;
        const answerText = aiResp.text || aiResp.answer || data.data?.answer || '';
        const rawSources = aiResp.sources || data.sources || [];
        const isUnknown = aiResp.isUnknownQuestion || aiResp.confidence === 0;

        const formattedSources = rawSources.map((s: any) => ({
          title: s.title || s.documentTitle || 'Campus Document',
          page: s.page || (s.pageNumber ? `Page ${s.pageNumber}` : 'Official Guide'),
          clause: s.regulationCode || (s.snippet ? s.snippet.slice(0, 100) + '...' : 'Verified Clause'),
          docCode: s.regulationCode,
        }));

        const newAiMsg: ChatMessage = {
          id: aiResp.id || `ai-${Date.now()}`,
          sender: 'ai',
          text: answerText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sources: formattedSources.length > 0 ? formattedSources : undefined,
          relevance: isUnknown ? 'Uncertain (Not Found in Records)' : `${aiResp.confidence || 95}% confidence`,
          confidence: isUnknown ? 'unknown' : 'verified',
        };

        setMessages((prev) => [...prev, newAiMsg]);
      } else {
        const errorText = data?.error?.message || data?.message || 'Unable to connect to CampusAI backend.';
        const newAiMsg: ChatMessage = {
          id: `ai-err-${Date.now()}`,
          sender: 'ai',
          text: errorText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          confidence: 'unknown',
        };
        setMessages((prev) => [...prev, newAiMsg]);
      }
    } catch (err) {
      console.error('Interactive chat modal error:', err);
      const newAiMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: 'Unable to reach the CampusAI backend server. Please verify your connection or try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        confidence: 'unknown',
      };
      setMessages((prev) => [...prev, newAiMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const hasText = Boolean(inputValue.trim());
    const hasFile = Boolean(selectedFile);

    if (!hasText && !hasFile) return;

    const userText = hasText 
      ? inputValue.trim() 
      : `Please analyze the attached document: ${selectedFile?.name}`;

    const newMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'student',
      text: selectedFile ? `📄 [Attached: ${selectedFile.name}]\n${userText}` : userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, newMsg]);
    const fileToUpload = selectedFile;
    setInputValue('');
    setSelectedFile(null);
    setValidationError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';

    processAIResponse(userText, fileToUpload);
  };

  const handleSelectSample = (prompt: string) => {
    const newMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'student',
      text: prompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, newMsg]);
    processAIResponse(prompt);
  };

  const toggleVoice = () => {
    if (!isListening) {
      setIsListening(true);
      setTimeout(() => {
        setIsListening(false);
        setInputValue('What is the minimum attendance requirement for semester exams?');
      }, 2000);
    } else {
      setIsListening(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleSelectedFile(e.target.files[0]);
          }
        }}
        accept=".pdf,application/pdf"
        className="hidden"
      />

      <div 
        className="relative w-full max-w-4xl h-[90vh] max-h-[780px] bg-[#0A0F1D] border border-white/15 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.15)] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        
        {/* Modal Top Header */}
        <div className="bg-[#0D1529] px-5 py-4 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-bold text-base text-white">CampusAI Live Assistant</h3>
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  RAG Core Active
                </span>
              </div>
              <p className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                University Knowledge Base Grounded
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMessages([
                  {
                    id: 'msg-welcome-reset',
                    sender: 'ai',
                    text: 'Conversation reset. How can I help you regarding college policies, examinations, or admissions?',
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    confidence: 'verified'
                  }
                ]);
              }}
              className="p-2 text-slate-400 hover:text-cyan-300 hover:bg-white/5 rounded-xl transition-colors text-xs font-mono flex items-center gap-1.5"
              title="Reset conversation"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
          {messages.map((msg) => {
            const isAi = msg.sender === 'ai';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isAi ? 'justify-start' : 'justify-end'}`}
              >
                {isAi && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shrink-0 shadow-sm">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[85%] sm:max-w-[75%] space-y-2`}>
                  <div
                    className={`p-4 rounded-2xl text-sm leading-relaxed ${
                      isAi
                        ? 'bg-[#0E172F] border border-cyan-500/20 text-slate-200 rounded-tl-sm'
                        : 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-tr-sm shadow-md'
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>
                  </div>

                  {/* Sources Footnote if AI */}
                  {isAi && msg.sources && msg.sources.length > 0 && (
                    <div className="bg-[#080D1A] border border-cyan-500/20 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400 font-semibold">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>GROUNDED SOURCES ({msg.sources.length})</span>
                        </span>
                        <span className="text-slate-400">{msg.relevance}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {msg.sources.map((src, idx) => (
                          <div
                            key={idx}
                            className="p-2 rounded-lg bg-white/5 hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-500/30 transition-all cursor-pointer flex items-center justify-between group"
                            onClick={() => onInspectDocument && onInspectDocument(src.title, src.page)}
                            title="Click to inspect original PDF chunk"
                          >
                            <div>
                              <div className="text-cyan-300 font-medium group-hover:text-cyan-200 flex items-center gap-1 text-[11px]">
                                <span>📄 {src.title}</span>
                              </div>
                              <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                                {src.clause}
                              </div>
                            </div>
                            <span className="font-mono text-[10px] text-slate-400 shrink-0 bg-black/40 px-2 py-0.5 rounded">
                              {src.page}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="text-[10px] font-mono text-slate-500 px-1">
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shrink-0">
                <Sparkles className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3.5 rounded-2xl rounded-tl-sm bg-[#0E172F] border border-white/10 text-xs font-mono text-cyan-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                <span>Searching institutional vector indexes & reranking clauses...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Prompts */}
        <div className="px-4 py-2 bg-[#0D1529] border-t border-white/10 shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-[10px] font-mono uppercase text-slate-400 shrink-0 mr-1">
              Sample Prompts:
            </span>
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSample(p)}
                className="px-2.5 py-1 rounded-lg text-xs bg-white/5 hover:bg-cyan-500/20 hover:text-cyan-300 text-slate-300 border border-white/5 whitespace-nowrap transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar with Drag and Drop Support */}
        <div 
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`p-3 sm:p-4 bg-[#0A0F1D] border-t transition-all relative shrink-0 ${
            isDragging ? 'border-cyan-400 bg-cyan-950/80 ring-2 ring-cyan-500/40' : 'border-white/10'
          }`}
        >
          {/* Drag Overlay */}
          {isDragging && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#080E20]/95 border-2 border-dashed border-cyan-400 text-cyan-300 backdrop-blur-sm pointer-events-none">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Upload className="w-5 h-5 text-cyan-400 animate-bounce" />
                <span>Drop document here to attach & query</span>
              </div>
            </div>
          )}

          {/* Validation Error */}
          {validationError && (
            <div className="mb-2 px-3 py-1.5 bg-rose-950/80 border border-rose-500/30 rounded-xl flex items-center justify-between text-xs text-rose-300">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                <span>{validationError}</span>
              </div>
              <button type="button" onClick={() => setValidationError(null)}>
                <X className="w-3.5 h-3.5 text-rose-400" />
              </button>
            </div>
          )}

          {/* Selected File Preview */}
          {selectedFile && (
            <div className="mb-2 px-3.5 py-2 bg-cyan-950/70 border border-cyan-500/30 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5 truncate">
                <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                <div className="truncate">
                  <span className="text-[10px] text-slate-300 block font-medium">📄 Attached document</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white truncate max-w-xs">{selectedFile.name}</span>
                    <span className="font-mono text-cyan-300 text-[11px]">({formatFileSize(selectedFile.size)})</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                className="p-1 text-slate-400 hover:text-rose-300 transition-colors"
                title="Remove attached file"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            
            {/* Paperclip Button */}
            <button
              type="button"
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                  fileInputRef.current.click();
                }
              }}
              className={`p-3 rounded-xl border transition-all ${
                selectedFile
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-white/5 text-slate-400 hover:text-white border-white/10 hover:bg-white/10'
              }`}
              title="Attach PDF Document"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            {/* Voice Button */}
            <button
              type="button"
              onClick={toggleVoice}
              className={`p-3 rounded-xl border transition-all ${
                isListening
                  ? 'bg-rose-500 text-white border-rose-400 animate-pulse'
                  : 'bg-white/5 text-slate-400 hover:text-white border-white/10 hover:bg-white/10'
              }`}
              title={isListening ? 'Listening...' : 'Ask by Voice'}
            >
              {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>

            {/* Text Input */}
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                selectedFile
                  ? `Ask about ${selectedFile.name} (or hit Send)...`
                  : isListening
                  ? 'Listening to voice query...'
                  : 'Ask anything about your college (e.g. attendance, hostels, fees)...'
              }
              className="flex-1 bg-[#111C35] text-white placeholder-slate-400 text-sm rounded-xl px-4 py-3 border border-white/10 focus:border-cyan-400 focus:outline-none transition-colors"
            />

            {/* Submit Button */}
            <button
              type="submit"
              disabled={(!inputValue.trim() && !selectedFile) || isTyping}
              className={`px-5 py-3 rounded-xl font-semibold text-sm shadow-md transition-all flex items-center gap-2 focus:outline-none ${
                (inputValue.trim() || selectedFile) && !isTyping
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/20'
                  : 'bg-white/10 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>Send</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
