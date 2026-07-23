import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Paperclip, X, FileText, Image, Loader2, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const ACCEPTED = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'application/pdf', 'text/csv'];
const MAX_MB = 10;

export default function DocumentUploader({ onDocumentsReady, disabled }) {
  const [files, setFiles] = useState([]); // { file, status: 'uploading'|'done'|'error', url, name }
  const [confirmed, setConfirmed] = useState(false);
  const [validationError, setValidationError] = useState('');
  const inputRef = useRef(null);

  const handleFiles = async (selected) => {
    const newEntries = Array.from(selected).filter(f => ACCEPTED.includes(f.type) && f.size <= MAX_MB * 1024 * 1024);
    if (!newEntries.length) {
      setValidationError(`Choose a PDF, CSV, PNG, JPEG or WebP file no larger than ${MAX_MB} MB.`);
      return;
    }
    setValidationError('');

    const entries = newEntries.map(f => ({ name: f.name, type: f.type, status: 'uploading', url: null }));
    setFiles(prev => {
      const updated = [...prev, ...entries];
      onDocumentsReady(updated.filter(f => f.status === 'done').map(f => f.url));
      return updated;
    });

    const startIdx = files.length;
    await Promise.all(newEntries.map(async (file, i) => {
      const idx = startIdx + i;
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        setFiles(prev => {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], status: 'done', url: file_url };
          onDocumentsReady(updated.filter(f => f.status === 'done').map(f => f.url));
          return updated;
        });
      } catch {
        setFiles(prev => {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], status: 'error' };
          return updated;
        });
      }
    }));
  };

  const remove = (idx) => {
    setFiles(prev => {
      const updated = prev.filter((_, i) => i !== idx);
      onDocumentsReady(updated.filter(f => f.status === 'done').map(f => f.url));
      return updated;
    });
  };

  const isImage = (type) => type?.startsWith('image/');

  return (
    <div className="space-y-2">
      <label className="flex max-w-xl items-start gap-2 rounded-r-xl border-l-4 border-[#ef8354] bg-[#fff1ea] p-3 text-xs leading-5">
        <input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[#1d70b8]" />
        <span>I am authorised to share this document and have removed identifiers and information that TaxSense does not need.</span>
      </label>
      {validationError && <p className="text-sm font-bold text-[#d4351c]" role="alert">{validationError}</p>}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((f, i) => (
            <div key={i} className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium",
              f.status === 'done' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
              f.status === 'error' ? 'bg-red-50 border-red-200 text-red-600' :
              'bg-slate-50 border-slate-200 text-slate-600'
            )}>
              {f.status === 'uploading' ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : f.status === 'done' ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : isImage(f.type) ? (
                <Image className="w-3 h-3" />
              ) : (
                <FileText className="w-3 h-3" />
              )}
              <span className="max-w-[120px] truncate">{f.name}</span>
              {f.status !== 'uploading' && (
                <button onClick={() => remove(i)} disabled={disabled} className="hover:text-red-500 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      <div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED.join(',')}
          className="hidden"
          onChange={e => handleFiles(e.target.files)}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled || !confirmed}
          onClick={() => inputRef.current?.click()}
          className="text-slate-500 hover:text-emerald-600 h-8 px-2"
          title="Attach payslip, invoice, or financial document"
        >
          <Paperclip className="w-4 h-4" />
          <span className="text-xs ml-1">Attach document</span>
        </Button>
      </div>
    </div>
  );
}
