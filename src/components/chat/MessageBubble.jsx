import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Button } from "@/components/ui/button";
import { Copy, CheckCircle2, AlertCircle, Loader2, Clock, Calculator, ArrowRight } from 'lucide-react';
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
    pending: { icon: Clock, color: 'text-slate-400', text: 'Pending' },
    running: { icon: Loader2, color: 'text-slate-500', text: 'Running...', spin: true },
    in_progress: { icon: Loader2, color: 'text-slate-500', text: 'Running...', spin: true },
    completed: isError ? 
      { icon: AlertCircle, color: 'text-red-500', text: 'Failed' } : 
      { icon: CheckCircle2, color: 'text-green-600', text: 'Success' },
    success: { icon: CheckCircle2, color: 'text-green-600', text: 'Success' },
    failed: { icon: AlertCircle, color: 'text-red-500', text: 'Failed' },
    error: { icon: AlertCircle, color: 'text-red-500', text: 'Failed' }
  }[status] || { icon: Clock, color: 'text-slate-500', text: '' };
  
  const Icon = statusConfig.icon;
  
  return (
    <div className="mt-2 text-xs">
      <div className={cn(
        "flex items-center gap-2 px-3 py-1.5 rounded-lg border",
        "bg-slate-50 border-slate-200"
      )}>
        <Icon className={cn("h-3 w-3", statusConfig.color, statusConfig.spin && "animate-spin")} />
        <span className="text-slate-700">{name}</span>
        {statusConfig.text && (
          <span className={cn("text-slate-500", isError && "text-red-600")}>
            • {statusConfig.text}
          </span>
        )}
      </div>
    </div>
  );
};

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  
  return (
    <div className={cn("flex gap-3 sm:gap-4", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="h-8 w-8 rounded-xl bg-[#ede9ff] flex items-center justify-center mt-0.5 shrink-0">
          <div className="h-2.5 w-2.5 rounded-full bg-[#6c4ee3]" />
        </div>
      )}
      <div className={cn("max-w-[88%]", isUser ? "flex flex-col items-end" : "min-w-0 flex-1")}>
        {message.content && (
          <div className={cn(
            isUser ? "bg-[#eeeaf8] text-[#2d2733] rounded-2xl rounded-br-md px-4 py-3" : "text-[#2a2521]"
          )}>
            {isUser ? (
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
            ) : (
              <ReactMarkdown 
                className="text-[15px] prose prose-sm prose-stone max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 prose-table:border-collapse prose-table:w-full prose-thead:bg-[#f4f0eb] prose-th:border prose-th:border-[#d8d0c7] prose-th:px-4 prose-th:py-3 prose-th:font-bold prose-th:text-left prose-td:border prose-td:border-[#d8d0c7] prose-td:px-4 prose-td:py-3 prose-tr:border-[#ded7cf]"
                components={{
                  code: ({ inline, className, children, ...props }) => {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <div className="relative group/code">
                        <pre className="bg-slate-900 text-slate-100 rounded-lg p-3 overflow-x-auto my-2">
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
                      <code className="px-1 py-0.5 rounded bg-slate-100 text-slate-700 text-xs">
                        {children}
                      </code>
                    );
                  },
                  a: ({ children, ...props }) => (
                    <a {...props} target="_blank" rel="noopener noreferrer" className="text-[#5b3fd0] underline hover:text-[#4327ad]">{children}</a>
                  ),
                  p: ({ children }) => <p className="my-2 leading-relaxed">{children}</p>,
                  ul: ({ children }) => <ul className="my-2 ml-4 list-disc">{children}</ul>,
                  ol: ({ children }) => <ol className="my-2 ml-4 list-decimal">{children}</ol>,
                  li: ({ children }) => <li className="my-1">{children}</li>,
                  h1: ({ children }) => <h1 className="text-lg font-semibold my-3">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-base font-semibold my-2">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-sm font-semibold my-2">{children}</h3>,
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
                          className="flex items-center gap-3 mt-3 p-3 bg-[#f3f0ff] border border-[#d8cff8] rounded-xl hover:bg-[#ebe6ff] transition-colors no-underline group"
                        >
                          <div className="h-8 w-8 rounded-lg bg-[#6c4ee3] flex items-center justify-center flex-shrink-0">
                            <Calculator className="h-4 w-4 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#4932a8]">Try it yourself</p>
                            <p className="text-xs text-[#5b3fd0]">Open the <strong>{matchedCalc}</strong> →</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-[#6c4ee3] group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      );
                    }
                    return (
                      <blockquote className="border-l-2 border-[#a999e8] pl-3 my-2 text-[#675f58]">
                        {children}
                      </blockquote>
                    );
                  },
                  table: ({ children }) => (
                    <div className="overflow-x-auto my-4 -mx-4 px-4">
                      <table className="min-w-full border-collapse border border-slate-300 rounded-md shadow-sm">
                        {children}
                      </table>
                    </div>
                  ),
                  thead: ({ children }) => (
                    <thead className="bg-slate-100">{children}</thead>
                  ),
                  tbody: ({ children }) => (
                    <tbody className="bg-white">{children}</tbody>
                  ),
                  tr: ({ children }) => (
                    <tr className="border-b border-slate-200 last:border-b-0 hover:bg-slate-50">{children}</tr>
                  ),
                  th: ({ children }) => (
                    <th className="border border-slate-300 px-4 py-3 text-left text-xs font-bold text-slate-800 bg-slate-100">
                      {children}
                    </th>
                  ),
                  td: ({ children }) => (
                    <td className="border border-slate-300 px-4 py-3 text-sm text-slate-900">
                      {children}
                    </td>
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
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
