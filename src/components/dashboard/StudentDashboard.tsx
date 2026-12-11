import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './Sidebar';
import { ChatHeader } from './ChatHeader';
import { WelcomeView } from './WelcomeView';
import { ChatMessageItem } from './ChatMessageItem';
import { RagRetrievalVisualizer } from './RagRetrievalVisualizer';
import { ChatInputBar } from './ChatInputBar';
import { RightContextPanel } from './RightContextPanel';
import { DocumentSourceViewer } from './DocumentSourceViewer';
import { ConversationHistoryView } from './ConversationHistoryView';
import { SavedAnswersView } from './SavedAnswersView';
import { KnowledgeBaseCatalogView } from './KnowledgeBaseCatalogView';
import { StudentSettingsView } from './StudentSettingsView';
import { SettingsModal } from './SettingsModal';
import { DeleteConversationModal } from './DeleteConversationModal';
import { RenameConversationModal } from './RenameConversationModal';

import { 
  ChatMessage, 
  ConversationThread, 
  SavedAnswer, 
  SourceReference,
  CampusDocument,
  AuthUser 
} from '../../types';
import { ShieldAlert, X } from 'lucide-react';

interface StudentDashboardProps {
  user: AuthUser;
  onLogout: () => void;
  initialQuery?: string;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  user,
  onLogout,
  initialQuery,
}) => {
  // Navigation tab state
  const [activeTab, setActiveTab] = useState<'chat' | 'knowledge' | 'history' | 'saved' | 'settings'>('chat');
  
  // Real documents from backend
  const [documents, setDocuments] = useState<CampusDocument[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);

  // Conversation threads state
  const [conversations, setConversations] = useState<ConversationThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  
  // Responsive sidebar & context panel states
  const [isSidebarMobileOpen, setIsSidebarMobileOpen] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);
  
  // RAG In-Flight loading & visualizer states
  const [isRetrieving, setIsRetrieving] = useState(false);
  const [currentRetrievalQuery, setCurrentRetrievalQuery] = useState('');
  const [typingMessageId, setTypingMessageId] = useState<string | null>(null);
  
  // Source viewer & Settings modal states
  const [selectedSource, setSelectedSource] = useState<SourceReference | null>(null);
  const [isSourceViewerOpen, setIsSourceViewerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // 403 Forbidden Modal for Student trying Admin access
  const [show403Modal, setShow403Modal] = useState(false);

  // Delete and Rename Modals State
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    threadId: string | null;
    title: string;
    isDeleting: boolean;
  }>({
    isOpen: false,
    threadId: null,
    title: '',
    isDeleting: false,
  });

  const [renameModalState, setRenameModalState] = useState<{
    isOpen: boolean;
    threadId: string | null;
    title: string;
    isSaving: boolean;
  }>({
    isOpen: false,
    threadId: null,
    title: '',
    isSaving: false,
  });

  // Saved answers state
  const [savedAnswers, setSavedAnswers] = useState<SavedAnswer[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load real documents, conversations, and saved answers on mount
  useEffect(() => {
    fetchDocuments();
    fetchConversations();
    fetchSavedAnswers();
  }, [user.id]);

  const getAuthHeaders = () => {
    const token =
      localStorage.getItem('campusai_auth_token') ||
      sessionStorage.getItem('campusai_auth_token') ||
      localStorage.getItem('auth_token') ||
      'valid-student-session';
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  };

  const fetchDocuments = async () => {
    setLoadingDocs(true);
    try {
      const res = await fetch('/api/documents', {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success && data.documents) {
        setDocuments(data.documents);
      } else {
        setDocuments([]);
      }
    } catch (err) {
      console.error('Failed to load documents:', err);
      setDocuments([]);
    } finally {
      setLoadingDocs(false);
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations', {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success && data.conversations) {
        setConversations(data.conversations);
        if (data.conversations.length > 0 && !activeThreadId) {
          setActiveThreadId(data.conversations[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  };

  const fetchSavedAnswers = async () => {
    try {
      const res = await fetch('/api/saved-answers', {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success && data.savedAnswers) {
        setSavedAnswers(data.savedAnswers);
      }
    } catch (err) {
      console.error('Failed to load saved answers:', err);
    }
  };

  // Auto-scroll to bottom of active conversation
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeThread = conversations.find((t) => t.id === activeThreadId);

  // Handle initialQuery if passed from Landing Page
  useEffect(() => {
    if (initialQuery) {
      handleSendMessage(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    scrollToBottom();
  }, [activeThread?.messages, isRetrieving]);

  // Start new blank conversation
  const handleNewConversation = () => {
    setTypingMessageId(null);
    const newThreadId = `thread-${Date.now()}`;
    const newThread: ConversationThread = {
      id: newThreadId,
      title: 'New Chat',
      category: 'General',
      lastQuestion: 'Ready for question...',
      date: 'Today',
      messageCount: 0,
      messages: [],
    };

    setConversations((prev) => [newThread, ...prev]);
    setActiveThreadId(newThreadId);
    setActiveTab('chat');
  };

  // Select conversation thread
  const handleSelectThread = (threadId: string) => {
    setTypingMessageId(null);
    setActiveThreadId(threadId);
    setActiveTab('chat');
  };

  // Prompt Rename Modal
  const handlePromptRename = (threadId: string, currentTitle: string) => {
    setRenameModalState({
      isOpen: true,
      threadId,
      title: currentTitle,
      isSaving: false,
    });
  };

  // Submit Rename
  const handleConfirmRename = async (newTitle: string) => {
    const threadId = renameModalState.threadId;
    if (!threadId) return;

    setRenameModalState((prev) => ({ ...prev, isSaving: true }));

    // Optimistic UI update
    setConversations((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, title: newTitle } : t))
    );

    try {
      await fetch(`/api/conversations/${threadId}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: newTitle }),
      });
    } catch (err) {
      console.error('Failed to update title on server:', err);
    } finally {
      setRenameModalState({
        isOpen: false,
        threadId: null,
        title: '',
        isSaving: false,
      });
    }
  };

  // Prompt Delete Modal
  const handlePromptDelete = (threadId: string, title?: string) => {
    const thread = conversations.find((t) => t.id === threadId);
    setDeleteModalState({
      isOpen: true,
      threadId,
      title: title || thread?.title || 'this conversation',
      isDeleting: false,
    });
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    const threadId = deleteModalState.threadId;
    if (!threadId) return;

    setDeleteModalState((prev) => ({ ...prev, isDeleting: true }));

    try {
      await fetch(`/api/conversations/${threadId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
    } catch (err) {
      console.error('Failed to delete on server:', err);
    }

    setConversations((prev) => prev.filter((t) => t.id !== threadId));
    if (activeThreadId === threadId) {
      const remaining = conversations.filter((t) => t.id !== threadId);
      setActiveThreadId(remaining.length > 0 ? remaining[0].id : null);
    }

    setDeleteModalState({
      isOpen: false,
      threadId: null,
      title: '',
      isDeleting: false,
    });
  };

  // Send message and trigger RAG pipeline with backend
  const handleSendMessage = async (text: string, attachedFile?: File | null) => {
    if (!text.trim() && !attachedFile) return;

    const rawQuery = text.trim() || (attachedFile ? `Please index and summarize the attached document: ${attachedFile.name}` : '');

    let targetThreadId = activeThreadId;
    let targetThread = activeThread;

    if (!targetThreadId || !targetThread) {
      targetThreadId = `thread-${Date.now()}`;
      targetThread = {
        id: targetThreadId,
        title: rawQuery.length > 30 ? rawQuery.substring(0, 30) + '...' : rawQuery,
        category: 'Campus',
        lastQuestion: rawQuery,
        date: 'Today',
        messageCount: 0,
        messages: [],
      };
      setConversations((prev) => [targetThread!, ...prev]);
      setActiveThreadId(targetThreadId);
    }

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: attachedFile
        ? `📄 Attached document: ${attachedFile.name}\n${rawQuery}`
        : rawQuery,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachedFileName: attachedFile?.name,
    };

    const updatedMessagesWithUser = [...targetThread.messages, userMessage];

    setConversations((prev) =>
      prev.map((t) =>
        t.id === targetThreadId
          ? {
              ...t,
              title: t.messages.length === 0 ? (rawQuery.length > 30 ? rawQuery.slice(0, 30) + '...' : rawQuery) : t.title,
              lastQuestion: rawQuery,
              messageCount: updatedMessagesWithUser.length,
              messages: updatedMessagesWithUser,
            }
          : t
      )
    );

    setIsRetrieving(true);
    setCurrentRetrievalQuery(rawQuery);

    try {
      const token =
        localStorage.getItem('campusai_auth_token') ||
        sessionStorage.getItem('campusai_auth_token') ||
        localStorage.getItem('auth_token') ||
        'valid-student-session';

      // Query CampusAI RAG backend directly (chat attachment is processed as temporary conversation context)
      let response: Response;

      if (attachedFile) {
        const formData = new FormData();
        formData.append('file', attachedFile);
        formData.append('query', rawQuery);
        formData.append('message', rawQuery);
        formData.append('userRole', user.role);
        formData.append('conversationId', targetThreadId);
        formData.append('threadId', targetThreadId);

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
          headers: getAuthHeaders(),
          body: JSON.stringify({
            query: rawQuery,
            message: rawQuery,
            userRole: user.role,
            conversationId: targetThreadId,
            threadId: targetThreadId,
          }),
        });
      }

      const data = await response.json().catch(() => null);

      if (!response.ok || !data) {
        const errorMsg = data?.error?.message || data?.message || `Chat request failed with HTTP ${response.status}`;
        throw new Error(errorMsg);
      }

      const aiResponse = data.response || data.data?.message || data.message;
      if (!aiResponse) {
        throw new Error(data.error?.message || 'Invalid answer payload from CampusAI server.');
      }

      const aiMessage: ChatMessage = {
        id: aiResponse.id || `msg-ai-${Date.now()}`,
        sender: 'ai',
        text: aiResponse.text || aiResponse.answer || data.data?.answer || '',
        timestamp: aiResponse.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        confidence: aiResponse.confidence ?? (aiResponse.isUnknownQuestion ? 0 : 92),
        ragStatus: aiResponse.ragStatus || 'retrieved',
        verificationStatus: aiResponse.verificationStatus || 'verified',
        officialSummary: aiResponse.officialSummary || (aiResponse.text ? aiResponse.text.slice(0, 160) + '...' : ''),
        proTips: aiResponse.proTips || [],
        warningBanner: aiResponse.warningBanner,
        sources: aiResponse.sources || data.sources || [],
        ragDetails: aiResponse.ragDetails || data.data?.retrieval,
      };

      const finalMessages = [...updatedMessagesWithUser, aiMessage];

      setTypingMessageId(aiMessage.id);
      setConversations((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? {
                ...t,
                messageCount: finalMessages.length,
                messages: finalMessages,
              }
            : t
        )
      );

      // Save updated thread to backend
      fetch('/api/conversations', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          userId: user.id,
          thread: {
            id: targetThreadId,
            title: targetThread.title,
            category: targetThread.category,
            lastQuestion: rawQuery,
            date: 'Today',
            messageCount: finalMessages.length,
            messages: finalMessages,
          },
        }),
      }).catch((e) => console.error('Save thread error:', e));

    } catch (err: any) {
      console.error('Chat error:', err);
      const isConnectionIssue = err?.name === 'TypeError' || err?.message?.includes('fetch') || err?.message?.includes('network');
      const errorText = isConnectionIssue
        ? 'Unable to reach the CampusAI backend server. Please verify your connection or try again.'
        : (err.message || 'CampusAI encountered an error processing your query. Please try again.');

      const fallbackAiMessage: ChatMessage = {
        id: `msg-ai-err-${Date.now()}`,
        sender: 'ai',
        text: errorText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        confidence: 0,
        ragStatus: 'hallucination_guard',
        verificationStatus: 'unverified',
        sources: [],
      };

      setTypingMessageId(fallbackAiMessage.id);
      setConversations((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? {
                ...t,
                messages: [...updatedMessagesWithUser, fallbackAiMessage],
              }
            : t
        )
      );
    } finally {
      setIsRetrieving(false);
    }
  };

  // Inspect specific source citation
  const handleInspectSource = (source: SourceReference) => {
    setSelectedSource(source);
    setIsSourceViewerOpen(true);
  };

  // Save / Bookmark answer
  const handleSaveAnswer = async (message: ChatMessage) => {
    const primarySource = message.sources && message.sources[0];
    const newSaved: SavedAnswer = {
      id: `saved-${Date.now()}`,
      title: activeThread?.title || 'Campus Answer',
      domain: primarySource?.category || primarySource?.documentCategory || 'General',
      answerSummary: message.officialSummary || message.text.slice(0, 180) + '...',
      sourceTitle: primarySource?.title || primarySource?.documentTitle || 'Campus Handbook',
      sourcePage: primarySource?.page ? `Page ${primarySource.page}` : 'Official Guide',
      savedDate: 'Today',
      messageId: message.id,
      threadId: activeThreadId || 'thread-current',
    };

    setSavedAnswers((prev) => [newSaved, ...prev]);

    try {
      await fetch('/api/saved-answers', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          savedAnswer: newSaved,
        }),
      });
    } catch (err) {
      console.error('Failed to save answer:', err);
    }
  };

  // Remove saved answer
  const handleRemoveSavedAnswer = async (id: string) => {
    setSavedAnswers((prev) => prev.filter((s) => s.id !== id));
    try {
      await fetch(`/api/saved-answers/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
    } catch (err) {
      console.error('Failed to remove saved answer:', err);
    }
  };

  // Record thumbs-up / thumbs-down feedback
  const handleFeedback = async (messageId: string, type: 'helpful' | 'unhelpful', reason?: string) => {
    setConversations((prev) =>
      prev.map((thread) => ({
        ...thread,
        messages: thread.messages.map((msg) =>
          msg.id === messageId ? { ...msg, feedback: type, feedbackReason: reason } : msg
        ),
      }))
    );

    const currentMsg = activeThread?.messages.find((m) => m.id === messageId);
    const msgIndex = activeThread?.messages.findIndex((m) => m.id === messageId);
    const query = (msgIndex && msgIndex > 0)
      ? activeThread?.messages[msgIndex - 1]?.text
      : activeThread?.lastQuestion || '';

    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          messageId,
          threadId: activeThreadId,
          query,
          answerSnippet: currentMsg?.text?.slice(0, 180) || '',
          type,
          reason,
          userRole: user.role,
        }),
      });
    } catch (err) {
      console.error('Failed to log feedback:', err);
    }
  };

  // Regenerate response
  const handleRegenerate = (messageId: string) => {
    const msgIndex = activeThread?.messages.findIndex((m) => m.id === messageId);
    if (msgIndex !== undefined && msgIndex > 0) {
      const userPrompt = activeThread?.messages[msgIndex - 1]?.text;
      if (userPrompt) {
        handleSendMessage(userPrompt);
      }
    }
  };

  // 403 Attempt handler for student clicking restricted area
  const handleAttemptAdmin = () => {
    setShow403Modal(true);
  };

  return (
    <div className="flex h-screen bg-[#070B14] text-[#F8FAFC] overflow-hidden font-sans select-none">
      
      {/* 403 Forbidden Access Denied Modal */}
      {show403Modal && (
        <div 
          id="access-denied-modal"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <div className="w-full max-w-md bg-slate-900 border border-rose-500/40 rounded-3xl p-6 shadow-2xl space-y-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 mx-auto flex items-center justify-center">
              <ShieldAlert className="w-7 h-7" />
            </div>
            
            <div>
              <div className="text-xs font-mono text-rose-400 uppercase tracking-wider font-semibold">
                403 • Access Forbidden
              </div>
              <h3 className="text-lg font-bold text-white mt-1">Administrator Privilege Required</h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Your account is authenticated as <strong className="text-white">Student ({user.email})</strong>. 
                Document uploading, ingestion, and user governance require Administrator privileges.
              </p>
            </div>

            <div className="pt-2">
              <button
                id="close-403-btn"
                onClick={() => setShow403Modal(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition-colors"
              >
                Return to Student Portal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Deleting Conversation */}
      <DeleteConversationModal
        isOpen={deleteModalState.isOpen}
        conversationTitle={deleteModalState.title}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModalState({ isOpen: false, threadId: null, title: '', isDeleting: false })}
        isDeleting={deleteModalState.isDeleting}
      />

      {/* Modal for Renaming Conversation */}
      <RenameConversationModal
        isOpen={renameModalState.isOpen}
        currentTitle={renameModalState.title}
        onSave={handleConfirmRename}
        onCancel={() => setRenameModalState({ isOpen: false, threadId: null, title: '', isSaving: false })}
        isSaving={renameModalState.isSaving}
      />

      {/* Left Navigation Sidebar */}
      <Sidebar
        user={user}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        conversations={conversations}
        activeThreadId={activeThreadId}
        onSelectThread={handleSelectThread}
        onNewConversation={handleNewConversation}
        onOpenSettings={() => setActiveTab('settings')}
        onLogout={onLogout}
        onAttemptAdmin={handleAttemptAdmin}
        onRenameThread={handlePromptRename}
        onDeleteThread={handlePromptDelete}
        savedCount={savedAnswers.length}
        isOpenMobile={isSidebarMobileOpen}
        onCloseMobile={() => setIsSidebarMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[270px] relative bg-[#070B14]">
        
        {/* Chat Header with mobile menu trigger */}
        <ChatHeader
          threadTitle={activeThread?.title || 'CampusAI Knowledge Assistant'}
          domainTag={activeThread?.category || 'Grounded RAG'}
          totalSourcesIndexed={documents.length}
          onToggleMobileSidebar={() => setIsSidebarMobileOpen(!isSidebarMobileOpen)}
          onToggleRightPanel={() => setIsRightPanelOpen(!isRightPanelOpen)}
          isRightPanelOpen={isRightPanelOpen}
          activeTab={activeTab}
        />

        {/* View Switcher based on activeTab */}
        <div className="flex-1 overflow-y-auto relative flex flex-col">
          
          {/* 1. KNOWLEDGE BASE CATALOG VIEW */}
          {activeTab === 'knowledge' && (
            <KnowledgeBaseCatalogView
              documents={documents}
              onInspectDoc={(doc) => {
                const dummySource: SourceReference = {
                  id: doc.id,
                  title: doc.title,
                  documentTitle: doc.title,
                  page: '1',
                  pageNumber: 1,
                  totalPages: doc.pages,
                  relevance: 98,
                  relevanceScore: 98,
                  snippet: doc.description,
                  exactQuote: doc.description,
                  highlightText: doc.description,
                  category: doc.category,
                  documentCategory: doc.category,
                  issuingAuthority: doc.issuingBody,
                  issuingBody: doc.issuingBody,
                  lastVerified: doc.lastUpdated,
                };
                handleInspectSource(dummySource);
              }}
              onAskDocQuery={(q) => {
                setActiveTab('chat');
                handleSendMessage(q);
              }}
            />
          )}

          {/* 2. CONVERSATION HISTORY VIEW */}
          {activeTab === 'history' && (
            <ConversationHistoryView
              conversations={conversations}
              onSelectThread={handleSelectThread}
              onDeleteThread={handlePromptDelete}
              onRenameThread={handlePromptRename}
              onNewConversation={handleNewConversation}
            />
          )}

          {/* 3. SAVED ANSWERS VIEW */}
          {activeTab === 'saved' && (
            <SavedAnswersView
              savedAnswers={savedAnswers}
              onOpenInChat={(tId) => {
                setActiveThreadId(tId);
                setActiveTab('chat');
              }}
              onRemoveSaved={handleRemoveSavedAnswer}
            />
          )}

          {/* 4. STUDENT SETTINGS VIEW */}
          {activeTab === 'settings' && (
            <StudentSettingsView
              user={user}
              totalDocuments={documents.length}
              totalConversations={conversations.length}
              onLogout={onLogout}
            />
          )}

          {/* 5. MAIN CHAT VIEW */}
          {activeTab === 'chat' && (
            <div className="flex-1 flex flex-col justify-between max-w-4xl w-full mx-auto p-4 sm:p-6 min-h-0">
              
              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto space-y-6 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                {(!activeThread || activeThread.messages.length === 0) ? (
                  <WelcomeView
                    onStartChat={handleNewConversation}
                    onViewKnowledgeBase={() => setActiveTab('knowledge')}
                    onSelectCategoryQuery={(q) => handleSendMessage(q)}
                    isKnowledgeBaseEmpty={documents.length === 0}
                  />
                ) : (
                  <>
                    {activeThread.messages.map((message) => (
                      <ChatMessageItem
                        key={message.id}
                        message={message}
                        animateTypewriter={message.id === typingMessageId}
                        onTypewriterComplete={() =>
                          setTypingMessageId((prev) => (prev === message.id ? null : prev))
                        }
                        onTypewriterProgress={() =>
                          messagesEndRef.current?.scrollIntoView({ behavior: 'auto' })
                        }
                        onInspectSource={handleInspectSource}
                        onSaveAnswer={handleSaveAnswer}
                        onFeedback={handleFeedback}
                        onRegenerate={handleRegenerate}
                      />
                    ))}

                    {/* In-Flight RAG Pipeline Animation */}
                    {isRetrieving && (
                      <RagRetrievalVisualizer query={currentRetrievalQuery} />
                    )}

                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Chat Input Bar fixed at bottom */}
              <div className="pt-4 mt-2">
                <ChatInputBar
                  onSendMessage={handleSendMessage}
                  isLoading={isRetrieving}
                />
              </div>

            </div>
          )}

        </div>

      </div>

      {/* Right Context & Grounding Panel */}
      {isRightPanelOpen && activeTab === 'chat' && (
        <RightContextPanel
          activeThread={activeThread}
          onInspectSource={handleInspectSource}
          onClosePanel={() => setIsRightPanelOpen(false)}
        />
      )}

      {/* Slide-over Full Document Source PDF/Excerpts Viewer */}
      <DocumentSourceViewer
        source={selectedSource}
        isOpen={isSourceViewerOpen}
        onClose={() => setIsSourceViewerOpen(false)}
        onAskFollowUp={(query) => {
          setIsSourceViewerOpen(false);
          handleSendMessage(query);
        }}
      />

      {/* Global Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

    </div>
  );
};

