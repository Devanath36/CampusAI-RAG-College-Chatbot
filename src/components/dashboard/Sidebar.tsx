import React, { useState } from 'react';
import { 
  Plus, 
  MessageSquare, 
  Database, 
  History, 
  Bookmark, 
  Settings, 
  Trash2, 
  Edit3,
  MoreVertical,
  ChevronRight, 
  ShieldCheck, 
  LogOut,
  ShieldAlert,
  Bot
} from 'lucide-react';
import { ConversationThread, AuthUser } from '../../types';
import { useSystemStatus } from '../../context/SystemStatusContext';

interface SidebarProps {
  user?: AuthUser;
  activeTab: 'chat' | 'knowledge' | 'history' | 'saved' | 'settings';
  onTabChange: (tab: 'chat' | 'knowledge' | 'history' | 'saved' | 'settings') => void;
  conversations: ConversationThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onNewConversation: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
  onAttemptAdmin?: () => void;
  onRenameThread?: (threadId: string, currentTitle: string) => void;
  onDeleteThread?: (threadId: string, title?: string) => void;
  savedCount?: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeTab,
  onTabChange,
  conversations,
  activeThreadId,
  onSelectThread,
  onNewConversation,
  onOpenSettings,
  onLogout,
  onAttemptAdmin,
  onRenameThread,
  onDeleteThread,
  savedCount = 0,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const [openMenuThreadId, setOpenMenuThreadId] = useState<string | null>(null);
  const { ragState, badgeText } = useSystemStatus();

  const toggleMenu = (e: React.MouseEvent, threadId: string) => {
    e.stopPropagation();
    setOpenMenuThreadId(openMenuThreadId === threadId ? null : threadId);
  };

  const getStatusDotColor = () => {
    switch (ragState) {
      case 'online':
        return 'bg-emerald-400 animate-pulse';
      case 'processing':
        return 'bg-indigo-400 animate-pulse';
      case 'no_documents':
        return 'bg-amber-400';
      case 'unavailable':
      case 'error':
      default:
        return 'bg-rose-400';
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside 
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 md:w-[270px] bg-[#0A0F1E] border-r border-slate-800/90 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top App Header */}
        <div className="p-4 border-b border-slate-800/90 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 p-0.5 flex items-center justify-center shadow-md shadow-cyan-500/20">
              <div className="w-full h-full bg-[#0A0F1E] rounded-[10px] flex items-center justify-center text-cyan-400">
                <Bot className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-white tracking-tight">CampusAI</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-semibold">
                  v2.6
                </span>
              </div>
              <p className="text-[10px] text-slate-400">Student Knowledge Hub</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5" title={badgeText}>
            <span className={`w-2 h-2 rounded-full ${getStatusDotColor()}`} />
            <span className="text-[10px] font-mono text-slate-400 hidden xl:inline">
              {ragState === 'online' ? 'Online' : ragState === 'processing' ? 'Syncing' : ragState === 'no_documents' ? 'Empty' : 'Offline'}
            </span>
          </div>
        </div>

        {/* New Question Action Button */}
        <div className="p-3">
          <button
            type="button"
            id="sidebar-new-chat-btn"
            onClick={() => {
              onNewConversation();
              if (onCloseMobile) onCloseMobile();
            }}
            className="w-full py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-950/40 transition-all flex items-center justify-center gap-2 group active:scale-[0.99]"
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Primary Navigation Tabs */}
        <div className="px-3 py-1 space-y-1">
          <button
            type="button"
            id="sidebar-tab-chat"
            onClick={() => {
              onTabChange('chat');
              if (onCloseMobile) onCloseMobile();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'chat'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4" />
              <span>Chat</span>
            </div>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
              RAG
            </span>
          </button>

          <button
            type="button"
            id="sidebar-tab-history"
            onClick={() => {
              onTabChange('history');
              if (onCloseMobile) onCloseMobile();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'history'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <History className="w-4 h-4" />
              <span>History</span>
            </div>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
              {conversations.length}
            </span>
          </button>

          <button
            type="button"
            id="sidebar-tab-knowledge"
            onClick={() => {
              onTabChange('knowledge');
              if (onCloseMobile) onCloseMobile();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'knowledge'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Database className="w-4 h-4" />
              <span>Knowledge Base</span>
            </div>
          </button>

          <button
            type="button"
            id="sidebar-tab-saved"
            onClick={() => {
              onTabChange('saved');
              if (onCloseMobile) onCloseMobile();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'saved'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Bookmark className="w-4 h-4" />
              <span>Saved Answers</span>
            </div>
            {savedCount > 0 && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                {savedCount}
              </span>
            )}
          </button>

          {/* Settings Tab / Page Button */}
          <button
            type="button"
            id="sidebar-tab-settings"
            onClick={() => {
              onTabChange('settings');
              if (onCloseMobile) onCloseMobile();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'settings'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </div>
          </button>

          {/* Protected Admin Link (Shows 403 when clicked by student) */}
          <button
            type="button"
            id="sidebar-tab-admin-attempt"
            onClick={() => {
              if (onAttemptAdmin) onAttemptAdmin();
              if (onCloseMobile) onCloseMobile();
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 border border-transparent transition-all"
          >
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Admin Console</span>
            </div>
            <span className="text-[9px] px-1 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-500">
              Restricted
            </span>
          </button>
        </div>

        {/* Section Divider with Label */}
        <div className="px-4 pt-4 pb-2 flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          <span>Recent Conversations</span>
          <span className="text-[10px] font-mono text-slate-600">{conversations.length} total</span>
        </div>

        {/* Conversations List Scrollable */}
        <div className="flex-1 overflow-y-auto px-3 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800">
          {conversations.length === 0 ? (
            <div className="p-4 text-center text-slate-500 text-xs space-y-1">
              <p className="font-semibold text-slate-400">No conversations yet</p>
              <p className="text-[10px] text-slate-600">Start a chat to ask questions</p>
            </div>
          ) : (
            conversations.map((thread) => {
              const isActive = activeThreadId === thread.id && activeTab === 'chat';
              const isMenuOpen = openMenuThreadId === thread.id;

              return (
                <div
                  key={thread.id}
                  onClick={() => {
                    onSelectThread(thread.id);
                    onTabChange('chat');
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className={`group relative p-2.5 rounded-xl cursor-pointer transition-all flex flex-col gap-0.5 ${
                    isActive
                      ? 'bg-slate-800/80 border border-cyan-500/40 text-white shadow-sm'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-medium truncate pr-2 ${isActive ? 'text-cyan-300 font-semibold' : ''}`}>
                      {thread.title}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">
                      {thread.date}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <p className="truncate pr-4 font-normal max-w-[170px]">
                      {thread.lastQuestion}
                    </p>
                    {thread.messageCount > 0 && (
                      <span className="text-[9px] font-mono text-slate-600 shrink-0">
                        {thread.messageCount} msg{thread.messageCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  {/* ⋯ More Menu Trigger */}
                  <div className="absolute right-1.5 top-2">
                    <button
                      type="button"
                      onClick={(e) => toggleMenu(e, thread.id)}
                      className={`p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-700/80 transition-colors ${
                        isMenuOpen ? 'opacity-100 bg-slate-700/80 text-white' : 'opacity-0 group-hover:opacity-100'
                      }`}
                      title="More conversation options"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>

                    {/* Popover Dropdown Menu */}
                    {isMenuOpen && (
                      <div
                        className="absolute right-0 top-6 z-50 w-32 bg-[#0F172A] border border-slate-700 rounded-xl shadow-xl py-1 text-xs text-slate-300 animate-fadeIn"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuThreadId(null);
                            if (onRenameThread) onRenameThread(thread.id, thread.title);
                          }}
                          className="w-full px-3 py-1.5 text-left hover:bg-cyan-500/20 hover:text-cyan-300 flex items-center gap-2"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Rename</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuThreadId(null);
                            if (onDeleteThread) onDeleteThread(thread.id, thread.title);
                          }}
                          className="w-full px-3 py-1.5 text-left hover:bg-rose-500/20 text-rose-400 flex items-center gap-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Section: User Info & Settings & Logout */}
        <div className="p-3 border-t border-slate-800/90 space-y-2 bg-[#080C18]">
          {/* User Profile Box */}
          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div 
              onClick={() => {
                onTabChange('settings');
                if (onCloseMobile) onCloseMobile();
              }}
              className="flex items-center gap-2.5 min-w-0 pr-2 cursor-pointer hover:opacity-80 transition-opacity"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                {user?.name ? user.name[0].toUpperCase() : 'S'}
              </div>
              <div className="text-left min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-white truncate max-w-[110px]">
                    {user?.name || 'Student'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 truncate max-w-[120px]">
                  {user?.department || 'College Student'}
                </p>
              </div>
            </div>

            <button
              type="button"
              id="sidebar-logout-btn"
              onClick={onLogout}
              className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors shrink-0"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

