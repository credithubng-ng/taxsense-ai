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
const ANNUAL_ALLOWANCE = 60000;  // pension tax-relief cap

// UK 2025/26 Class 1 employee National Insurance
const PRIMARY_THRESHOLD = 12570;
const UPPER_EARNINGS_LIMIT = 50270;
const NI_MAIN_RATE = 0.08;
const NI_ADDITIONAL_RATE = 0.02;

// UK auto-enrolment pension 2025/26 (qualifying earnings basis)
const AE_TRIGGER = 12000;   // earnings trigger — auto-enrolled above this
const AE_LEL = 6240;         // lower limit of qualifying earnings
const AE_UEL = 50270;        // upper limit of qualifying earnings
const AE_EMPLOYEE_RATE = 0.05; // 5% employee minimum (employer adds 3%)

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

function calcNI(nicable) {
  const mainBand = Math.min(Math.max(0, nicable - PRIMARY_THRESHOLD), UPPER_EARNINGS_LIMIT - PRIMARY_THRESHOLD);
  const additionalBand = Math.max(0, nicable - UPPER_EARNINGS_LIMIT);
  const mainNI = mainBand * NI_MAIN_RATE;
  const additionalNI = additionalBand * NI_ADDITIONAL_RATE;
  return { total: mainNI + additionalNI, mainBand, additionalBand, mainNI, additionalNI };
}

function calcStatutoryPension(annual) {
  // Auto-enrolment applies only above the earnings trigger. Contributions are
  // 5% of qualifying earnings between the LEL and UEL.
  if (annual <= AE_TRIGGER) return 0;
  const qualifying = Math.min(annual, AE_UEL) - AE_LEL;
  return Math.max(0, qualifying) * AE_EMPLOYEE_RATE;
}

export default function UKIncomeTaxCalculator() {
  const [gross, setGross] = useState('');
  const [frequency, setFrequency] = useState('annual');
  const [voluntaryPension, setVoluntaryPension] = useState('');

  const annual = useMemo(() => {
    const val = parseFloat(gross.replace(/,/g, '')) || 0;
    return frequency === 'monthly' ? val * 12 : val;
  }, [gross, frequency]);

  // Personal Allowance with taper above £100,000
  const adjustedPA = useMemo(() => {
    if (annual <= 100000) return PA;
    return Math.max(0, PA - (annual - 100000) / 2);
  }, [annual]);

  // Statutory pension (auto-enrolment minimum) + voluntary top-up
  const statutoryPension = useMemo(() => calcStatutoryPension(annual), [annual]);
  const voluntaryPensionAnnual = parseFloat(voluntaryPension.replace(/,/g, '')) || 0;
  const totalPension = statutoryPension + voluntaryPensionAnnual;

  // Pension tax relief capped at Annual Allowance / relevant earnings
  const pensionRelief = Math.min(totalPension, annual, ANNUAL_ALLOWANCE);
  const pensionExcess = totalPension - pensionRelief;

  const taxableIncome = Math.max(0, annual - adjustedPA - pensionRelief);
  const { tax, breakdown } = useMemo(() => calcIncomeTax(taxableIncome), [taxableIncome]);

  // National Insurance on earnings after pension (net pay arrangement)
  const nicableEarnings = Math.max(0, annual - pensionRelief);
  const ni = useMemo(() => calcNI(nicableEarnings), [nicableEarnings]);

  // Monthly figures
  const monthlyTax = tax / 12;
  const monthlyNI = ni.total / 12;
  const monthlyPension = totalPension / 12;

  const totalDeductions = tax + ni.total + totalPension;
  const effectiveRate = annual > 0 ? (tax / annual) * 100 : 0;
  const netAnnual = annual - totalDeductions;
  const monthlyNet = netAnnual / 12;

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
        <>
          {/* Statutory deductions auto-calculated */}
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-1">Statutory Deductions (auto-calculated)</p>
            <p className="text-xs text-slate-500 mb-3">National Insurance and auto-enrolment pension are mandatory employee contributions under UK law for 2025/26.</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-2">
                <p className="text-xs text-indigo-600">National Insurance (Class 1)</p>
                <p className="text-sm font-semibold text-indigo-800 mt-0.5">{fmt(ni.total)} <span className="text-xs font-normal text-indigo-400">/ yr</span></p>
                <p className="text-xs text-indigo-500 mt-0.5">{fmt(monthlyNI)} / month</p>
              </div>
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
                <p className="text-xs text-amber-600">Pension — Statutory (Auto-enrolment 5%)</p>
                <p className="text-sm font-semibold text-amber-800 mt-0.5">{fmt(statutoryPension)} <span className="text-xs font-normal text-amber-400">/ yr</span></p>
                <p className="text-xs text-amber-500 mt-0.5">{fmt(monthlyPension)} / month</p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                <p className="text-xs text-slate-500">Personal Allowance {annual > 100000 && <span className="text-amber-600">(tapered)</span>}</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">{fmt(adjustedPA)} <span className="text-xs font-normal text-slate-400">/ yr</span></p>
              </div>
            </div>
            <div className="space-y-1 mt-3">
              <Label className="text-xs">Voluntary Pension Contribution <span className="text-slate-400 font-normal">(annual, optional — on top of statutory)</span></Label>
              <div className="relative max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">£</span>
                <Input className="pl-7 h-9" placeholder="0.00" value={voluntaryPension} onChange={e => setVoluntaryPension(fmtInput(e.target.value))} />
              </div>
              <p className="text-xs text-slate-500">Tax-relieved at your marginal rate. Total pension relief is capped at the Annual Allowance (£60,000) or your earnings.</p>
            </div>
            {pensionExcess > 0 && (
              <p className="text-xs text-amber-600 font-medium mt-2">⚠️ Pension contributions of {fmt(pensionExcess)} exceed the Annual Allowance — no tax relief on the excess (Annual Allowance charge may apply).</p>
            )}
            <p className="text-xs text-blue-700 mt-3 font-medium">Pension relief applied: {fmt(pensionRelief)} · Taxable income: {fmt(taxableIncome)}</p>
          </div>

          {/* Results summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Income Tax / yr", value: fmt(tax), sub: `${fmt(monthlyTax)} / mo`, color: "bg-red-50 border-red-100 text-red-700" },
              { label: "National Insurance / yr", value: fmt(ni.total), sub: `${fmt(monthlyNI)} / mo`, color: "bg-indigo-50 border-indigo-100 text-indigo-700" },
              { label: "Pension / yr", value: fmt(totalPension), sub: `${fmt(monthlyPension)} / mo`, color: "bg-amber-50 border-amber-100 text-amber-700" },
              { label: "Net Take-home / yr", value: fmt(netAnnual), sub: `${fmt(monthlyNet)} / mo`, color: "bg-emerald-50 border-emerald-100 text-emerald-700" },
            ].map(({ label, value, sub, color }) => (
              <div key={label} className={`rounded-lg border p-3 ${color}`}>
                <p className="text-xs font-medium opacity-70">{label}</p>
                <p className="text-base font-bold mt-1">{value}</p>
                <p className="text-xs opacity-70 mt-0.5">{sub}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 text-center">Effective income tax rate: {effectiveRate.toFixed(1)}% · Total deductions: {fmt(totalDeductions)}/yr</p>

          {/* Income tax band breakdown */}
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">Income Tax Band Breakdown</p>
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
        <p>Based on <strong>HMRC rates for 2025/26</strong>. Personal Allowance is £12,570 (tapered by £1 for every £2 earned above £100,000). Income tax: basic 20%, higher 40%, additional 45%. <strong>National Insurance (Class 1 employee)</strong>: 8% on earnings between £12,570 and £50,270, 2% above. <strong>Statutory pension (auto-enrolment)</strong>: 5% of qualifying earnings (£6,240–£50,270) — your employer adds a minimum 3%. Pension contributions receive tax relief at your marginal rate, capped at the Annual Allowance of £60,000. Under a net pay arrangement, pension also reduces NICable earnings.</p>
      </div>
    </div>
  );
}