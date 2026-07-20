import React, { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Info } from 'lucide-react';

// UK 2025/26 Class 1 Employee National Insurance
const PRIMARY_THRESHOLD = 12570;  // £12,570/yr — no NI below this
const UPPER_EARNINGS_LIMIT = 50270; // £50,270/yr
const MAIN_RATE = 0.08;   // 8% between PT and UEL
const ADDITIONAL_RATE = 0.02; // 2% above UEL

const fmt = (n) => "£" + Number(n).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInput = (val) => { const num = val.replace(/,/g, '').replace(/[^0-9.]/g, ''); const parts = num.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return parts.slice(0, 2).join('.'); };

export default function UKNICCalculator() {
  const [gross, setGross] = useState('');
  const [frequency, setFrequency] = useState('annual');
  const [pension, setPension] = useState('');

  const annual = useMemo(() => {
    const val = parseFloat(gross.replace(/,/g, '')) || 0;
    return frequency === 'monthly' ? val * 12 : val;
  }, [gross, frequency]);

  // Under a net pay arrangement (most workplace pensions), pension contributions
  // reduce earnings before NIC is calculated. Under relief at source, they do not.
  const pensionAnnual = parseFloat(pension.replace(/,/g, '')) || 0;
  const nicableEarnings = Math.max(0, annual - pensionAnnual);

  const mainBand = Math.min(Math.max(0, nicableEarnings - PRIMARY_THRESHOLD), UPPER_EARNINGS_LIMIT - PRIMARY_THRESHOLD);
  const additionalBand = Math.max(0, nicableEarnings - UPPER_EARNINGS_LIMIT);
  const mainNI = mainBand * MAIN_RATE;
  const additionalNI = additionalBand * ADDITIONAL_RATE;
  const totalNI = mainNI + additionalNI;
  const monthly = totalNI / 12;
  const effective = annual > 0 ? (totalNI / annual) * 100 : 0;
  const netAnnual = annual - pensionAnnual - totalNI;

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
        <div className="space-y-1">
          <Label className="text-xs">Pension Contribution <span className="text-slate-400 font-normal">(annual, optional — net pay arrangement)</span></Label>
          <div className="relative max-w-xs">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">£</span>
            <Input className="pl-7 h-9" placeholder="0.00" value={pension} onChange={e => setPension(fmtInput(e.target.value))} />
          </div>
          <p className="text-xs text-slate-500">Under a net pay arrangement, pension contributions reduce the earnings NIC is charged on. Under relief at source, NIC is unchanged.</p>
        </div>
      )}

      {annual > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Annual NI", value: fmt(totalNI), color: "bg-red-50 border-red-100 text-red-700" },
              { label: "Monthly NI", value: fmt(monthly), color: "bg-orange-50 border-orange-100 text-orange-700" },
              { label: "Effective Rate", value: `${effective.toFixed(1)}%`, color: "bg-blue-50 border-blue-100 text-blue-700" },
              { label: "Net (after NI)", value: fmt(netAnnual), color: "bg-emerald-50 border-emerald-100 text-emerald-700" },
            ].map(({ label, value, color }) => (
              <div key={label} className={`rounded-lg border p-3 ${color}`}>
                <p className="text-xs font-medium opacity-70">{label}</p>
                <p className="text-base font-bold mt-1">{value}</p>
              </div>
            ))}
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">NI Band Breakdown</p>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold">Band</th>
                    <th className="px-4 py-2 text-right font-semibold">Earnings</th>
                    <th className="px-4 py-2 text-right font-semibold">Rate</th>
                    <th className="px-4 py-2 text-right font-semibold">NI Due</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-2 text-slate-700">Below Primary Threshold</td>
                    <td className="px-4 py-2 text-right text-slate-600">{fmt(Math.min(nicableEarnings, PRIMARY_THRESHOLD))}</td>
                    <td className="px-4 py-2 text-right"><Badge variant="secondary" className="bg-emerald-100 text-emerald-700">0%</Badge></td>
                    <td className="px-4 py-2 text-right font-medium text-slate-500">£0.00</td>
                  </tr>
                  <tr className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-2 text-slate-700">Primary Threshold → UEL</td>
                    <td className="px-4 py-2 text-right text-slate-600">{fmt(mainBand)}</td>
                    <td className="px-4 py-2 text-right"><Badge variant="outline">8%</Badge></td>
                    <td className="px-4 py-2 text-right font-medium text-red-600">{fmt(mainNI)}</td>
                  </tr>
                  {additionalBand > 0 && (
                    <tr className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-2 text-slate-700">Above UEL</td>
                      <td className="px-4 py-2 text-right text-slate-600">{fmt(additionalBand)}</td>
                      <td className="px-4 py-2 text-right"><Badge variant="outline">2%</Badge></td>
                      <td className="px-4 py-2 text-right font-medium text-red-600">{fmt(additionalNI)}</td>
                    </tr>
                  )}
                  <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold">
                    <td className="px-4 py-2" colSpan={3}>Total National Insurance (Employee)</td>
                    <td className="px-4 py-2 text-right text-red-700">{fmt(totalNI)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <div className="flex gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p>Based on <strong>HMRC Class 1 employee NICs for 2025/26</strong>. No contributions below the Primary Threshold (£12,570/yr). 8% on earnings between £12,570 and £50,270, then 2% above £50,270. Pension contributions under a net pay arrangement reduce NICable earnings (relief at source does not). Employer contributions are not included.</p>
      </div>
    </div>
  );
}