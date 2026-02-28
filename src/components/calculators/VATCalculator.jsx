import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Info } from 'lucide-react';

const fmt = (n) => "₦" + Number(n).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInput = (val) => { const num = val.replace(/,/g, '').replace(/[^0-9.]/g, ''); const parts = num.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return parts.slice(0, 2).join('.'); };

const ZERO_RATED = [
  "Basic food items & staples",
  "Educational materials & services",
  "Healthcare goods & services",
  "Residential rent",
  "Agricultural produce & equipment",
  "Exported goods & services",
];

export default function VATCalculator() {
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState('exclusive'); // exclusive = VAT not included, inclusive = VAT included
  const [category, setCategory] = useState('standard');

  const val = parseFloat(amount.replace(/,/g, '')) || 0;
  const VAT_RATE = 0.075;

  const baseAmount = mode === 'inclusive' && category === 'standard'
    ? val / (1 + VAT_RATE)
    : val;

  const vatAmount = category === 'standard' ? baseAmount * VAT_RATE : 0;
  const totalAmount = category === 'standard'
    ? (mode === 'inclusive' ? val : val + vatAmount)
    : val;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Amount</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₦</span>
            <Input className="pl-7" placeholder="0.00" value={amount} onChange={e => setAmount(fmtInput(e.target.value))} />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Amount Type</Label>
          <div className="flex rounded-md border border-input overflow-hidden">
            {[{ val: 'exclusive', label: 'Ex-VAT' }, { val: 'inclusive', label: 'Inc-VAT' }].map(f => (
              <button key={f.val} onClick={() => setMode(f.val)}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === f.val ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label>Supply Category</Label>
          <div className="flex rounded-md border border-input overflow-hidden">
            {[{ val: 'standard', label: 'Standard' }, { val: 'zero', label: 'Zero-Rated' }].map(f => (
              <button key={f.val} onClick={() => setCategory(f.val)}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${category === f.val ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {val > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: "Base Amount (Ex-VAT)", value: fmt(baseAmount), color: "bg-slate-50 border-slate-100 text-slate-700" },
            { label: "VAT @ 7.5%", value: fmt(vatAmount), color: category === 'zero' ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-orange-50 border-orange-100 text-orange-700" },
            { label: "Total Amount (Inc-VAT)", value: fmt(totalAmount), color: "bg-blue-50 border-blue-100 text-blue-700" },
          ].map(({ label, value, color }) => (
            <div key={label} className={`rounded-lg border p-3 ${color}`}>
              <p className="text-xs font-medium opacity-70">{label}</p>
              <p className="text-base font-bold mt-1">{value}</p>
              {label.includes("VAT") && category === 'zero' && (
                <Badge className="mt-1 bg-emerald-100 text-emerald-700 text-xs">Zero-Rated</Badge>
              )}
            </div>
          ))}
        </div>
      )}

      <div>
        <p className="text-sm font-semibold text-slate-700 mb-2">Zero-Rated Supplies (No VAT Charged)</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ZERO_RATED.map(item => (
            <div key={item} className="flex items-center gap-2 text-sm text-slate-600 bg-emerald-50 rounded-md px-3 py-2">
              <span className="text-emerald-600 font-bold">0%</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p>Based on the <strong>Nigeria Tax Act 2025</strong>. VAT rate is <strong>7.5%</strong>. Businesses with annual turnover above ₦25 million are required to register for VAT.</p>
      </div>
    </div>
  );
}