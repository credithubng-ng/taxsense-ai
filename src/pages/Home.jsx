import React, { useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import MessageBubble from '../components/chat/MessageBubble';
import DocumentUploader from '../components/chat/DocumentUploader';
import { Button } from '@/components/ui/button';
import {
  ArrowUp, Bot, FileText, Loader2, MessageSquare, MoreHorizontal,
  Paperclip, Plus, Scale, Search, ShieldCheck, Sparkles, X
} from 'lucide-react';
import { useCountry } from '@/hooks/useCountry';

const SUGGESTIONS = {
  NG: [
    ['PAYE explained', 'Explain how PAYE applies to my income'],
    ['Prepare to file', 'What information do I need for self-assessment?'],
    ['Check deductions', 'Help me understand allowable deductions'],
  ],
  UK: [
    ['PAYE and NI', 'Explain my PAYE and National Insurance'],
    ['Prepare to file', 'What should I prepare for Self Assessment?'],
    ['Pension relief', 'Help me understand pension tax relief'],
  ],
};
const GENERIC_SUGGESTIONS = [
  ['Tax position', 'Help me understand which tax rules may apply to me'],
  ['Prepare to file', 'What information should I prepare before filing?'],
  ['Check deductions', 'Help me understand common allowable deductions'],
];

export default function Home() {
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [fileUrls, setFileUrls] = useState([]);
  const [showUploader, setShowUploader] = useState(false);
  const [approvedTaxLaw, setApprovedTaxLaw] = useState(null);
  const [showMobileDisclaimer, setShowMobileDisclaimer] = useState(() =>
    window.localStorage.getItem('taxsense_mobile_disclaimer_dismissed') !== 'true'
  );
  const [country, , , , countryInfo] = useCountry();
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => { base44.auth.me().then(setUser).catch(() => {}); }, []);
  useEffect(() => { if (user) loadConversations(); }, [user]);
  useEffect(() => {
    if (!country) return;
    base44.entities.TaxLawVersion.filter({
      jurisdiction_code: country,
      status: 'published'
    }, '-effective_from', 1)
      .then(records => setApprovedTaxLaw(records?.[0] || null))
      .catch(() => setApprovedTaxLaw(null));
  }, [country]);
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
      metadata: {
        name: `Tax question · ${new Date().toLocaleDateString()}`,
        jurisdiction_code: country,
        tax_law_version_id: approvedTaxLaw?.id || ''
      }
    });
    setConversations(prev => [conv, ...prev]);
    setActiveConversation(conv);
    setMessages([]);
    setInput('');
    textareaRef.current?.focus();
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
          metadata: {
            name: `Tax question · ${new Date().toLocaleDateString()}`,
            jurisdiction_code: country,
            tax_law_version_id: approvedTaxLaw?.id || ''
          }
        });
        setConversations(prev => [conv, ...prev]);
        setActiveConversation(conv);
      }
      const visibleContent = content.trim() || 'Please review the attached document.';
      const approvedContext = approvedTaxLaw
        ? `Approved law version: ${approvedTaxLaw.title}; tax period: ${approvedTaxLaw.tax_period}; effective from: ${approvedTaxLaw.effective_from}.
Approved rule summary:
${approvedTaxLaw.approved_summary}
Official sources:
${(approvedTaxLaw.source_urls || []).join('\n')}`
        : 'No approved tax-law version is published for this jurisdiction. Do not invent or infer jurisdiction-specific rates, thresholds, deadlines or legal conclusions. Explain the limitation and direct the user to official sources or a qualified professional.';
      const agentContent = `<!-- taxsense-context
The user selected ${countryInfo?.name || country} (${country}). Apply only this jurisdiction.
${approvedContext}
-->
${visibleContent}`;
      const userMsg = { role: 'user', content: agentContent, file_urls: fileUrls };
      setMessages(prev => [...prev, userMsg]);
      setInput('');
      setFileUrls([]);
      setShowUploader(false);
      await base44.agents.addMessage(conv, userMsg);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const dismissMobileDisclaimer = () => {
    window.localStorage.setItem('taxsense_mobile_disclaimer_dismissed', 'true');
    setShowMobileDisclaimer(false);
  };

  const restoreMobileDisclaimer = () => {
    window.localStorage.removeItem('taxsense_mobile_disclaimer_dismissed');
    setShowMobileDisclaimer(true);
  };

  return (
    <div className="grid h-[calc(100dvh_-_145px_-_env(safe-area-inset-top)_-_env(safe-area-inset-bottom))] min-h-[360px] overflow-hidden bg-background md:h-[calc(100vh_-_164px)] md:min-h-[640px] md:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="hidden min-h-0 flex-col border-r border-[#352c40] bg-[#241d2d] text-[#f8f3ec] md:flex">
        <div className="p-4">
          <button onClick={newConversation} className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#554760] bg-[#342a40] px-4 py-3 text-sm font-semibold transition-colors hover:bg-[#40334e]">
            <Plus className="h-4 w-4" /> New chat
          </button>
        </div>
        <div className="mx-4 flex items-center gap-2 rounded-xl bg-[#1d1724] px-3 py-2.5 text-[#bdb2c7]">
          <Search className="h-4 w-4" />
          <span className="text-xs">Conversation history</span>
        </div>
        <p className="px-5 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#998da4]">Recent</p>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2">
          {conversations.length === 0 && <p className="px-3 py-4 text-sm leading-6 text-[#998da4]">Your tax conversations will appear here.</p>}
          {conversations.map(conv => (
            <button key={conv.id} onClick={() => selectConversation(conv)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition-colors ${
                activeConversation?.id === conv.id ? 'bg-[#463753] text-white' : 'text-[#c9bfce] hover:bg-[#302639] hover:text-white'
              }`}>
              <MessageSquare className="h-4 w-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{conv.metadata?.name || 'Tax conversation'}</span>
              <MoreHorizontal className="h-4 w-4 opacity-0 group-hover:opacity-60" />
            </button>
          ))}
        </div>
        <div className="m-4 rounded-xl border border-[#493d54] bg-[#2d2436] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold"><ShieldCheck className="h-4 w-4 text-[#b8a7ff]" />Privacy reminder</div>
          <p className="mt-2 text-xs leading-5 text-[#b7acbf]">Remove unnecessary identifiers before sharing financial documents.</p>
        </div>
      </aside>

      <section className="flex min-h-0 min-w-0 flex-col">
        <header className="border-b border-border bg-card/95 px-4 py-3 text-card-foreground backdrop-blur sm:px-7">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#ede9ff] text-[#6c4ee3]"><Bot className="h-5 w-5" /></span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{activeConversation?.metadata?.name || 'TaxSense Assistant'}</p>
                <p className="mt-0.5 text-xs font-medium text-muted-foreground">{countryInfo?.name || 'Selected jurisdiction'} · AI-generated guidance</p>
              </div>
            </div>
            <span className="hidden rounded-full bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground md:inline">Information only</span>
            {!showMobileDisclaimer && (
              <button
                type="button"
                onClick={restoreMobileDisclaimer}
                className="rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-foreground md:hidden"
              >
                Information notice
              </button>
            )}
          </div>
        </header>

        <div className={`${showMobileDisclaimer ? 'block' : 'hidden md:block'} service-notice border-b px-4 py-2.5`}>
          <div className="mx-auto flex max-w-3xl items-start gap-3">
            <p className="min-w-0 flex-1 text-xs font-medium leading-5">
              <strong>Important:</strong> TaxSense is an information guide, not a qualified tax adviser. Obtain professional advice before acting. You may choose any qualified adviser—you are not limited to professionals listed on TaxSense.
            </p>
            <button
              type="button"
              onClick={dismissMobileDisclaimer}
              className="-mr-2 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-current hover:bg-black/5 md:hidden"
              aria-label="Dismiss information notice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-full max-w-3xl flex-col px-4 py-8 sm:px-6">
            {messages.length === 0 ? (
              <div className="my-auto py-8">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#6c4ee3] text-white shadow-sm"><Sparkles className="h-5 w-5" /></span>
                <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">How can I help with your tax question?</h1>
                <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">Describe your situation in plain language. I can explain concepts, identify missing information and help you prepare questions for a qualified professional.</p>
                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  {(SUGGESTIONS[country] || GENERIC_SUGGESTIONS).map(([label, prompt]) => (
                    <button key={prompt} onClick={() => sendMessage(prompt)}
                      className="rounded-2xl border border-border bg-card p-4 text-left text-card-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md">
                      <span className="text-xs font-bold text-primary">{label}</span>
                      <span className="mt-2 block text-sm font-medium leading-5">{prompt}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-7 pb-5">
                {messages.map((message, index) => <MessageBubble key={index} message={message} />)}
                {sending && (
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#ede9ff] text-[#6c4ee3]"><Bot className="h-4 w-4" /></span>
                    <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />TaxSense is reviewing your question…</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        <div className="bg-gradient-to-t from-background via-background to-transparent px-3 pb-3 pt-2 sm:px-7 sm:pb-4 sm:pt-3">
          <div className="mx-auto max-w-3xl">
            {showUploader && (
              <div className="mb-3 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold"><FileText className="h-4 w-4 text-[#6c4ee3]" />Attach a document</div>
                <DocumentUploader onDocumentsReady={setFileUrls} disabled={sending} />
              </div>
            )}
            <div className="rounded-3xl border border-border bg-card p-2 text-card-foreground shadow-[0_10px_35px_rgba(51,35,65,0.14)] focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={event => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Message TaxSense about ${countryInfo?.name || 'your'} tax`}
                disabled={sending}
                rows={2}
                className="w-full resize-none border-0 bg-transparent px-3 py-2 text-base leading-6 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0"
              />
              <div className="flex items-center justify-between px-1 pb-1">
                <button onClick={() => setShowUploader(value => !value)}
                  className={`rounded-xl p-2.5 transition-colors ${showUploader ? 'bg-accent text-primary' : 'text-muted-foreground hover:bg-muted'}`}
                  title="Attach a document">
                  <Paperclip className="h-4 w-4" />
                </button>
                <Button onClick={() => sendMessage()} disabled={sending || (!input.trim() && fileUrls.length === 0)}
                  className="h-10 w-10 rounded-xl bg-[#6c4ee3] p-0 text-white hover:bg-[#5639cc]">
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-center gap-1.5 text-center text-xs font-medium leading-4 text-muted-foreground">
              <Scale className="h-3 w-3 shrink-0" />AI can make mistakes. Verify important information with official sources and an independent qualified adviser.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
