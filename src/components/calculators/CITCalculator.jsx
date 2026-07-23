import React, { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Info } from 'lucide-react';

const fmt = (n) => "₦" + Number(n).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInput = (val) => { const num = val.replace(/,/g, '').replace(/[^0-9.]/g, ''); const parts = num.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return parts.slice(0, 2).join('.'); };

const SMALL_COMPANY_TURNOVER_LIMIT = 100_000_000;
const SMALL_COMPANY_FIXED_ASSET_LIMIT = 250_000_000;

const TIERS = [
  { label: "Small Company", rate: 0, description: "Turnover ≤ ₦100M and fixed assets ≤ ₦250M", badge: "bg-emerald-100 text-emerald-700" },
  { label: "Other Company", rate: 0.30, description: "Above either small-company threshold", badge: "bg-red-100 text-red-700" },
];

const DEV_LEVY = 0.04; // Development levy replaces education tax

export default function CITCalculator() {
  const [turnover, setTurnover] = useState('');
  const [fixedAssets, setFixedAssets] = useState('');
  const [profit, setProfit] = useState('');

  const t = parseFloat(turnover.replace(/,/g, '')) || 0;
  const a = parseFloat(fixedAssets.replace(/,/g, '')) || 0;
  const p = parseFloat(profit.replace(/,/g, '')) || 0;

  const hasClassificationInputs = turnover.trim() !== '' && fixedAssets.trim() !== '';
  const isSmallCompany = t <= SMALL_COMPANY_TURNOVER_LIMIT && a <= SMALL_COMPANY_FIXED_ASSET_LIMIT;
  const tier = useMemo(() => isSmallCompany ? TIERS[0] : TIERS[1], [isSmallCompany]);

  const cit = p * tier.rate;
  const devLevy = tier.rate === 0 ? 0 : p * DEV_LEVY; // Small companies exempt from Dev Levy
  const totalTax = cit + devLevy;
  const netProfit = p - totalTax;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Annual Turnover</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₦</span>
            <Input className="pl-7" placeholder="0.00" value={turnover} onChange={e => setTurnover(fmtInput(e.target.value))} />
          </div>
          <p className="text-xs text-slate-500">Used to determine your company size tier</p>
        </div>
        <div className="space-y-2">
          <Label>Total Fixed Assets</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₦</span>
            <Input className="pl-7" placeholder="0.00" value={fixedAssets} onChange={e => setFixedAssets(fmtInput(e.target.value))} />
          </div>
          <p className="text-xs text-slate-500">Also required for small-company status</p>
        </div>
        <div className="space-y-2">
          <Label>Assessable Profit</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₦</span>
            <Input className="pl-7" placeholder="0.00" value={profit} onChange={e => setProfit(fmtInput(e.target.value))} />
          </div>
          <p className="text-xs text-slate-500">Profit after allowable deductions</p>
        </div>
      </div>

      {hasClassificationInputs && (
        <div className="rounded-lg border border-slate-200 p-4 space-y-3">
          <p className="text-sm font-semibold text-slate-700">Company Classification</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {TIERS.map((tt) => (
              <div key={tt.label} className={`rounded-lg border p-3 transition-all ${tier.label === tt.label ? 'ring-2 ring-emerald-500 border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-white opacity-60'}`}>
                <p className="text-xs font-semibold text-slate-600">{tt.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{tt.description}</p>
                <Badge className={`mt-2 text-xs ${tt.badge}`}>{(tt.rate * 100).toFixed(0)}% CIT</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {p > 0 && !hasClassificationInputs && (
        <div className="gov-warning text-sm">
          Enter both annual turnover and total fixed assets before relying on the estimate.
        </div>
      )}

      {p > 0 && hasClassificationInputs && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: `CIT @ ${(tier.rate * 100).toFixed(0)}%`, value: fmt(cit), color: "bg-red-50 border-red-100 text-red-700" },
              { label: "Development Levy @ 4%", value: fmt(devLevy), color: "bg-orange-50 border-orange-100 text-orange-700" },
              { label: "Total Tax Liability", value: fmt(totalTax), color: "bg-rose-50 border-rose-100 text-rose-700" },
              { label: "Net Profit After Tax", value: fmt(netProfit), color: "bg-emerald-50 border-emerald-100 text-emerald-700" },
            ].map(({ label, value, color }) => (
              <div key={label} className={`rounded-lg border p-3 ${color}`}>
                <p className="text-xs font-medium opacity-70">{label}</p>
                <p className="text-base font-bold mt-1">{value}</p>
              </div>
            ))}
          </div>

          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold">Tax Component</th>
                  <th className="px-4 py-2 text-right font-semibold">Rate</th>
                  <th className="px-4 py-2 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-slate-100">
                  <td className="px-4 py-2 text-slate-700">Companies Income Tax (CIT)</td>
                  <td className="px-4 py-2 text-right"><Badge variant="outline">{(tier.rate * 100).toFixed(0)}%</Badge></td>
                  <td className="px-4 py-2 text-right font-medium text-red-600">{fmt(cit)}</td>
                </tr>
                <tr className="border-t border-slate-100">
                  <td className="px-4 py-2 text-slate-700">Development Levy (replaces Education Tax)</td>
                  <td className="px-4 py-2 text-right"><Badge variant="outline">4%</Badge></td>
                  <td className="px-4 py-2 text-right font-medium text-orange-600">{fmt(devLevy)}</td>
                </tr>
                <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold">
                  <td className="px-4 py-2" colSpan={2}>Total Tax Liability</td>
                  <td className="px-4 py-2 text-right text-red-700">{fmt(totalTax)}</td>
                </tr>
                <tr className="border-t border-slate-100 bg-emerald-50">
                  <td className="px-4 py-2 text-emerald-700 font-medium" colSpan={2}>Net Profit After Tax</td>
                  <td className="px-4 py-2 text-right font-bold text-emerald-700">{fmt(netProfit)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="flex gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p>Based on the <strong>Nigeria Tax Act 2025, sections 56 and 59</strong>, effective 1 January 2026. A small company (turnover ≤ ₦100M and fixed assets ≤ ₦250M) pays 0% CIT and is exempt from Development Levy. A company above either threshold is estimated at 30% CIT plus 4% Development Levy.</p>
      </div>
    </div>
  );
}
