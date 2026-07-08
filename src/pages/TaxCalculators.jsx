import React, { useState } from 'react';
import { Calculator, Users, ShoppingCart, Building2, ChevronRight, PiggyBank, ClipboardList, Shield } from 'lucide-react';
import PAYECalculator from '@/components/calculators/PAYECalculator';
import VATCalculator from '@/components/calculators/VATCalculator';
import CITCalculator from '@/components/calculators/CITCalculator';
import PensionCalculator from '@/components/calculators/PensionCalculator';
import SelfAssessmentCalculator from '@/components/calculators/SelfAssessmentCalculator';
import UKIncomeTaxCalculator from '@/components/calculators/uk/UKIncomeTaxCalculator';
import UKNICCalculator from '@/components/calculators/uk/UKNICCalculator';
import UKVATCalculator from '@/components/calculators/uk/UKVATCalculator';
import UKCITCalculator from '@/components/calculators/uk/UKCITCalculator';
import { useCountry, COUNTRIES } from '@/hooks/useCountry';

const NG_CALCULATORS = [
  { id: 'paye', label: 'PAYE Calculator', icon: Users, description: 'Personal Income Tax for employees', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', component: PAYECalculator },
  { id: 'vat', label: 'VAT Calculator', icon: ShoppingCart, description: 'Value Added Tax on goods & services', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', component: VATCalculator },
  { id: 'cit', label: 'CIT Calculator', icon: Building2, description: 'Companies Income Tax + Development Levy', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200', component: CITCalculator },
  { id: 'selfassessment', label: 'Self Assessment', icon: ClipboardList, description: 'Annual tax filing for multiple income sources', color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-200', component: SelfAssessmentCalculator },
  { id: 'pension', label: 'Pension Calculator', icon: PiggyBank, description: 'CPS mandatory + voluntary contributions', color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200', component: PensionCalculator },
];

const UK_CALCULATORS = [
  { id: 'uk_income', label: 'Income Tax (PAYE)', icon: Users, description: 'Personal income tax for employees', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', component: UKIncomeTaxCalculator },
  { id: 'uk_nic', label: 'National Insurance', icon: Shield, description: 'Class 1 employee NICs', color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200', component: UKNICCalculator },
  { id: 'uk_vat', label: 'VAT Calculator', icon: ShoppingCart, description: 'VAT at 20% / 5% / 0%', color: 'text-cyan-600', bg: 'bg-cyan-50', border: 'border-cyan-200', component: UKVATCalculator },
  { id: 'uk_cit', label: 'Corporation Tax', icon: Building2, description: 'CT with small profits & marginal relief', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200', component: UKCITCalculator },
];

export default function TaxCalculators() {
  const [country, setCountry] = useCountry();
  const calculators = country === 'UK' ? UK_CALCULATORS : NG_CALCULATORS;
  const countryInfo = COUNTRIES[country];

  const [active, setActive] = useState(calculators[0].id);
  const current = calculators.find(c => c.id === active) || calculators[0];
  const ActiveComponent = current?.component;
  const panelRef = React.useRef(null);

  // Reset active calculator when country changes
  React.useEffect(() => { setActive(calculators[0].id); }, [country]);

  const handleSelect = (id) => {
    setActive(id);
    if (window.innerWidth < 640) {
      setTimeout(() => { panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <Calculator className="w-6 h-6 text-emerald-600" />
          <h1 className="text-2xl font-bold text-slate-900">Tax Calculators</h1>
        </div>
        <p className="text-slate-500 text-sm ml-9">Real-time calculations based on the <strong>{countryInfo.law}</strong></p>
      </div>

      {/* Country Toggle */}
      <div className="flex items-center gap-3 bg-white rounded-xl border border-slate-200 p-2 shadow-sm">
        <span className="text-xs font-semibold text-slate-500 px-2">Country:</span>
        {Object.values(COUNTRIES).map(c => (
          <button key={c.code} onClick={() => setCountry(c.code)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
              country === c.code ? `${c.code === 'UK' ? 'bg-blue-600' : 'bg-emerald-600'} text-white` : 'text-slate-600 hover:bg-slate-50'
            }`}>
            <span className="text-lg">{c.flag}</span>
            <span>{c.name}</span>
          </button>
        ))}
      </div>

      {/* Tab Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {calculators.map(calc => {
          const Icon = calc.icon;
          const isActive = active === calc.id;
          return (
            <button key={calc.id} onClick={() => handleSelect(calc.id)}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                isActive ? `${calc.bg} ${calc.border} shadow-sm` : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}>
              <div className={`p-2 rounded-lg ${isActive ? calc.bg : 'bg-slate-100'}`}>
                <Icon className={`w-5 h-5 ${isActive ? calc.color : 'text-slate-500'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm ${isActive ? 'text-slate-900' : 'text-slate-700'}`}>{calc.label}</p>
                <p className="text-xs text-slate-500 truncate">{calc.description}</p>
              </div>
              {isActive && <ChevronRight className={`w-4 h-4 shrink-0 ${calc.color}`} />}
            </button>
          );
        })}
      </div>

      {/* Calculator Panel */}
      <div ref={panelRef} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
          {current && <current.icon className={`w-5 h-5 ${current.color}`} />}
          <div>
            <h2 className="text-lg font-bold text-slate-900">{current?.label}</h2>
            <p className="text-xs text-slate-500">{current?.description}</p>
          </div>
        </div>
        {ActiveComponent && <ActiveComponent />}
      </div>
    </div>
  );
}