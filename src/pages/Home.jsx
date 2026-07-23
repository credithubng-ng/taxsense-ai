import React, { useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import MessageBubble from '../components/chat/MessageBubble';
import DocumentUploader from '../components/chat/DocumentUploader';
import { Button } from '@/components/ui/button';
import {
  ArrowUp, FileText, Loader2, MessageSquare, MoreHorizontal,
  Paperclip, Plus, ShieldCheck, Sparkles
} from 'lucide-react';
import { useCountry, COUNTRIES } from '@/hooks/useCountry';

const SUGGESTIONS = {
  NG: [
    'Explain how PAYE applies to my income',
    'What information do I need for self-assessment?',
    'Help me understand allowable deductions',
  ],
  UK: [
    'Explain my PAYE and National Insurance',
    'What should I prepare for Self Assessment?',
    'Help me understand pension tax relief',
  ],
};

export default function Home() {
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [fileUrls, setFileUrls] = useState([]);
  const [showUploader, setShowUploader] = useState(false);
  const [country] = useCountry();
  const messagesEndRef = useRef(null);

  useEffect(() => { base44.auth.me().then(setUser).catch(() => {}); }, []);
  useEffect(() => { if (user) loadConversations(); }, [user]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => {
    if (!activeConversation) return;
    const unsub = base44.agents.subscribeToConversation(activeConversation.id, data => setMessages(data.messages || []));
    return unsub;
  }, [activeConversation?.id]);

  const loadConversations = async () => {
    const convs = await base44.agents.listConversations({ agent_name: 'taxsense' });
    setConversations(convs || []);
    if (convs?.length) selectConversation(convs[0]);
  };

  const selectConversation = async conv => {
    const full = await base44.agents.getConversation(conv.id);
    setActiveConversation(full);
    setMessages(full.messages || []);
  };

  const newConversation = async () => {
    const conv = await base44.agents.createConversation({
      agent_name: 'taxsense',
      metadata: { name: `Tax question · ${new Date().toLocaleDateString()}` }
    });
    setConversations(prev => [conv, ...prev]);
    setActiveConversation(conv);
    setMessages([]);
    setInput('');
  };

  const sendMessage = async preset => {
    const content = typeof preset === 'string' ? preset : input;
    if ((!content.trim() && fileUrls.length === 0) || sending) return;
    let conv = activeConversation;
    setSending(true);
    try {
      if (!conv) {
        conv = await base44.agents.createConversation({
          agent_name: 'taxsense',
          metadata: { name: `Tax question · ${new Date().toLocaleDateString()}` }
        });
        setConversations(prev => [conv, ...prev]);
        setActiveConversation(conv);
      }
      const userMsg = { role: 'user', content, file_urls: fileUrls };
      setMessages(prev => [...prev, userMsg]);
      setInput('');
      setFileUrls([]);
      setShowUploader(false);
      await base44.agents.addMessage(conv, userMsg);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-80px)] md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="hidden border-r border-border bg-card/45 md:flex md:flex-col">
        <div className="p-4">
          <button onClick={newConversation} className="premium-button w-full py-2.5">
            <Plus className="h-4 w-4" /> New conversation
          </button>
        </div>
        <div className="px-4 pb-2 pt-3"><p className="premium-label">Recent</p></div>
        <div className="flex-1 space-y-1 overflow-y-auto px-2">
          {conversations.length === 0 && (
            <div className="mx-2 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              Your conversations will appear here.
            </div>
          )}
          {conversations.map(conv => (
            <button key={conv.id} onClick={() => selectConversation(conv)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition-colors ${
                activeConversation?.id === conv.id ? 'bg-accent font-medium text-accent-foreground' : 'text-muted-foreground hover:bg-muted'
              }`}>
              <MessageSquare className="h-4 w-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{conv.metadata?.name || 'Tax conversation'}</span>
              <MoreHorizontal className="h-3.5 w-3.5 opacity-50" />
            </button>
          ))}
        </div>
        <div className="m-4 rounded-xl border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-xs font-semibold"><ShieldCheck className="h-4 w-4 text-primary" />Private workspace</div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">Review sensitive documents before uploading and remove unnecessary identifiers.</p>
        </div>
      </aside>

      <section className="flex min-w-0 flex-col pb-20 md:pb-0">
        <div className="border-b border-border/60 px-4 py-3 sm:px-7">
          <div className="mx-auto flex max-w-4xl items-center justify-between">
            <div>
              <p className="text-sm font-semibold">{activeConversation?.metadata?.name || 'New tax question'}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{COUNTRIES[country].name} · Guidance workspace</p>
            </div>
            <span className="rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-semibold text-muted-foreground">AI-assisted</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-full max-w-4xl flex-col px-4 py-8 sm:px-7">
            {messages.length === 0 ? (
              <div className="my-auto py-10 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
                  <Sparkles className="h-6 w-6" />
                </span>
                <p className="premium-label mt-7">{COUNTRIES[country].name} tax guidance</p>
                <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">What would you like to understand?</h1>
                <p className="mx-auto mt-4 max-w-xl leading-7 text-muted-foreground">
                  Describe your situation in your own words. TaxSense will identify missing facts, state its assumptions and explain the next step.
                </p>
                <div className="mx-auto mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
                  {SUGGESTIONS[country].map(suggestion => (
                    <button key={suggestion} onClick={() => sendMessage(suggestion)}
                      className="rounded-xl border border-border bg-card p-4 text-left text-sm font-medium leading-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((msg, i) => <MessageBubble key={i} message={msg} />)}
                {sending && (
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground"><Sparkles className="h-3.5 w-3.5" /></span>
                    <Loader2 className="h-4 w-4 animate-spin" /> Reviewing your question…
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-border/60 bg-background/92 px-4 py-4 backdrop-blur sm:px-7">
          <div className="mx-auto max-w-4xl">
            {showUploader && (
              <div className="mb-3 rounded-xl border border-border bg-card p-3">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold"><FileText className="h-3.5 w-3.5" />Document attachment</div>
                <DocumentUploader onDocumentsReady={setFileUrls} disabled={sending} />
              </div>
            )}
            <div className="premium-card p-2">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask about ${COUNTRIES[country].name} tax…`}
                disabled={sending}
                rows={2}
                className="w-full resize-none bg-transparent px-3 py-2 text-sm leading-6 placeholder:text-muted-foreground focus:outline-none"
              />
              <div className="flex items-center justify-between px-1 pb-1">
                <button onClick={() => setShowUploader(v => !v)}
                  className={`rounded-lg p-2 transition-colors ${showUploader ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-muted'}`}
                  title="Attach a document">
                  <Paperclip className="h-4 w-4" />
                </button>
                <Button onClick={() => sendMessage()} disabled={sending || (!input.trim() && fileUrls.length === 0)}
                  className="h-9 w-9 rounded-lg bg-primary p-0 text-primary-foreground hover:bg-primary/90">
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">TaxSense may make mistakes. Verify material decisions with official sources or a qualified adviser.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
