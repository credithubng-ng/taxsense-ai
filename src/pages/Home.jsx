import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import MessageBubble from '../components/chat/MessageBubble';
import DocumentUploader from '../components/chat/DocumentUploader';
import { Button } from '@/components/ui/button';
import { Send, Plus, MessageSquare, Loader2, Paperclip } from 'lucide-react';

export default function Home() {
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [fileUrls, setFileUrls] = useState([]);
  const [showUploader, setShowUploader] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) loadConversations();
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!activeConversation) return;
    const unsub = base44.agents.subscribeToConversation(activeConversation.id, (data) => {
      setMessages(data.messages || []);
    });
    return unsub;
  }, [activeConversation?.id]);

  const loadConversations = async () => {
    const convs = await base44.agents.listConversations({ agent_name: 'taxsense' });
    setConversations(convs || []);
    if (convs && convs.length > 0) {
      selectConversation(convs[0]);
    }
  };

  const selectConversation = async (conv) => {
    const full = await base44.agents.getConversation(conv.id);
    setActiveConversation(full);
    setMessages(full.messages || []);
  };

  const newConversation = async () => {
    const conv = await base44.agents.createConversation({
      agent_name: 'taxsense',
      metadata: { name: `Chat ${new Date().toLocaleDateString()}` }
    });
    setConversations(prev => [conv, ...prev]);
    setActiveConversation(conv);
    setMessages([]);
  };

  const sendMessage = async () => {
    if ((!input.trim() && fileUrls.length === 0) || sending) return;
    let conv = activeConversation;
    if (!conv) {
      conv = await base44.agents.createConversation({
        agent_name: 'taxsense',
        metadata: { name: `Chat ${new Date().toLocaleDateString()}` }
      });
      setConversations(prev => [conv, ...prev]);
      setActiveConversation(conv);
    }
    const userMsg = { role: 'user', content: input, file_urls: fileUrls };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setFileUrls([]);
    setShowUploader(false);
    setSending(true);
    await base44.agents.addMessage(conv, userMsg);
    setSending(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const SUGGESTIONS = [
    "How is PAYE calculated under the Nigeria Tax Act 2025?",
    "What deductions can I claim on my self-assessment?",
    "Am I required to file a self-assessment return?",
    "How does the new VAT rate affect my business?",
  ];

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 shrink-0">
        <div className="p-4 border-b border-slate-100">
          <Button
            onClick={newConversation}
            className="w-full bg-emerald-600 hover:bg-emerald-700 gap-2"
          >
            <Plus className="w-4 h-4" /> New Chat
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {conversations.map(conv => (
            <button
              key={conv.id}
              onClick={() => selectConversation(conv)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                activeConversation?.id === conv.id
                  ? 'bg-emerald-50 text-emerald-800 font-medium'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0 text-slate-400" />
              <span className="truncate">{conv.metadata?.name || 'Chat'}</span>
            </button>
          ))}
          {conversations.length === 0 && (
            <p className="text-xs text-slate-400 px-3 py-4">No conversations yet</p>
          )}
        </div>
      </aside>

      {/* Main chat area */}
      <div className="flex flex-col flex-1 min-w-0 bg-slate-50">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-6 max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-emerald-600 flex items-center justify-center">
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">TaxSense AI</h2>
                <p className="text-slate-500 mt-2">Your Nigerian tax compliance assistant. Ask me anything about NTA 2025, PAYE, VAT, or filing requirements.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(s); }}
                    className="text-left px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.filter(m => m.role === 'user' || m.role === 'assistant').map((msg, i) => (
              <MessageBubble key={i} message={msg} />
            ))
          )}
          {sending && (
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              TaxSense is thinking...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="border-t border-slate-200 bg-white px-4 py-3">
          {showUploader && (
            <div className="mb-3">
              <DocumentUploader
                onFilesChange={setFileUrls}
                uploadedFiles={fileUrls}
              />
            </div>
          )}
          <div className="flex items-end gap-2 max-w-4xl mx-auto">
            <button
              onClick={() => setShowUploader(v => !v)}
              className={`p-2 rounded-lg transition-colors shrink-0 ${showUploader ? 'bg-emerald-100 text-emerald-700' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
              title="Attach files"
            >
              <Paperclip className="w-5 h-5" />
            </button>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your tax situation..."
              rows={1}
              className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent max-h-40 overflow-y-auto"
              style={{ minHeight: '48px' }}
            />
            <Button
              onClick={sendMessage}
              disabled={sending || (!input.trim() && fileUrls.length === 0)}
              className="bg-emerald-600 hover:bg-emerald-700 shrink-0 h-12 w-12 p-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-center text-xs text-slate-400 mt-2">TaxSense provides general guidance only. Consult a certified tax professional for personalized advice.</p>
        </div>
      </div>
    </div>
  );
}