import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '../utils';
import ChatInterface from '../components/chat/ChatInterface';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, MessageSquare, Search, Trash2, Pencil, Check, X } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [user, setUser] = useState(null);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      if (!currentUser) {
        setIsAnonymous(true);
        return;
      }
      setUser(currentUser);
      // Check if this is first time - if user has no conversations
      const convs = await base44.agents.listConversations({
        agent_name: 'taxsense'
      });
      if (!convs || convs.length === 0) {
        const hasSeenOnboarding = localStorage.getItem(`onboarded_${currentUser.id}`);
        if (!hasSeenOnboarding) {
          setIsFirstTime(true);
          return;
        }
      }
      loadConversations();
    } catch (error) {
      setIsAnonymous(true);
    }
  };

  const loadConversations = async () => {
    try {
      const convs = await base44.agents.listConversations({
        agent_name: 'taxsense'
      });
      setConversations(convs || []);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const [chatKey, setChatKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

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
    if (user) {
      localStorage.setItem(`onboarded_${user.id}`, 'true');
    }
    setIsFirstTime(false);
    loadConversations();
  };

  if (isAnonymous) {
    return (
      <div className="h-[calc(100vh-8rem)]">
        <div className="grid grid-cols-12 gap-6 h-full">
          <div className="col-span-12 lg:col-span-3 space-y-4">
            <Card className="p-4">
              <Button
                onClick={() => base44.auth.redirectToLogin(window.location.pathname)}
                className="w-full bg-emerald-600 hover:bg-emerald-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Sign Up to Save
              </Button>
            </Card>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <Card className="h-full flex flex-col">
              <ChatInterface isAnonymous={true} />
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (isFirstTime) {
    return (
      <div className="h-[calc(100vh-8rem)] flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Welcome to TaxSense</h2>
          <p className="text-slate-600 mb-6">
            Let's get you started with your first tax consultation
          </p>
          <div className="space-y-3">
            <Button
              onClick={handleSkipOnboarding}
              className="w-full bg-emerald-600 hover:bg-emerald-700 h-10"
            >
              <Plus className="w-4 h-4 mr-2" />
              Start First Conversation
            </Button>
            <Button
              onClick={() => navigate(createPageUrl('Onboarding'))}
              variant="outline"
              className="w-full h-10"
            >
              Learn More
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)]">
      <div className="grid grid-cols-12 gap-6 h-full">
        <div className="col-span-12 lg:col-span-3 space-y-4">
          <Card className="p-4">
            <Button
              onClick={handleNewConversation}
              className="w-full bg-emerald-600 hover:bg-emerald-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Conversation
            </Button>
          </Card>

          <Card className="p-4 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 16rem)' }}>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Recent Conversations</h3>
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-8 h-8 text-xs"
              />
            </div>
            <div className="space-y-2">
              {conversations
                .filter(conv => {
                  if (!searchQuery.trim()) return true;
                  const q = searchQuery.toLowerCase();
                  const name = (conv.metadata?.name || '').toLowerCase();
                  const desc = (conv.metadata?.description || '').toLowerCase();
                  return name.includes(q) || desc.includes(q);
                })
                .map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConversationId(conv.id)}
                  className={`group w-full text-left p-3 rounded-lg transition-colors cursor-pointer ${
                    selectedConversationId === conv.id
                      ? 'bg-emerald-50 border border-emerald-200'
                      : 'bg-white border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <MessageSquare className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      {renamingId === conv.id ? (
                        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          <input
                            autoFocus
                            value={renameValue}
                            onChange={e => setRenameValue(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') confirmRename(e, conv.id); if (e.key === 'Escape') cancelRename(e); }}
                            className="flex-1 text-xs border border-slate-300 rounded px-1.5 py-0.5 outline-none focus:border-emerald-400"
                          />
                          <button onClick={e => confirmRename(e, conv.id)} className="text-emerald-600 hover:text-emerald-700"><Check className="w-3.5 h-3.5" /></button>
                          <button onClick={cancelRename} className="text-slate-400 hover:text-slate-600"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      ) : (
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {conv.metadata?.name || 'Tax Consultation'}
                        </p>
                      )}
                      <p className="text-xs text-slate-400 mt-0.5">
                        {new Date(conv.created_date).toLocaleDateString()}
                      </p>
                    </div>
                    {renamingId !== conv.id && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button onClick={e => startRename(e, conv)} className="p-1 text-slate-400 hover:text-slate-600 rounded"><Pencil className="w-3 h-3" /></button>
                        <button onClick={e => handleDelete(e, conv.id)} className="p-1 text-slate-400 hover:text-red-500 rounded"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {conversations.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-4">
                  No conversations yet
                </p>
              )}
              {conversations.length > 0 && searchQuery && conversations.filter(conv => {
                const q = searchQuery.toLowerCase();
                return (conv.metadata?.name || '').toLowerCase().includes(q) || (conv.metadata?.description || '').toLowerCase().includes(q);
              }).length === 0 && (
                <p className="text-sm text-slate-500 text-center py-4">No results found</p>
              )}
            </div>
          </Card>
        </div>

        <div className="col-span-12 lg:col-span-9">
          <Card className="h-full flex flex-col">
            <ChatInterface
              key={chatKey}
              conversationId={selectedConversationId}
              onConversationCreate={handleConversationCreate}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}