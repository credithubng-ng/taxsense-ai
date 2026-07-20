import React, { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Info } from 'lucide-react';

// UK 2025/26 Income Tax bands (on taxable income after Personal Allowance)
const PA = 12570;
const BASIC_WIDTH = 37700;       // £0 – £37,700 @ 20%
const HIGHER_THRESHOLD = 125140; // £37,700 – £125,140 @ 40%
// Above £125,140 @ 45%

const fmt = (n) => "£" + Number(n).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInput = (val) => { const num = val.replace(/,/g, '').replace(/[^0-9.]/g, ''); const parts = num.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return parts.slice(0, 2).join('.'); };

function calcIncomeTax(taxable) {
  let tax = 0;
  const breakdown = [];
  const bands = [
    { label: "Basic rate (20%)", max: BASIC_WIDTH, rate: 0.20 },
    { label: "Higher rate (40%)", max: HIGHER_THRESHOLD, rate: 0.40 },
    { label: "Additional rate (45%)", max: Infinity, rate: 0.45 },
  ];
  let prev = 0;
  for (const band of bands) {
    if (taxable <= prev) break;
    const taxableInBand = Math.min(taxable, band.max) - prev;
    const bandTax = taxableInBand * band.rate;
    tax += bandTax;
    breakdown.push({ label: band.label, taxable: taxableInBand, rate: band.rate, tax: bandTax });
    prev = band.max;
  }
  return { tax, breakdown };
}

export default function UKIncomeTaxCalculator() {
  const [gross, setGross] = useState('');
  const [frequency, setFrequency] = useState('annual');
  const [pension, setPension] = useState('');

  const annual = useMemo(() => {
    const val = parseFloat(gross.replace(/,/g, '')) || 0;
    return frequency === 'monthly' ? val * 12 : val;
  }, [gross, frequency]);

  // Personal Allowance with taper above £100,000
  const adjustedPA = useMemo(() => {
    if (annual <= 100000) return PA;
    return Math.max(0, PA - (annual - 100000) / 2);
  }, [annual]);

  const pensionInput = parseFloat(pension.replace(/,/g, '')) || 0;
  // UK law: pension tax relief is capped at the lower of relevant earnings or the Annual Allowance (£60,000 for 2025/26)
  const ANNUAL_ALLOWANCE = 60000;
  const pensionRelief = Math.min(pensionInput, annual, ANNUAL_ALLOWANCE);
  const pensionExcess = pensionInput - pensionRelief; // relief not granted — taxed as annual allowance charge (flagged only)
  const taxableIncome = Math.max(0, annual - adjustedPA - pensionRelief);

  const { tax, breakdown } = useMemo(() => calcIncomeTax(taxableIncome), [taxableIncome]);
  const monthly = tax / 12;
  const effective = annual > 0 ? (tax / annual) * 100 : 0;
  const netAnnual = annual - tax - pensionRelief;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Gross Salary</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">£</span>
            <Input className="pl-7" placeholder="0.00" value={gross} onChange={e => setGross(fmtInput(e.target.value))} />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Income Frequency</Label>
          <div className="flex rounded-md border border-input overflow-hidden">
            {['monthly', 'annual'].map(f => (
              <button key={f} onClick={() => setFrequency(f)}
                className={`flex-1 py-2 text-sm font-medium transition-colors capitalize ${frequency === f ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {annual > 0 && (
        <div>
          <p className="text-sm font-semibold text-slate-700 mb-1">Personal Allowance &amp; Deductions</p>
          <p className="text-xs text-slate-500 mb-3">Auto-calculated under HMRC rules for the 2025/26 tax year.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
              <p className="text-xs text-slate-500">Personal Allowance {annual > 100000 && <span className="text-amber-600">(tapered)</span>}</p>
              <p className="text-sm font-semibold text-slate-700 mt-0.5">{fmt(adjustedPA)} <span className="text-xs font-normal text-slate-400">/ yr</span></p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Pension Contribution <span className="text-slate-400 font-normal">(annual, optional)</span></Label>
              <div className="relative max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">£</span>
                <Input className="pl-7 h-9" placeholder="0.00" value={pension} onChange={e => setPension(fmtInput(e.target.value))} />
              </div>
              <p className="text-xs text-slate-500">Tax-relieved at your marginal rate. Relief capped at the Annual Allowance (£60,000) or your earnings.</p>
            </div>
          </div>
          {pensionExcess > 0 && (
            <p className="text-xs text-amber-600 font-medium mb-1">⚠️ Contributions of {fmt(pensionExcess)} exceed the Annual Allowance — no tax relief on the excess (Annual Allowance charge may apply).</p>
          )}
          <p className="text-xs text-blue-700 mt-3 font-medium">Pension relief applied: {fmt(pensionRelief)} · Taxable income: {fmt(taxableIncome)}</p>
        </div>
      )}

      {annual > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Annual Tax", value: fmt(tax), color: "bg-red-50 border-red-100 text-red-700" },
              { label: "Monthly Tax", value: fmt(monthly), color: "bg-orange-50 border-orange-100 text-orange-700" },
              { label: "Effective Rate", value: `${effective.toFixed(1)}%`, color: "bg-blue-50 border-blue-100 text-blue-700" },
              { label: "Net Annual Income", value: fmt(netAnnual), color: "bg-emerald-50 border-emerald-100 text-emerald-700" },
            ].map(({ label, value, color }) => (
              <div key={label} className={`rounded-lg border p-3 ${color}`}>
                <p className="text-xs font-medium opacity-70">{label}</p>
                <p className="text-base font-bold mt-1">{value}</p>
              </div>
            ))}
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">Tax Band Breakdown</p>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold">Band</th>
                    <th className="px-4 py-2 text-right font-semibold">Taxable Amount</th>
                    <th className="px-4 py-2 text-right font-semibold">Rate</th>
                    <th className="px-4 py-2 text-right font-semibold">Tax</th>
                  </tr>
                </thead>
                <tbody>
                  {breakdown.map((b, i) => (
                    <tr key={i} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-2 text-slate-700">{b.label}</td>
                      <td className="px-4 py-2 text-right text-slate-600">{fmt(b.taxable)}</td>
                      <td className="px-4 py-2 text-right">
                        <Badge variant="outline">{(b.rate * 100).toFixed(0)}%</Badge>
                      </td>
                      <td className="px-4 py-2 text-right font-medium text-red-600">{fmt(b.tax)}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold">
                    <td className="px-4 py-2" colSpan={3}>Total Income Tax</td>
                    <td className="px-4 py-2 text-right text-red-700">{fmt(tax)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <div className="flex gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p>Based on <strong>HMRC rates for 2025/26</strong>. Personal Allowance is £12,570 (tapered by £1 for every £2 earned above £100,000). Basic rate 20%, higher rate 40%, additional rate 45%. Pension contributions receive tax relief at your marginal rate, capped at the lower of your relevant earnings or the <strong>Annual Allowance of £60,000</strong> (2025/26). Contributions above the allowance do not receive relief. National Insurance is calculated separately.</p>
      </div>
    </div>
  );
}