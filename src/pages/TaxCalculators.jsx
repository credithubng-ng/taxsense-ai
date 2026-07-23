import React, { useState } from 'react';
import {
  Building2, Calculator, ChevronDown, ChevronRight, ClipboardList, Globe2,
  Info, PiggyBank, Shield, ShoppingCart, Users
} from 'lucide-react';
import PAYECalculator from '@/components/calculators/PAYECalculator';
import VATCalculator from '@/components/calculators/VATCalculator';
import CITCalculator from '@/components/calculators/CITCalculator';
import PensionCalculator from '@/components/calculators/PensionCalculator';
import SelfAssessmentCalculator from '@/components/calculators/SelfAssessmentCalculator';
import UKIncomeTaxCalculator from '@/components/calculators/uk/UKIncomeTaxCalculator';
import UKNICCalculator from '@/components/calculators/uk/UKNICCalculator';
import UKVATCalculator from '@/components/calculators/uk/UKVATCalculator';
import UKCITCalculator from '@/components/calculators/uk/UKCITCalculator';
import { useCountry } from '@/hooks/useCountry';

const NG_CALCULATORS = [
  { id: 'paye', label: 'PAYE', icon: Users, description: 'Employment income estimate', component: PAYECalculator },
  { id: 'vat', label: 'VAT', icon: ShoppingCart, description: 'Add or extract VAT', component: VATCalculator },
  { id: 'cit', label: 'Company tax', icon: Building2, description: 'CIT and development levy', component: CITCalculator },
  { id: 'selfassessment', label: 'Self-assessment', icon: ClipboardList, description: 'Multiple income sources', component: SelfAssessmentCalculator },
  { id: 'pension', label: 'Pension', icon: PiggyBank, description: 'Contribution planning', component: PensionCalculator },
];

const UK_CALCULATORS = [
  { id: 'uk_income', label: 'Income tax', icon: Users, description: 'Employment income estimate', component: UKIncomeTaxCalculator },
  { id: 'uk_nic', label: 'National Insurance', icon: Shield, description: 'Class 1 employee NICs', component: UKNICCalculator },
  { id: 'uk_vat', label: 'VAT', icon: ShoppingCart, description: 'Standard and reduced rates', component: UKVATCalculator },
  { id: 'uk_cit', label: 'Corporation tax', icon: Building2, description: 'Profit-based estimate', component: UKCITCalculator },
];

export default function TaxCalculators() {
  const [country, setCountry, jurisdictions, , countryInfo] = useCountry();
  const calculatorSets = { NG: NG_CALCULATORS, UK: UK_CALCULATORS };
  const calculators = calculatorSets[country] || [];
  const [active, setActive] = useState(calculators[0]?.id || '');
  const panelRef = React.useRef(null);

  React.useEffect(() => setActive(calculators[0]?.id || ''), [country]);

  const current = calculators.find(c => c.id === active) || calculators[0];
  const ActiveComponent = current?.component;

  const handleSelect = id => {
    setActive(id);
    if (window.innerWidth < 640) setTimeout(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  return (
    <div className="space-y-8 pb-20 md:pb-0">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="premium-label">Calculation workspace</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Understand how your estimate is built.</h1>
          <p className="mt-3 leading-7 text-muted-foreground">
            Choose a calculator, enter your details and review the assumptions and breakdown before making a decision.
          </p>
        </div>
        <label className="relative inline-flex w-fit items-center rounded-xl border border-border bg-card shadow-sm">
          <span className="sr-only">Change calculation jurisdiction</span>
          <Globe2 className="pointer-events-none absolute left-3 h-4 w-4 text-primary" />
          <select
            value={country}
            onChange={event => setCountry(event.target.value)}
            className="appearance-none rounded-xl border-0 bg-transparent py-3 pl-10 pr-10 text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {jurisdictions.map(item => (
              <option key={item.code} value={item.code}>{item.flag} {item.name}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-muted-foreground" />
        </label>
      </div>

      <div className="rounded-2xl border border-primary/15 bg-accent/55 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-semibold">{countryInfo?.name || 'Selected jurisdiction'} calculation context</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {countryInfo?.law ? `Estimates currently reference ${countryInfo.law}. ` : ''}
              TaxSense is an information guide, not a qualified professional adviser. Confirm the applicable rules and obtain independent professional advice before acting.
            </p>
          </div>
        </div>
        <span className="mt-3 inline-block rounded-full bg-card px-3 py-1.5 text-[11px] font-semibold text-muted-foreground sm:mt-0">Estimate only</span>
      </div>

      {calculators.length === 0 ? (
        <div className="premium-card border-dashed p-8 text-center sm:p-12">
          <Calculator className="mx-auto h-9 w-9 text-primary" />
          <h2 className="mt-4 text-xl font-semibold">Calculators are not yet published for {countryInfo?.name}</h2>
          <p className="mx-auto mt-3 max-w-xl leading-7 text-muted-foreground">
            This jurisdiction is available for location and consultant services, but calculation tools will remain unavailable until reviewed tax rules and calculator logic have been approved.
          </p>
        </div>
      ) : (
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside>
          <p className="premium-label mb-3 px-1">Choose calculator</p>
          <div className="space-y-2">
            {calculators.map(calc => {
              const Icon = calc.icon;
              const selected = current.id === calc.id;
              return (
                <button key={calc.id} onClick={() => handleSelect(calc.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                    selected ? 'border-primary bg-primary text-primary-foreground shadow-lg' : 'border-border bg-card hover:border-primary/30'
                  }`}>
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${selected ? 'bg-primary-foreground/10' : 'bg-accent text-accent-foreground'}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{calc.label}</span>
                    <span className={`mt-0.5 block truncate text-xs font-medium ${selected ? 'text-primary-foreground/90' : 'text-muted-foreground'}`}>{calc.description}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 opacity-80" />
                </button>
              );
            })}
          </div>
        </aside>

        <section ref={panelRef} className="premium-card overflow-hidden">
          <div className="border-b border-border bg-card px-5 py-5 sm:px-7">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-foreground"><current.icon className="h-4 w-4" /></span>
              <div><h2 className="text-lg font-semibold">{current.label}</h2><p className="mt-0.5 text-xs text-muted-foreground">{current.description}</p></div>
            </div>
          </div>
          <div className="bg-card p-5 sm:p-7">
            <ActiveComponent />
          </div>
        </section>
      </div>
      )}
    </div>
  );
}
