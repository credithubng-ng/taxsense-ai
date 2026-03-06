import React, { useState, useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Info } from 'lucide-react';

const TAX_BANDS = [
  { label: "First ₦800,000", min: 0, max: 800000, rate: 0 },
  { label: "Next ₦2,200,000", min: 800000, max: 3000000, rate: 0.15 },
  { label: "Next ₦3,000,000", min: 3000000, max: 6000000, rate: 0.18 },
  { label: "Next ₦6,000,000", min: 6000000, max: 12000000, rate: 0.21 },
  { label: "Next ₦18,000,000", min: 12000000, max: 30000000, rate: 0.24 },
  { label: "Above ₦30,000,000", min: 30000000, max: Infinity, rate: 0.25 },
];

const fmt = (n) => "₦" + Number(n).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInput = (val) => { const num = val.replace(/,/g, '').replace(/[^0-9.]/g, ''); const parts = num.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return parts.slice(0, 2).join('.'); };

function calcPAYE(annual) {
  let tax = 0;
  const breakdown = [];
  for (const band of TAX_BANDS) {
    if (annual <= band.min) break;
    const taxable = Math.min(annual, band.max) - band.min;
    const bandTax = taxable * band.rate;
    tax += bandTax;
    breakdown.push({ label: band.label, taxable, rate: band.rate, tax: bandTax });
  }
  return { tax, breakdown };
}

export default function PAYECalculator() {
  const [gross, setGross] = useState('');
  const [frequency, setFrequency] = useState('annual');
  const [voluntaryPension, setVoluntaryPension] = useState('');
  const [rent, setRent] = useState('');
  const [lifeInsurance, setLifeInsurance] = useState('');
  const [mortgageInterest, setMortgageInterest] = useState('');

  const annual = useMemo(() => {
    const val = parseFloat(gross.replace(/,/g, '')) || 0;
    return frequency === 'monthly' ? val * 12 : val;
  }, [gross, frequency]);

  const monthlyGross = annual / 12;

  // Auto-calculated statutory deductions (annual)
  const mandatoryPension = monthlyGross * 0.08 * 12; // 8% of gross monthly salary
  const nhis = annual * 0.025;                        // 2.5% of annual gross
  const nhf = annual * 0.025;                         // 2.5% of annual gross (NHF contribution)

  const voluntaryPensionAnnual = (parseFloat(voluntaryPension.replace(/,/g, '')) || 0) * 12;
  const rentRelief = Math.min((parseFloat(rent.replace(/,/g, '')) || 0) * 0.20, 500000);
  const lifeInsuranceAnnual = parseFloat(lifeInsurance.replace(/,/g, '')) || 0;
  const mortgageInterestAnnual = parseFloat(mortgageInterest.replace(/,/g, '')) || 0;

  const totalDeductions = mandatoryPension + nhis + nhf + voluntaryPensionAnnual + rentRelief + lifeInsuranceAnnual + mortgageInterestAnnual;
  const taxableIncome = Math.max(0, annual - totalDeductions);
  const { tax, breakdown } = useMemo(() => calcPAYE(taxableIncome), [taxableIncome]);
  const monthly = tax / 12;
  const effective = annual > 0 ? (tax / annual) * 100 : 0;
  const netAnnual = annual - tax - totalDeductions;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Gross Income</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₦</span>
            <Input
              className="pl-7"
              placeholder="0.00"
              value={gross}
              onChange={e => setGross(fmtInput(e.target.value))}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Income Frequency</Label>
          <div className="flex rounded-md border border-input overflow-hidden">
            {['monthly', 'annual'].map(f => (
              <button
                key={f}
                onClick={() => setFrequency(f)}
                className={`flex-1 py-2 text-sm font-medium transition-colors capitalize ${
                  frequency === f ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Allowable Deductions */}
      {annual > 0 && (
        <div>
          <p className="text-sm font-semibold text-slate-700 mb-1">Allowable Deductions</p>
          <p className="text-xs text-slate-500 mb-3">Auto-calculated from your gross income under NTA 2025. These reduce your taxable income.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
            {[
              { label: "Pension CPS (8% of gross)", value: fmt(mandatoryPension) },
              { label: "NHIS (2.5% of gross)", value: fmt(nhis) },
              { label: "NHF (2.5% of gross)", value: fmt(nhf) },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">{value} <span className="text-xs font-normal text-slate-400">/ yr</span></p>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">Annual Rent Paid <span className="text-slate-400 font-normal">(optional)</span></Label>
              <div className="relative max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">₦</span>
                <Input className="pl-7 h-9" placeholder="0.00" value={rent} onChange={e => setRent(fmtInput(e.target.value))} />
              </div>
              <p className="text-xs text-emerald-600 font-medium">Relief = 20% of rent paid, capped at ₦500,000 — applied automatically.</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Voluntary Pension Contribution <span className="text-slate-400 font-normal">(monthly, optional)</span></Label>
              <div className="relative max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">₦</span>
                <Input className="pl-7 h-9" placeholder="0.00" value={voluntaryPension} onChange={e => setVoluntaryPension(fmtInput(e.target.value))} />
              </div>
              <p className="text-xs text-slate-500">Voluntary pension top-up is also tax-deductible under NTA 2025.</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Life Insurance / Annuity Premiums <span className="text-slate-400 font-normal">(annual, optional)</span></Label>
              <div className="relative max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">₦</span>
                <Input className="pl-7 h-9" placeholder="0.00" value={lifeInsurance} onChange={e => setLifeInsurance(fmtInput(e.target.value))} />
              </div>
              <p className="text-xs text-slate-500">Qualifying life insurance or approved annuity premiums paid in the year.</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Mortgage Interest Paid <span className="text-slate-400 font-normal">(annual, optional)</span></Label>
              <div className="relative max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">₦</span>
                <Input className="pl-7 h-9" placeholder="0.00" value={mortgageInterest} onChange={e => setMortgageInterest(fmtInput(e.target.value))} />
              </div>
              <p className="text-xs text-slate-500">Interest portion only on a loan for your owner-occupied home.</p>
            </div>
          </div>
          <p className="text-xs text-emerald-700 mt-3 font-medium">Total deductions: {fmt(totalDeductions)} → Taxable income: {fmt(taxableIncome)}</p>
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
            <p className="text-sm font-semibold text-slate-700 mb-2">Tax Band Breakdown {totalDeductions > 0 && <span className="text-xs font-normal text-slate-500">(on taxable income of {fmt(taxableIncome)})</span>}</p>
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
                        <Badge variant={b.rate === 0 ? "secondary" : "outline"} className={b.rate === 0 ? "bg-emerald-100 text-emerald-700" : ""}>
                          {(b.rate * 100).toFixed(0)}%
                        </Badge>
                      </td>
                      <td className="px-4 py-2 text-right font-medium text-red-600">{fmt(b.tax)}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold">
                    <td className="px-4 py-2" colSpan={3}>Total PAYE Tax</td>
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
        <p>Based on the <strong>Nigeria Tax Act 2025</strong>. First ₦800,000 of annual income is tax-free. Pension, NHF, and NHIS deductions may further reduce taxable income.</p>
      </div>
    </div>
  );
}