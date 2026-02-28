import React, { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Info } from 'lucide-react';

const fmt = (n) => "₦" + Number(n).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInput = (val) => { const num = val.replace(/,/g, '').replace(/[^0-9.]/g, ''); const parts = num.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return parts.slice(0, 2).join('.'); };

export default function PensionCalculator() {
  const [employmentType, setEmploymentType] = useState('employed');
  const [gross, setGross] = useState('');
  const [frequency, setFrequency] = useState('monthly');
  const [voluntary, setVoluntary] = useState('');

  const isSelfEmployed = employmentType === 'self_employed';

  const monthlyGross = useMemo(() => {
    const val = parseFloat(gross.replace(/,/g, '')) || 0;
    return frequency === 'annual' ? val / 12 : val;
  }, [gross, frequency]);

  const annualGross = monthlyGross * 12;

  // For employees: 8% employee + 10% employer mandatory CPS
  // For self-employed: they bear BOTH sides (no employer), so 18% total, but minimum is 8% of monthly income
  // Under PRA 2014, self-employed can join a PFA and contribute at least 8% of monthly income
  const employeeContrib = monthlyGross * 0.08;
  const employerContrib = isSelfEmployed ? 0 : monthlyGross * 0.10;
  const selfEmployedMandatory = isSelfEmployed ? monthlyGross * 0.08 : 0; // minimum 8%
  const totalMandatoryMonthly = isSelfEmployed ? selfEmployedMandatory : (employeeContrib + employerContrib);

  // Voluntary Additional Contribution (VAC)
  const voluntaryMonthly = parseFloat(voluntary.replace(/,/g, '')) || 0;
  const voluntaryAnnual = voluntaryMonthly * 12;

  const taxSavingOnVoluntary = voluntaryAnnual * 0.15;

  const totalMonthly = totalMandatoryMonthly + voluntaryMonthly;
  const totalAnnual = totalMonthly * 12;

  return (
    <div className="space-y-6">

      {/* Employment Type Toggle */}
      <div className="space-y-2">
        <Label>Employment Type</Label>
        <div className="flex rounded-lg border border-slate-300 overflow-hidden bg-slate-100 p-1 gap-1">
          {[
            { key: 'employed', label: 'Employed' },
            { key: 'self_employed', label: 'Self-Employed' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setEmploymentType(key)}
              className={`flex-1 py-2 text-sm font-medium transition-all rounded-md ${
                employmentType === key ? 'bg-white text-emerald-700 shadow-sm font-semibold' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {isSelfEmployed && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-md px-3 py-2">
            As a self-employed individual, you bear your own CPS contributions. Under the Pension Reform Act 2014, you can enrol with any licensed PFA and contribute a minimum of 8% of your monthly income. There is no employer contribution.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>{isSelfEmployed ? 'Monthly Business Income' : 'Gross Salary'}</Label>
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
          <Label>Frequency</Label>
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

      <div className="space-y-2">
        <Label>Voluntary Additional Contribution (monthly) — optional</Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₦</span>
          <Input
            className="pl-7"
            placeholder="0.00"
            value={voluntary}
            onChange={e => setVoluntary(fmtInput(e.target.value))}
          />
        </div>
        <p className="text-xs text-slate-500">Voluntary contributions above the 8% mandatory rate are tax-deductible under NTA 2025.</p>
      </div>

      {annualGross > 0 && (
        <>
          {/* Mandatory CPS */}
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-3">Mandatory CPS Contributions (per month)</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(isSelfEmployed ? [
                { label: "Your CPS Contribution (min. 8%)", value: fmt(selfEmployedMandatory), color: "bg-red-50 border-red-100 text-red-700" },
                { label: "Employer Contribution", value: "N/A — Self-employed", color: "bg-slate-50 border-slate-200 text-slate-400" },
                { label: "Total Monthly CPS", value: fmt(totalMandatoryMonthly), color: "bg-emerald-50 border-emerald-100 text-emerald-700" },
              ] : [
                { label: "Your Contribution (8%)", value: fmt(employeeContrib), color: "bg-red-50 border-red-100 text-red-700" },
                { label: "Employer's Contribution (10%)", value: fmt(employerContrib), color: "bg-blue-50 border-blue-100 text-blue-700" },
                { label: "Total Monthly CPS", value: fmt(totalMandatoryMonthly), color: "bg-emerald-50 border-emerald-100 text-emerald-700" },
              ]).map(({ label, value, color }) => (
                <div key={label} className={`rounded-lg border p-3 ${color}`}>
                  <p className="text-xs font-medium opacity-70">{label}</p>
                  <p className="text-base font-bold mt-1">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Annual totals */}
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold">Component</th>
                  <th className="px-4 py-2 text-right font-semibold">Monthly</th>
                  <th className="px-4 py-2 text-right font-semibold">Annual</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-slate-100">
                  <td className="px-4 py-2 text-slate-700">Your CPS ({isSelfEmployed ? 'min. 8%' : '8%'})</td>
                  <td className="px-4 py-2 text-right text-slate-600">{fmt(isSelfEmployed ? selfEmployedMandatory : employeeContrib)}</td>
                  <td className="px-4 py-2 text-right text-slate-600">{fmt((isSelfEmployed ? selfEmployedMandatory : employeeContrib) * 12)}</td>
                </tr>
                {!isSelfEmployed && (
                  <tr className="border-t border-slate-100">
                    <td className="px-4 py-2 text-slate-700">Employer CPS (10%)</td>
                    <td className="px-4 py-2 text-right text-slate-600">{fmt(employerContrib)}</td>
                    <td className="px-4 py-2 text-right text-slate-600">{fmt(employerContrib * 12)}</td>
                  </tr>
                )}
                {voluntaryMonthly > 0 && (
                  <tr className="border-t border-slate-100">
                    <td className="px-4 py-2 text-slate-700">
                      Voluntary Contribution
                      <Badge className="ml-2 bg-purple-100 text-purple-700 text-xs">Tax-deductible</Badge>
                    </td>
                    <td className="px-4 py-2 text-right text-slate-600">{fmt(voluntaryMonthly)}</td>
                    <td className="px-4 py-2 text-right text-slate-600">{fmt(voluntaryAnnual)}</td>
                  </tr>
                )}
                <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold">
                  <td className="px-4 py-2">Total Pension Contributions</td>
                  <td className="px-4 py-2 text-right text-emerald-700">{fmt(totalMonthly)}</td>
                  <td className="px-4 py-2 text-right text-emerald-700">{fmt(totalAnnual)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {voluntaryMonthly > 0 && (
            <div className="bg-purple-50 border border-purple-100 rounded-lg p-4 space-y-1">
              <p className="text-sm font-semibold text-purple-800">Estimated Tax Saving from Voluntary Contribution</p>
              <p className="text-2xl font-bold text-purple-700">{fmt(taxSavingOnVoluntary)} <span className="text-sm font-normal">per year</span></p>
              <p className="text-xs text-purple-600">Estimated at 15% tax rate on ₦{voluntaryAnnual.toLocaleString()} voluntary contributions. Actual saving depends on your tax bracket.</p>
            </div>
          )}
        </>
      )}

      <div className="flex gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p>Based on the <strong>Pension Reform Act 2014</strong> and <strong>NTA 2025</strong>. Employed: 8% employee + 10% employer mandatory CPS. Self-employed: minimum 8% of monthly income, fully self-funded. Voluntary Additional Contributions (VAC) are tax-deductible under NTA 2025.</p>
      </div>
    </div>
  );
}