import React, { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Info } from 'lucide-react';

// UK Corporation Tax — Financial Year 2025 (Apr 2025–Mar 2026)
const SMALL_RATE = 0.19;
const MAIN_RATE = 0.25;
const LOWER_LIMIT = 50000;    // ≤ £50,000 → small profits rate
const UPPER_LIMIT = 250000;   // ≥ £250,000 → main rate
const MARGINAL_FRACTION = 3 / 200; // HMRC published fraction for marginal relief

const fmt = (n) => "£" + Number(n).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInput = (val) => { const num = val.replace(/,/g, '').replace(/[^0-9.]/g, ''); const parts = num.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return parts.slice(0, 2).join('.'); };

export default function UKCITCalculator() {
  const [profit, setProfit] = useState('');

  const profits = useMemo(() => parseFloat(profit.replace(/,/g, '')) || 0, [profit]);

  const result = useMemo(() => {
    if (profits <= LOWER_LIMIT) {
      return { tax: profits * SMALL_RATE, rate: SMALL_RATE, marginalRelief: 0, band: 'Small Profits Rate' };
    }
    if (profits >= UPPER_LIMIT) {
      return { tax: profits * MAIN_RATE, rate: MAIN_RATE, marginalRelief: 0, band: 'Main Rate' };
    }
    // Marginal zone: main rate tax minus marginal relief
    const mainTax = profits * MAIN_RATE;
    const relief = (UPPER_LIMIT - profits) * MARGINAL_FRACTION;
    const tax = mainTax - relief;
    return { tax, rate: tax / profits, marginalRelief: relief, band: 'Marginal Relief' };
  }, [profits]);

  const effective = profits > 0 ? (result.tax / profits) * 100 : 0;
  const netProfit = profits - result.tax;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Taxable Profits (annual)</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">£</span>
            <Input className="pl-7" placeholder="0.00" value={profit} onChange={e => setProfit(fmtInput(e.target.value))} />
          </div>
        </div>
        {profits > 0 && (
          <div className="space-y-2">
            <Label>Company Classification</Label>
            <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">{result.band}</span>
                <Badge variant="outline">{(result.rate * 100).toFixed(1)}%</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {profits <= LOWER_LIMIT && `Profits ≤ £${LOWER_LIMIT.toLocaleString()}`}
                {profits > LOWER_LIMIT && profits < UPPER_LIMIT && `£${LOWER_LIMIT.toLocaleString()} < profits < £${UPPER_LIMIT.toLocaleString()}`}
                {profits >= UPPER_LIMIT && `Profits ≥ £${UPPER_LIMIT.toLocaleString()}`}
              </p>
            </div>
          </div>
        )}
      </div>

      {profits > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Corporation Tax", value: fmt(result.tax), color: "bg-red-50 border-red-100 text-red-700" },
              { label: "Effective Rate", value: `${effective.toFixed(1)}%`, color: "bg-blue-50 border-blue-100 text-blue-700" },
              { label: "Marginal Relief", value: fmt(result.marginalRelief), color: "bg-amber-50 border-amber-100 text-amber-700" },
              { label: "Net Profit (after tax)", value: fmt(netProfit), color: "bg-emerald-50 border-emerald-100 text-emerald-700" },
            ].map(({ label, value, color }) => (
              <div key={label} className={`rounded-lg border p-3 ${color}`}>
                <p className="text-xs font-medium opacity-70">{label}</p>
                <p className="text-base font-bold mt-1">{value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-700 mb-1">How this is calculated</p>
            {profits <= LOWER_LIMIT && <p>Taxable profits are within the small profits band (≤ £{LOWER_LIMIT.toLocaleString()}), so Corporation Tax is charged at the <strong>small profits rate of 19%</strong>.</p>}
            {profits > LOWER_LIMIT && profits < UPPER_LIMIT && (
              <p>Taxable profits fall between £{LOWER_LIMIT.toLocaleString()} and £{UPPER_LIMIT.toLocaleString()}. Tax is first computed at the <strong>main rate of 25%</strong> (£{fmt(profits * MAIN_RATE)}), then <strong>marginal relief</strong> of {fmt(result.marginalRelief)} is deducted to smooth the transition between the two rates.</p>
            )}
            {profits >= UPPER_LIMIT && <p>Taxable profits are at or above £{UPPER_LIMIT.toLocaleString()}, so Corporation Tax is charged at the <strong>main rate of 25%</strong> with no marginal relief.</p>}
          </div>
        </>
      )}

      <div className="flex gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p>Based on <strong>HMRC Corporation Tax for Financial Year 2025</strong> (Apr 2025–Mar 2026). Small profits rate: 19% (profits ≤ £50,000). Main rate: 25% (profits ≥ £250,000). Marginal relief applies between £50,000 and £250,000. Associated company rules may lower these thresholds.</p>
      </div>
    </div>
  );
}