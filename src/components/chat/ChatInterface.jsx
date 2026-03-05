import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Textarea } from '@/components/ui/textarea';
import { Send, Loader2, Paperclip, Shield } from 'lucide-react';
import MessageBubble from './MessageBubble';
import DocumentUploader from './DocumentUploader';

export default function ChatInterface({ conversationId, onConversationCreate, isAnonymous }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [attachedFileUrls, setAttachedFileUrls] = useState([]);
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  useEffect(() => {
    if (conversationId) loadConversation();
    else { setConversation(null); setMessages([]); }
  }, [conversationId]);

  const loadConversation = async () => {
    try {
      const conv = await base44.agents.getConversation(conversationId);
      setConversation(conv);
      setMessages(conv.messages || []);
    } catch (error) {
      console.error('Failed to load conversation:', error);
    }
  };

  const handleSend = async () => {
    if (!input.trim() && attachedFileUrls.length === 0) return;
    const userMessage = input.trim();
    const fileUrls = [...attachedFileUrls];
    setInput('');
    setAttachedFileUrls([]);
    setShowUploader(false);
    setIsLoading(true);

    try {
      let currentConv = conversation;
      if (!currentConv) {
        const firstMsg = userMessage || 'Document review';
        const smartName = firstMsg.length > 40 ? firstMsg.slice(0, 40).trim() + '…' : firstMsg;
        const smartDesc = firstMsg.length > 40 ? firstMsg.slice(0, 80).trim() + (firstMsg.length > 80 ? '…' : '') : '';
        currentConv = await base44.agents.createConversation({
          agent_name: 'taxsense',
          metadata: { name: smartName, description: smartDesc, started_at: new Date().toISOString(), is_anonymous: isAnonymous }
        });
        setConversation(currentConv);
        if (onConversationCreate) onConversationCreate(currentConv);
      }

      const msgPayload = { role: 'user', content: userMessage || 'I have uploaded a document for your review.' };
      if (fileUrls.length > 0) msgPayload.file_urls = fileUrls;
      await base44.agents.addMessage(currentConv, msgPayload);
    } catch (error) {
      console.error('Failed to send message:', error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!conversationId) return;
    const unsubscribe = base44.agents.subscribeToConversation(conversationId, (data) => {
      setMessages(data.messages || []);
      setIsLoading(false);
      if (isAnonymous) {
        const assistantMsgCount = (data.messages || []).filter(m => m.role === 'assistant').length;
        if (assistantMsgCount >= 2) setShowSignupPrompt(true);
      }
    });
    return () => unsubscribe();
  }, [conversationId, isAnonymous]);

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = (input.trim() || attachedFileUrls.length > 0) && !isLoading;

  const suggestions = [
    "What are the current PAYE tax rates?",
    "Do I need to file taxes for freelance income?",
    "What are my VAT obligations as a small business?",
    "How do I register for TIN?",
  ];

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center justify-center h-full px-4 py-12">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center mb-5">
              <Shield className="w-7 h-7 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">How can I help you?</h2>
            <p className="text-slate-500 text-sm mb-8 text-center max-w-sm">
              Ask me anything about Nigerian tax laws, compliance, or recent reforms.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-xl">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => { setInput(s); textareaRef.current?.focus(); }}
                  className="text-left text-sm px-4 py-3 rounded-xl border border-slate-200 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
            {messages.map((message, idx) => (
              <MessageBubble key={idx} message={message} />
            ))}
            {isLoading && messages.length > 0 && (
              <div className="flex gap-3 justify-start">
                <div className="h-8 w-8 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                  <Loader2 className="h-4 w-4 text-emerald-600 animate-spin" />
                </div>
                <div className="bg-slate-50 rounded-2xl px-4 py-3">
                  <div className="flex gap-1 items-center h-5">
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="border-t border-slate-100 bg-white px-4 py-4">
        <div className="max-w-3xl mx-auto">
          {showSignupPrompt && isAnonymous && (
            <div className="mb-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm">
              <p className="font-semibold text-slate-900 mb-1">Save your conversation</p>
              <p className="text-slate-600 mb-3">Sign up to save this conversation and access your history anytime.</p>
              <button
                onClick={() => base44.auth.redirectToLogin(window.location.pathname)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg py-2 text-sm font-medium transition-colors"
              >
                Sign Up Free
              </button>
            </div>
          )}

          {!isAnonymous && showUploader && (
            <div className="mb-3">
              <DocumentUploader onDocumentsReady={setAttachedFileUrls} disabled={isLoading} />
            </div>
          )}

          {attachedFileUrls.length > 0 && (
            <p className="text-xs text-emerald-600 mb-2">{attachedFileUrls.length} file(s) attached</p>
          )}

          <div className="relative flex items-end gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 focus-within:border-emerald-400 focus-within:ring-1 focus-within:ring-emerald-400 transition-all">
            {!isAnonymous && (
              <button
                onClick={() => setShowUploader(v => !v)}
                className="shrink-0 p-1 text-slate-400 hover:text-emerald-600 transition-colors self-end mb-0.5"
                title="Attach file"
                disabled={isLoading}
              >
                <Paperclip className="w-4 h-4" />
              </button>
            )}
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={isAnonymous ? "Ask about Nigerian tax laws..." : "Ask a question or attach a document..."}
              className="flex-1 bg-transparent text-sm text-slate-900 placeholder-slate-400 resize-none outline-none max-h-40 min-h-[24px]"
              rows={1}
              disabled={isLoading || showSignupPrompt}
              style={{ height: 'auto' }}
              onInput={e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }}
            />
            <button
              onClick={handleSend}
              disabled={!canSend || showSignupPrompt}
              className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors self-end"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-slate-400 text-center mt-2">
            TaxSense provides informational guidance only, not legal or professional tax advice.
          </p>
        </div>
      </div>
    </div>
  );
}