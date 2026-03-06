import React, { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Info, Plus, Trash2 } from 'lucide-react';
import { Button } from "@/components/ui/button";

const fmt = (n) => "₦" + Number(n).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInput = (val) => { const num = val.replace(/,/g, '').replace(/[^0-9.]/g, ''); const parts = num.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return parts.slice(0, 2).join('.'); };

const TAX_BANDS = [
  { label: "First ₦800,000", min: 0, max: 800000, rate: 0 },
  { label: "Next ₦2,200,000", min: 800000, max: 3000000, rate: 0.15 },
  { label: "Next ₦3,000,000", min: 3000000, max: 6000000, rate: 0.18 },
  { label: "Next ₦6,000,000", min: 6000000, max: 12000000, rate: 0.21 },
  { label: "Next ₦18,000,000", min: 12000000, max: 30000000, rate: 0.24 },
  { label: "Above ₦30,000,000", min: 30000000, max: Infinity, rate: 0.25 },
];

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

const INCOME_SOURCES = [
  { key: 'employment', label: 'Employment Income (Salary)' },
  { key: 'business', label: 'Business / Self-Employment Income' },
  { key: 'rental', label: 'Rental Income' },
  { key: 'freelance', label: 'Freelancing / Consulting' },
  { key: 'investment', label: 'Investment / Dividend Income' },
  { key: 'other', label: 'Other Taxable Income' },
];

export default function SelfAssessmentCalculator() {
  const [incomes, setIncomes] = useState({ employment: '', business: '', rental: '', freelance: '', investment: '', other: '' });
  const [pension, setPension] = useState('');
  const [nhis, setNhis] = useState('');
  const [nhf, setNhf] = useState('');
  const [rent, setRent] = useState('');
  const [lifeInsurance, setLifeInsurance] = useState('');
  const [mortgageInterest, setMortgageInterest] = useState('');
  const [gratuity, setGratuity] = useState('');
  const [payeAlreadyPaid, setPayeAlreadyPaid] = useState('');

  const totalGross = useMemo(() =>
    Object.values(incomes).reduce((sum, v) => sum + (parseFloat(v.replace(/,/g, '')) || 0), 0),
    [incomes]
  );

  const gratuityVal = useMemo(() => parseFloat(gratuity.replace(/,/g, '')) || 0, [gratuity]);

  // Gratuity is fully exempt — excluded from taxable gross, not a deduction
  const assessableIncome = Math.max(0, totalGross - gratuityVal);

  const deductionItems = useMemo(() => {
    const p = parseFloat(pension.replace(/,/g, '')) || 0;
    const n = parseFloat(nhis.replace(/,/g, '')) || 0;
    const h = parseFloat(nhf.replace(/,/g, '')) || 0;
    const r = parseFloat(rent.replace(/,/g, '')) || 0;
    const rentRelief = Math.min(r * 0.20, 500000);
    const li = parseFloat(lifeInsurance.replace(/,/g, '')) || 0;
    const mi = parseFloat(mortgageInterest.replace(/,/g, '')) || 0;
    return [
      { label: "Pension (CPS / Voluntary)", value: p },
      { label: "NHIS Contributions", value: n },
      { label: "NHF Contributions", value: h },
      { label: `Rent Relief (20% of ₦${Number(r).toLocaleString()}, capped at ₦500k)`, value: rentRelief },
      { label: "Life Insurance / Annuity Premiums", value: li },
      { label: "Mortgage Interest on Owner-Occupied Property", value: mi },
    ].filter(d => d.value > 0);
  }, [pension, nhis, nhf, rent, lifeInsurance, mortgageInterest]);

  const totalDeductions = useMemo(() => deductionItems.reduce((s, d) => s + d.value, 0), [deductionItems]);

  const taxableIncome = Math.max(0, assessableIncome - totalDeductions);
  const { tax: grossTax, breakdown } = useMemo(() => calcPAYE(taxableIncome), [taxableIncome]);

  const paye = parseFloat(payeAlreadyPaid.replace(/,/g, '')) || 0;
  const balanceDue = Math.max(0, grossTax - paye);
  const overpaid = Math.max(0, paye - grossTax);

  const hasIncome = totalGross > 0;

  return (
    <div className="space-y-6">

      {/* Income Sources */}
      <div>
        <p className="text-sm font-semibold text-slate-700 mb-3">Annual Income (all sources)</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {INCOME_SOURCES.map(({ key, label }) => (
            <div key={key} className="space-y-1">
              <Label className="text-xs">{label}</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">₦</span>
                <Input
                  className="pl-7 h-9"
                  placeholder="0.00"
                  value={incomes[key]}
                  onChange={e => setIncomes(prev => ({ ...prev, [key]: fmtInput(e.target.value) }))}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Allowable Deductions */}
      <div>
        <p className="text-sm font-semibold text-slate-700 mb-1">Allowable Deductions (annual)</p>
        <p className="text-xs text-slate-500 mb-3">Under NTA 2025, approved deductions include pension, NHIS, NHF, rent relief, life insurance, mortgage interest, and gratuity received.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: "Pension (CPS / VAC)", value: pension, set: setPension },
            { label: "NHIS Contributions", value: nhis, set: setNhis },
            { label: "NHF Contributions", value: nhf, set: setNhf },
            { label: "Annual Rent Paid", value: rent, set: setRent, hint: "Relief = lower of ₦500k or 20% of rent" },
            { label: "Life Insurance Premiums", value: lifeInsurance, set: setLifeInsurance },
            { label: "Mortgage Interest Paid", value: mortgageInterest, set: setMortgageInterest, hint: "Interest on owner-occupied property loan" },
            { label: "Gratuity Received", value: gratuity, set: setGratuity, hint: "Fully exempt — deducted from gross income" },
          ].map(({ label, value, set, hint }) => (
            <div key={label} className="space-y-1">
            <Label className="text-xs">{label}</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">₦</span>
              <Input className="pl-7 h-9" placeholder="0.00" value={value} onChange={e => set(fmtInput(e.target.value))} />
            </div>
            {hint && <p className="text-xs text-slate-400">{hint}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* PAYE already paid */}
      <div className="space-y-1">
        <Label>PAYE Already Deducted at Source (annual)</Label>
        <div className="relative max-w-xs">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₦</span>
          <Input className="pl-7" placeholder="0.00" value={payeAlreadyPaid} onChange={e => setPayeAlreadyPaid(fmtInput(e.target.value))} />
        </div>
        <p className="text-xs text-slate-500">Enter total PAYE deducted from your salary by your employer during the year.</p>
      </div>

      {hasIncome && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: "Total Gross Income", value: fmt(totalGross), color: "bg-slate-50 border-slate-200 text-slate-700" },
              ...(gratuityVal > 0 ? [{ label: "Less: Exempt Gratuity", value: fmt(gratuityVal), color: "bg-purple-50 border-purple-100 text-purple-700" }] : []),
              { label: "Assessable Income", value: fmt(assessableIncome), color: "bg-slate-50 border-slate-200 text-slate-700" },
              { label: "Total Allowable Deductions", value: fmt(totalDeductions), color: "bg-blue-50 border-blue-100 text-blue-700" },
              { label: "Taxable Income", value: fmt(taxableIncome), color: "bg-orange-50 border-orange-100 text-orange-700" },
              { label: "Total Tax Due", value: fmt(grossTax), color: "bg-red-50 border-red-100 text-red-700" },
              { label: "PAYE Paid at Source", value: fmt(paye), color: "bg-emerald-50 border-emerald-100 text-emerald-700" },
              balanceDue > 0
                ? { label: "Balance to Pay (NRS)", value: fmt(balanceDue), color: "bg-red-100 border-red-300 text-red-800" }
                : { label: "Overpayment / Refund", value: fmt(overpaid), color: "bg-emerald-100 border-emerald-300 text-emerald-800" },
            ].map(({ label, value, color }) => (
              <div key={label} className={`rounded-lg border p-3 ${color}`}>
                <p className="text-xs font-medium opacity-70">{label}</p>
                <p className="text-base font-bold mt-1">{value}</p>
              </div>
            ))}
          </div>

          {/* Deductions Breakdown */}
          {deductionItems.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-2">Allowable Deductions Breakdown (NTA 2025)</p>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-blue-50 text-blue-800">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold">Relief / Deduction</th>
                      <th className="px-4 py-2 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deductionItems.map((d, i) => (
                      <tr key={i} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="px-4 py-2 text-slate-700">{d.label}</td>
                        <td className="px-4 py-2 text-right font-medium text-blue-700">{fmt(d.value)}</td>
                      </tr>
                    ))}
                    <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold">
                      <td className="px-4 py-2">Total Deductions</td>
                      <td className="px-4 py-2 text-right text-blue-800">{fmt(totalDeductions)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tax Band Breakdown */}
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">Tax Band Breakdown (2025 Rates)</p>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold">Band</th>
                    <th className="px-4 py-2 text-right font-semibold">Taxable</th>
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
                    <td className="px-4 py-2" colSpan={3}>Total Tax</td>
                    <td className="px-4 py-2 text-right text-red-700">{fmt(grossTax)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {balanceDue > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm font-semibold text-red-800">⚠️ Self-Assessment Balance Due</p>
              <p className="text-2xl font-bold text-red-700 mt-1">{fmt(balanceDue)}</p>
              <p className="text-xs text-red-600 mt-1">This amount is payable to the Nigeria Revenue Service (NRS) via self-assessment filing. File annually before 31 March.</p>
            </div>
          )}

          {overpaid > 0 && paye > 0 && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <p className="text-sm font-semibold text-emerald-800">✓ Potential Refund</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1">{fmt(overpaid)}</p>
              <p className="text-xs text-emerald-600 mt-1">You may have overpaid PAYE. You can apply for a refund from the NRS during your annual self-assessment filing.</p>
            </div>
          )}
        </>
      )}

      <div className="flex gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p><strong>NTA 2025 — Allowable Deductions (Section 30):</strong> Pension (CPS), NHIS, NHF, rent relief (20% of rent, max ₦500k), life insurance/annuity premiums, and mortgage interest on owner-occupied property.</p>
          <p><strong>Exempt items:</strong> Gratuity received under the Pension Reform Act is fully exempt and excluded from assessable income. The Consolidated Relief Allowance (CRA) has been abolished.</p>
          <p>Self-assessment applies to individuals with income beyond PAYE. File annually by <strong>31 March</strong> with the Nigeria Revenue Service (NRS).</p>
        </div>
      </div>
    </div>
  );
}