import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

export default function DisclaimerModal({ open, onAccept }) {
  const [accepted, setAccepted] = useState(false);
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label="Disclaimer acknowledgement"
    >
      <div className="w-full max-w-lg rounded-2xl border border-border bg-background p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ede9ff] text-[#4932a8]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h2 className="text-xl font-bold">Before you continue</h2>
        </div>

        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          TaxSense is an independent tax information and calculation service. It is not a
          government service and does not provide professional tax advice. Estimates and
          guidance are provided for information only.
        </p>

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3">
          <input
            type="checkbox"
            checked={accepted}
            onChange={e => setAccepted(e.target.checked)}
            className="mt-1 h-5 w-5 accent-[#6c4ee3]"
          />
          <span className="text-sm font-medium leading-6">
            I understand TaxSense is an independent information service and I will seek advice
            from a suitably qualified professional before acting.
          </span>
        </label>

        <button
          type="button"
          disabled={!accepted}
          onClick={onAccept}
          className="premium-button mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          I accept and continue
        </button>
      </div>
    </div>
  );
}