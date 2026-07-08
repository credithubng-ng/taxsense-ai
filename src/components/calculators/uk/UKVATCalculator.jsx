import React, { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Info } from 'lucide-react';

// UK VAT rates 2025
const RATES = [
  { label: 'Standard (20%)', value: 0.20, color: 'bg-blue-600' },
  { label: 'Reduced (5%)', value: 0.05, color: 'bg-indigo-600' },
  { label: 'Zero (0%)', value: 0, color: 'bg-slate-500' },
];

const fmt = (n) => "£" + Number(n).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInput = (val) => { const num = val.replace(/,/g, '').replace(/[^0-9.]/g, ''); const parts = num.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return parts.slice(0, 2).join('.'); };

export default function UKVATCalculator() {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState(0.20);
  const [mode, setMode] = useState('exclusive'); // exclusive = add VAT, inclusive = extract VAT

  const net = useMemo(() => parseFloat(amount.replace(/,/g, '')) || 0, [amount]);

  const result = useMemo(() => {
    if (mode === 'exclusive') {
      const vat = net * rate;
      return { net, vat, gross: net + vat };
    } else {
      const vat = net - net / (1 + rate);
      return { net: net - vat, vat, gross: net };
    }
  }, [net, rate, mode]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Amount</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">£</span>
            <Input className="pl-7" placeholder="0.00" value={amount} onChange={e => setAmount(fmtInput(e.target.value))} />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Calculation Mode</Label>
          <div className="flex rounded-md border border-input overflow-hidden">
            {['exclusive', 'inclusive'].map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-2 text-xs font-medium transition-colors ${mode === m ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
                {m === 'exclusive' ? 'Add VAT' : 'Extract VAT'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <Label className="mb-2 block">VAT Rate</Label>
        <div className="flex flex-wrap gap-2">
          {RATES.map(r => (
            <button key={r.label} onClick={() => setRate(r.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ${rate === r.value ? `${r.color} text-white border-transparent` : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {net > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: mode === 'exclusive' ? "Net Amount" : "Net (excl. VAT)", value: fmt(result.net), color: "bg-slate-50 border-slate-200 text-slate-700" },
            { label: "VAT", value: fmt(result.vat), color: "bg-blue-50 border-blue-100 text-blue-700" },
            { label: "Gross (incl. VAT)", value: fmt(result.gross), color: "bg-emerald-50 border-emerald-100 text-emerald-700" },
          ].map(({ label, value, color }) => (
            <div key={label} className={`rounded-lg border p-3 ${color}`}>
              <p className="text-xs font-medium opacity-70">{label}</p>
              <p className="text-base font-bold mt-1">{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p>UK VAT rates: <strong>20% standard</strong> (most goods/services), <strong>5% reduced</strong> (e.g. domestic fuel, children's car seats), <strong>0% zero-rated</strong> (e.g. food, books, children's clothing). Some supplies are exempt or outside the scope.</p>
      </div>
    </div>
  );
}