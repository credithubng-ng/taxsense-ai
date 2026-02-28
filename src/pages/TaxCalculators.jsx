import React, { useState } from 'react';
import { Calculator, Users, ShoppingCart, Building2, ChevronRight, PiggyBank, ClipboardList } from 'lucide-react';
import PAYECalculator from '@/components/calculators/PAYECalculator';
import VATCalculator from '@/components/calculators/VATCalculator';
import CITCalculator from '@/components/calculators/CITCalculator';
import PensionCalculator from '@/components/calculators/PensionCalculator';
import SelfAssessmentCalculator from '@/components/calculators/SelfAssessmentCalculator';

const CALCULATORS = [
  {
    id: 'paye',
    label: 'PAYE Calculator',
    icon: Users,
    description: 'Personal Income Tax for employees',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    component: PAYECalculator,
  },
  {
    id: 'vat',
    label: 'VAT Calculator',
    icon: ShoppingCart,
    description: 'Value Added Tax on goods & services',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    component: VATCalculator,
  },
  {
    id: 'cit',
    label: 'CIT Calculator',
    icon: Building2,
    description: 'Companies Income Tax + Development Levy',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    component: CITCalculator,
  },
  {
    id: 'pension',
    label: 'Pension Calculator',
    icon: PiggyBank,
    description: 'CPS mandatory + voluntary contributions',
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    component: PensionCalculator,
  },
  {
    id: 'selfassessment',
    label: 'Self Assessment',
    icon: ClipboardList,
    description: 'Annual tax filing for multiple income sources',
    color: 'text-rose-600',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    component: SelfAssessmentCalculator,
  },
];

export default function TaxCalculators() {
  const [active, setActive] = useState('paye');
  const current = CALCULATORS.find(c => c.id === active);
  const ActiveComponent = current?.component;
  const panelRef = React.useRef(null);

  const handleSelect = (id) => {
    setActive(id);
    // On mobile, scroll to the calculator panel
    if (window.innerWidth < 640) {
      setTimeout(() => {
        panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <Calculator className="w-6 h-6 text-emerald-600" />
          <h1 className="text-2xl font-bold text-slate-900">Tax Calculators</h1>
        </div>
        <p className="text-slate-500 text-sm ml-9">Real-time calculations based on the <strong>Nigeria Tax Act 2025</strong></p>
      </div>

      {/* Tab Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {CALCULATORS.map(calc => {
          const Icon = calc.icon;
          const isActive = active === calc.id;
          return (
            <button
              key={calc.id}
              onClick={() => handleSelect(calc.id)}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                isActive
                  ? `${calc.bg} ${calc.border} shadow-sm`
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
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