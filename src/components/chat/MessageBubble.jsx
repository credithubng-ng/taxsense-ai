import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Button } from "@/components/ui/button";
import { Copy, Check, CheckCircle2, AlertCircle, Loader2, Clock, Calculator, ArrowRight, Bot } from 'lucide-react';
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const FunctionDisplay = ({ toolCall }) => {
  const name = toolCall?.name || 'Function';
  const status = toolCall?.status || 'pending';
  const results = toolCall?.results;
  
  const parsedResults = (() => {
    if (!results) return null;
    try {
      return typeof results === 'string' ? JSON.parse(results) : results;
    } catch {
      return results;
    }
  })();
  
  const isError = results && (
    (typeof results === 'string' && /error|failed/i.test(results)) ||
    (parsedResults?.success === false)
  );
  
  const statusConfig = {
    pending: { icon: Clock, color: 'text-muted-foreground', text: 'Pending' },
    running: { icon: Loader2, color: 'text-muted-foreground', text: 'Running...', spin: true },
    in_progress: { icon: Loader2, color: 'text-muted-foreground', text: 'Running...', spin: true },
    completed: isError ? 
      { icon: AlertCircle, color: 'text-red-500', text: 'Failed' } : 
      { icon: CheckCircle2, color: 'text-green-600', text: 'Success' },
    success: { icon: CheckCircle2, color: 'text-green-600', text: 'Success' },
    failed: { icon: AlertCircle, color: 'text-red-500', text: 'Failed' },
    error: { icon: AlertCircle, color: 'text-red-500', text: 'Failed' }
  }[status] || { icon: Clock, color: 'text-muted-foreground', text: '' };
  
  const Icon = statusConfig.icon;
  
  return (
    <div className="mt-2 text-xs">
      <div className={cn(
        "flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2"
      )}>
        <Icon className={cn("h-3 w-3", statusConfig.color, statusConfig.spin && "animate-spin")} />
        <span className="font-medium text-foreground">{name}</span>
        {statusConfig.text && (
          <span className={cn("text-muted-foreground", isError && "text-red-600")}>
            • {statusConfig.text}
          </span>
        )}
      </div>
    </div>
  );
};

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const [answerCopied, setAnswerCopied] = useState(false);
  const displayContent = isUser
    ? String(message.content || '').replace(/^<!-- taxsense-context[\s\S]*?-->\s*/i, '')
    : message.content;

  const copyAnswer = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setAnswerCopied(true);
      toast.success('Answer copied');
      window.setTimeout(() => setAnswerCopied(false), 1800);
    } catch {
      toast.error('Unable to copy this answer');
    }
  };
  
  return (
    <div className={cn("flex min-w-0 gap-2.5 sm:gap-4", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="mt-0.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm sm:flex">
          <Bot className="h-[18px] w-[18px]" aria-hidden="true" />
        </div>
      )}
      <div className={cn(isUser ? "flex max-w-[88%] flex-col items-end sm:max-w-[78%]" : "min-w-0 flex-1")}>
        {message.content && (
          <div className={cn(
            isUser
              ? "rounded-2xl rounded-br-md bg-primary px-4 py-3 text-primary-foreground shadow-sm"
              : "overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-[0_8px_28px_rgba(31,24,43,0.06)]"
          )}>
            {isUser ? (
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{displayContent}</p>
            ) : (
              <>
                <div className="flex items-center gap-2.5 border-b border-border bg-muted/35 px-4 py-3 sm:px-5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground sm:hidden">
                    <Bot className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-none text-foreground">TaxSense AI</p>
                    <p className="mt-1 text-[11px] leading-none text-muted-foreground">Information and guidance</p>
                  </div>
                </div>
                <ReactMarkdown
                  className="max-w-none px-4 py-4 text-[15px] leading-7 text-foreground sm:px-5 sm:py-5 sm:text-base [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
                  components={{
                  code: ({ inline, className, children, ...props }) => {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <div className="relative group/code">
                        <pre className="my-4 overflow-x-auto rounded-xl bg-[#17141f] p-4 text-sm text-[#f5f2fb]">
                          <code className={className} {...props}>{children}</code>
                        </pre>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover/code:opacity-100 bg-slate-800 hover:bg-slate-700"
                          onClick={() => {
                            navigator.clipboard.writeText(String(children).replace(/\n$/, ''));
                            toast.success('Code copied');
                          }}
                        >
                          <Copy className="h-3 w-3 text-slate-400" />
                        </Button>
                      </div>
                    ) : (
                      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.86em] text-foreground">
                        {children}
                      </code>
                    );
                  },
                  a: ({ children, ...props }) => (
                    <a {...props} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline decoration-primary/35 underline-offset-2 hover:decoration-primary">{children}</a>
                  ),
                  p: ({ children }) => <p className="my-3 leading-7 text-foreground/90">{children}</p>,
                  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
                  ul: ({ children }) => <ul className="my-4 ml-5 list-disc space-y-2 marker:text-primary">{children}</ul>,
                  ol: ({ children }) => <ol className="my-4 ml-5 list-decimal space-y-2 marker:font-semibold marker:text-primary">{children}</ol>,
                  li: ({ children }) => <li className="pl-1 leading-7 text-foreground/90">{children}</li>,
                  h1: ({ children }) => <h1 className="mb-4 mt-6 text-xl font-bold tracking-tight text-foreground sm:text-2xl">{children}</h1>,
                  h2: ({ children }) => <h2 className="mb-3 mt-6 border-l-4 border-primary pl-3 text-lg font-semibold tracking-tight text-foreground">{children}</h2>,
                  h3: ({ children }) => <h3 className="mb-2 mt-5 text-base font-semibold text-foreground">{children}</h3>,
                  hr: () => <hr className="my-6 border-border" />,
                  blockquote: ({ children }) => {
                    // Detect calculator referral pattern: "💡 **Try it yourself:**..."
                    const text = typeof children === 'string' ? children : 
                      React.Children.toArray(children).map(c => typeof c === 'string' ? c : c?.props?.children || '').join('');
                    const calcMap = {
                      'PAYE Calculator': 'TaxCalculators',
                      'Self-Assessment Calculator': 'TaxCalculators',
                      'CIT Calculator': 'TaxCalculators',
                      'VAT Calculator': 'TaxCalculators',
                      'Pension Calculator': 'TaxCalculators',
                    };
                    const matchedCalc = Object.keys(calcMap).find(name => text.includes(name));
                    if (matchedCalc) {
                      return (
                        <Link
                          to={createPageUrl('TaxCalculators')}
                          className="group mt-4 flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3.5 no-underline transition-colors hover:bg-primary/10"
                        >
                          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary">
                            <Calculator className="h-4 w-4 text-primary-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Try it yourself</p>
                            <p className="mt-0.5 text-sm text-foreground">Open the <strong>{matchedCalc}</strong></p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-0.5" />
                        </Link>
                      );
                    }
                    return (
                      <blockquote className="my-4 rounded-r-xl border-l-4 border-primary bg-muted/55 px-4 py-2 text-foreground/80">
                        {children}
                      </blockquote>
                    );
                  },
                  table: ({ children }) => (
                    <div className="my-5">
                      <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:hidden">Swipe to view table</p>
                      <div className="overflow-x-auto rounded-xl border border-border">
                        <table className="min-w-[560px] w-full border-collapse text-left">{children}</table>
                      </div>
                    </div>
                  ),
                  thead: ({ children }) => (
                    <thead className="bg-muted">{children}</thead>
                  ),
                  tbody: ({ children }) => (
                    <tbody className="divide-y divide-border bg-card">{children}</tbody>
                  ),
                  tr: ({ children }) => (
                    <tr className="transition-colors even:bg-muted/25 hover:bg-muted/50">{children}</tr>
                  ),
                  th: ({ children }) => (
                    <th className="border-r border-border px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-foreground last:border-r-0">
                      {children}
                    </th>
                  ),
                  td: ({ children }) => (
                    <td className="border-r border-border px-4 py-3 align-top text-sm text-foreground/90 last:border-r-0">
                      {children}
                    </td>
                  ),
                }}
                >
                  {displayContent}
                </ReactMarkdown>
                <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/20 px-3 py-2.5 sm:px-4">
                  <p className="text-[11px] leading-4 text-muted-foreground">
                    AI-generated guidance. Verify important information.
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={copyAnswer}
                    className="h-9 shrink-0 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                    aria-label="Copy answer"
                  >
                    {answerCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{answerCopied ? 'Copied' : 'Copy'}</span>
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
        
        {message.tool_calls?.length > 0 && (
          <div className="space-y-1 mt-1">
            {message.tool_calls.map((toolCall, idx) => (
              <FunctionDisplay key={idx} toolCall={toolCall} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
