import React, { useState } from 'react';
import { 
  History, 
  Search, 
  MessageSquare, 
  Trash2, 
  Edit3,
  Calendar,
  ChevronRight,
  MessageSquarePlus,
  Filter
} from 'lucide-react';
import { ConversationThread } from '../../types';

interface ConversationHistoryViewProps {
  conversations: ConversationThread[];
  onSelectThread: (threadId: string) => void;
  onDeleteThread: (threadId: string, title?: string) => void;
  onRenameThread?: (threadId: string, currentTitle: string) => void;
  onNewConversation: () => void;
}

export const ConversationHistoryView: React.FC<ConversationHistoryViewProps> = ({
  conversations,
  onSelectThread,
  onDeleteThread,
  onRenameThread,
  onNewConversation,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Today' | 'This Week'>('All');

  const filterOptions: Array<'All' | 'Today' | 'This Week'> = ['All', 'Today', 'This Week'];

  const filteredConversations = conversations.filter((conv) => {
    const matchesSearch =
      conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.lastQuestion.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.category.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Today') return conv.date === 'Today' || conv.date?.toLowerCase().includes('today');
    if (activeFilter === 'This Week') {
      return (
        conv.date === 'Today' ||
        conv.date === 'Yesterday' ||
        conv.date?.toLowerCase().includes('day') ||
        conv.date?.toLowerCase().includes('week')
      );
    }
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-10 space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <History className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Conversation History
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Your previous CampusAI conversations.
          </p>
        </div>

        {conversations.length > 0 && (
          <button
            type="button"
            id="history-new-chat-btn"
            onClick={onNewConversation}
            className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-cyan-950/40 transition-all flex items-center justify-center gap-2"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>Start New Chat</span>
          </button>
        )}
      </div>

      {conversations.length === 0 ? (
        /* Required Empty State */
        <div 
          id="empty-conversations-state"
          className="p-12 text-center rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4 max-w-md mx-auto"
        >
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mx-auto flex items-center justify-center">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">No conversations yet</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Start a conversation with CampusAI to get answers from your college knowledge base.
            </p>
          </div>
          <button
            id="empty-state-start-chat-btn"
            onClick={onNewConversation}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-cyan-950/50 transition-colors"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>Start New Chat</span>
          </button>
        </div>
      ) : (
        <>
          {/* Search and Filters Bar */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-xs text-slate-500 flex items-center gap-1 font-mono pr-1">
                <Filter className="w-3 h-3" />
                Filter:
              </span>
              {filterOptions.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3 py-1 rounded-xl text-xs transition-all shrink-0 ${
                    activeFilter === filter
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Conversations List */}
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2">
              <MessageSquare className="w-6 h-6 text-slate-500 mx-auto" />
              <h4 className="text-xs font-semibold text-slate-300">No conversations found</h4>
              <p className="text-[11px] text-slate-500">Try adjusting your search keywords or filter.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredConversations.map((thread) => (
                <div
                  key={thread.id}
                  onClick={() => onSelectThread(thread.id)}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 cursor-pointer transition-all hover:bg-slate-850 group flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors">
                        {thread.title}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                        {thread.category}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 font-sans line-clamp-1">
                      "{thread.lastQuestion}"
                    </p>

                    <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 pt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-cyan-400" />
                        {thread.date}
                      </span>
                      <span>•</span>
                      <span>{thread.messageCount} messages</span>
                      <span>•</span>
                      <span className="text-emerald-400">RAG Grounded</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                    {onRenameThread && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRenameThread(thread.id, thread.title);
                        }}
                        className="p-2 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition-colors"
                        title="Rename conversation"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteThread(thread.id, thread.title);
                      }}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete conversation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectThread(thread.id)}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500/10 group-hover:bg-cyan-500/20 text-cyan-300 text-xs font-bold transition-colors flex items-center gap-1"
                    >
                      <span>Open in Chat</span>
                      <ChevronRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

    </div>
  );
};

