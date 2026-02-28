import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import ChatInterface from '../components/chat/ChatInterface';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, MessageSquare, Search, Trash2, Pencil, Check, X } from 'lucide-react';

export default function Home() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      loadConversations();
    } catch (error) {
      console.error('Failed to load user:', error);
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
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversationId(conv.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedConversationId === conv.id
                      ? 'bg-emerald-50 border border-emerald-200'
                      : 'bg-white border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <MessageSquare className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {conv.metadata?.name || 'Tax Consultation'}
                      </p>
                      {conv.metadata?.description && (
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {conv.metadata.description}
                        </p>
                      )}
                      <p className="text-xs text-slate-400 mt-0.5">
                        {new Date(conv.created_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </button>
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