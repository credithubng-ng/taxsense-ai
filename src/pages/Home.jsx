import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '../utils';
import ChatInterface from '../components/chat/ChatInterface';
import { Button } from '@/components/ui/button';
import { Plus, MessageSquare, Search, Trash2, Pencil, Check, X, Shield } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function Home() {
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [user, setUser] = useState(null);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [chatKey, setChatKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      if (!currentUser) { setIsAnonymous(true); return; }
      setUser(currentUser);
      const convs = await base44.agents.listConversations({ agent_name: 'taxsense' });
      if (!convs || convs.length === 0) {
        const hasSeenOnboarding = localStorage.getItem(`onboarded_${currentUser.id}`);
        if (!hasSeenOnboarding) { setIsFirstTime(true); return; }
      }
      loadConversations();
    } catch {
      setIsAnonymous(true);
    }
  };

  const loadConversations = async () => {
    try {
      const convs = await base44.agents.listConversations({ agent_name: 'taxsense' });
      setConversations(convs || []);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const handleNewConversation = () => {
    setSelectedConversationId(null);
    setChatKey(prev => prev + 1);
  };

  const handleConversationCreate = (newConv) => {
    setConversations(prev => [newConv, ...prev]);
    setSelectedConversationId(newConv.id);
  };

  const handleDelete = async (e, convId) => {
    e.stopPropagation();
    await base44.agents.deleteConversation(convId);
    setConversations(prev => prev.filter(c => c.id !== convId));
    if (selectedConversationId === convId) {
      setSelectedConversationId(null);
      setChatKey(prev => prev + 1);
    }
  };

  const startRename = (e, conv) => {
    e.stopPropagation();
    setRenamingId(conv.id);
    setRenameValue(conv.metadata?.name || '');
  };

  const confirmRename = async (e, convId) => {
    e.stopPropagation();
    await base44.agents.updateConversation(convId, { metadata: { name: renameValue } });
    setConversations(prev => prev.map(c => c.id === convId ? { ...c, metadata: { ...c.metadata, name: renameValue } } : c));
    setRenamingId(null);
  };

  const cancelRename = (e) => {
    e.stopPropagation();
    setRenamingId(null);
  };

  const handleSkipOnboarding = () => {
    if (user) localStorage.setItem(`onboarded_${user.id}`, 'true');
    setIsFirstTime(false);
    loadConversations();
  };

  const filteredConversations = conversations.filter(conv => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (conv.metadata?.name || '').toLowerCase().includes(q) || (conv.metadata?.description || '').toLowerCase().includes(q);
  });

  // Anonymous layout
  if (isAnonymous) {
    return (
      <div className="flex h-[calc(100vh-4rem)]">
        {/* Minimal sidebar */}
        <div className="w-64 bg-gray-900 flex flex-col p-3 shrink-0">
          <div className="flex items-center gap-2 px-2 py-3 mb-4">
            <Shield className="w-5 h-5 text-emerald-400" />
            <span className="text-white font-semibold text-sm">TaxSense</span>
          </div>
          <Button
            onClick={() => base44.auth.redirectToLogin(window.location.pathname)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-sm"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Sign Up to Save
          </Button>
        </div>
        <div className="flex-1 bg-white">
          <ChatInterface isAnonymous={true} />
        </div>
      </div>
    );
  }

  if (isFirstTime) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-white">
        <div className="text-center max-w-md px-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-5">
            <Shield className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Welcome to TaxSense</h2>
          <p className="text-slate-500 mb-8">Your AI-powered Nigerian tax intelligence assistant.</p>
          <div className="space-y-3">
            <Button onClick={handleSkipOnboarding} className="w-full bg-emerald-600 hover:bg-emerald-700 h-11">
              <Plus className="w-4 h-4 mr-2" /> Start First Conversation
            </Button>
            <Button onClick={() => navigate(createPageUrl('Onboarding'))} variant="outline" className="w-full h-11">
              Learn More
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 flex flex-col shrink-0">
        {/* New chat button */}
        <div className="p-3 border-b border-gray-700">
          <button
            onClick={handleNewConversation}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-gray-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New conversation</span>
          </button>
        </div>

        {/* Search */}
        <div className="px-3 pt-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
            <input
              placeholder="Search..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-gray-800 text-gray-300 text-xs pl-8 pr-3 py-2 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 placeholder-gray-500"
            />
          </div>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
          {filteredConversations.length === 0 && (
            <p className="text-xs text-gray-500 text-center py-6 px-3">
              {searchQuery ? 'No results found' : 'No conversations yet'}
            </p>
          )}
          {filteredConversations.map(conv => (
            <div
              key={conv.id}
              onClick={() => setSelectedConversationId(conv.id)}
              className={`group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                selectedConversationId === conv.id
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-60" />
              <div className="flex-1 min-w-0">
                {renamingId === conv.id ? (
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    <input
                      autoFocus
                      value={renameValue}
                      onChange={e => setRenameValue(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') confirmRename(e, conv.id); if (e.key === 'Escape') cancelRename(e); }}
                      className="flex-1 text-xs bg-gray-600 text-white rounded px-1.5 py-0.5 outline-none"
                    />
                    <button onClick={e => confirmRename(e, conv.id)} className="text-emerald-400"><Check className="w-3 h-3" /></button>
                    <button onClick={cancelRename} className="text-gray-400"><X className="w-3 h-3" /></button>
                  </div>
                ) : (
                  <p className="text-xs truncate">{conv.metadata?.name || 'Tax Consultation'}</p>
                )}
              </div>
              {renamingId !== conv.id && (
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button onClick={e => startRename(e, conv)} className="p-0.5 hover:text-white"><Pencil className="w-3 h-3" /></button>
                  <button onClick={e => handleDelete(e, conv.id)} className="p-0.5 hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* User info */}
        {user && (
          <div className="p-3 border-t border-gray-700">
            <p className="text-xs text-gray-500 truncate">{user.full_name || user.email}</p>
          </div>
        )}
      </div>

      {/* Main chat area */}
      <div className="flex-1 bg-white overflow-hidden">
        <ChatInterface
          key={chatKey}
          conversationId={selectedConversationId}
          onConversationCreate={handleConversationCreate}
        />
      </div>
    </div>
  );
}