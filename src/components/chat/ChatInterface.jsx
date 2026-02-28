import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Loader2 } from 'lucide-react';
import MessageBubble from './MessageBubble';
import DocumentUploader from './DocumentUploader';
import AnonymousSignUpPrompt from './AnonymousSignUpPrompt';

export default function ChatInterface({ conversationId, onConversationCreate, isAnonymous = false }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [attachedFileUrls, setAttachedFileUrls] = useState([]);
  const [ipAddress, setIpAddress] = useState(null);
  const [anonymousUsage, setAnonymousUsage] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isAnonymous) {
      getIpAndCheckUsage();
    }
  }, [isAnonymous]);

  useEffect(() => {
    if (conversationId) {
      loadConversation();
    }
  }, [conversationId]);

  const getIpAndCheckUsage = async () => {
    try {
      const res = await fetch('https://api.ipify.org?format=json');
      const data = await res.json();
      setIpAddress(data.ip);
      
      const usage = await base44.functions.invoke('checkAnonymousUsage', { ip_address: data.ip });
      setAnonymousUsage(usage.data);
    } catch (error) {
      console.error('Failed to check usage:', error);
    }
  };

  const loadConversation = async () => {
   if (isAnonymous) return; // Skip for anonymous users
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

    // Check anonymous user limit
    if (isAnonymous && anonymousUsage && !anonymousUsage.can_ask) {
      return; // Block sending if limit reached
    }

    const userMessage = input.trim();
    const fileUrls = [...attachedFileUrls];
    setInput('');
    setAttachedFileUrls([]);
    setIsLoading(true);

    try {
      let currentConv = conversation;

      if (!currentConv) {
        // Generate a smart name/description from the first message
        const firstMsg = userMessage || 'Document review';
        const smartName = firstMsg.length > 40 ? firstMsg.slice(0, 40).trim() + '…' : firstMsg;
        const smartDesc = firstMsg.length > 40 ? firstMsg.slice(0, 80).trim() + (firstMsg.length > 80 ? '…' : '') : '';
        currentConv = await base44.agents.createConversation({
          agent_name: 'taxsense',
          metadata: {
            name: smartName,
            description: smartDesc,
            started_at: new Date().toISOString()
          }
        });
        setConversation(currentConv);
        if (onConversationCreate) {
          onConversationCreate(currentConv);
        }
      }

      const msgPayload = {
        role: 'user',
        content: userMessage || 'I have uploaded a document for your review.',
      };
      if (fileUrls.length > 0) {
        msgPayload.file_urls = fileUrls;
      }

      // Optimistically add user message to UI
      setMessages(prev => [...prev, msgPayload]);

      await base44.agents.addMessage(currentConv, msgPayload);
      setIsLoading(false);

      // Increment anonymous user count
      if (isAnonymous && ipAddress) {
        await base44.functions.invoke('incrementAnonymousUsage', { ip_address: ipAddress });
        await getIpAndCheckUsage();
      }

    } catch (error) {
      console.error('Failed to send message:', error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!conversation) return;

    let unsubscribe;
    const timer = setTimeout(() => {
      unsubscribe = base44.agents.subscribeToConversation(conversation.id, (data) => {
        setMessages(data.messages || []);
        setIsLoading(false);
      });
    }, 100);

    return () => {
      clearTimeout(timer);
      if (unsubscribe) unsubscribe();
    };
  }, [conversation]);

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = (input.trim() || attachedFileUrls.length > 0) && !isLoading && (!isAnonymous || (anonymousUsage?.can_ask));

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {isAnonymous && anonymousUsage && (
          <AnonymousSignUpPrompt remaining={anonymousUsage.remaining} />
        )}
        {messages.length === 0 && !isLoading && (
          <div className="text-center py-12 max-w-2xl mx-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-4">
              <div className="w-4 h-4 rounded-full bg-emerald-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Welcome to TaxSense</h3>
            <p className="text-slate-600 mb-6">
              Your independent AI tax intelligence assistant for Nigerian tax laws. 
              Ask me anything about tax compliance, obligations, or recent reforms.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 text-left">
              <p className="text-sm font-semibold text-slate-700 mb-3">Try asking questions like:</p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600 mt-0.5">•</span>
                  <span>"What are the current PAYE tax rates in Nigeria?"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600 mt-0.5">•</span>
                  <span>"Do I need to file taxes if I have side income from freelancing?"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600 mt-0.5">•</span>
                  <span>"What are my VAT obligations as a small business owner?"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600 mt-0.5">•</span>
                  <span>"How do I register for TIN?"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600 mt-0.5">•</span>
                  <span>"What tax reforms were introduced in 2024?"</span>
                </li>
              </ul>
            </div>
          </div>
        )}
        
        {messages.map((message, idx) => (
          <MessageBubble key={idx} message={message} />
        ))}
        
        {isLoading && messages.length > 0 && (
          <div className="flex gap-3 justify-start">
            <div className="h-8 w-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Loader2 className="h-4 w-4 text-emerald-600 animate-spin" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3">
              <p className="text-sm text-slate-500">Thinking...</p>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-slate-200 bg-white p-4 space-y-2">
        <DocumentUploader
          onDocumentsReady={setAttachedFileUrls}
          disabled={isLoading}
        />
        <div className="flex gap-3">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about Nigerian tax laws, or attach a payslip, invoice, or financial document..."
            className="resize-none"
            rows={2}
            disabled={isLoading}
          />
          <Button
            onClick={handleSend}
            disabled={!canSend}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>
        <p className="text-xs text-slate-500">
          TaxSense provides informational guidance only. Supports PDF, images (PNG/JPG), CSV up to 10MB.
        </p>
      </div>
    </div>
  );
}