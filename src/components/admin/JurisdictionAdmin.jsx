import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { BookOpenCheck, Globe2, Plus } from 'lucide-react';
import { toast } from 'sonner';

const blankJurisdiction = {
  code: '', name: '', flag: '', currency_code: '', law_label: '',
  tax_authority_name: '', locale_regions: '', time_zones: '',
  official_source_urls: '', status: 'draft'
};
const blankLaw = {
  jurisdiction_code: '', title: '', tax_period: '', effective_from: '',
  effective_to: '', source_urls: '', approved_summary: '', status: 'draft'
};
const lines = value => String(value || '').split(/\r?\n|,/).map(item => item.trim()).filter(Boolean);

export default function JurisdictionAdmin() {
  const queryClient = useQueryClient();
  const [jurisdictionForm, setJurisdictionForm] = useState(blankJurisdiction);
  const [lawForm, setLawForm] = useState(blankLaw);

  const { data: jurisdictions = [] } = useQuery({
    queryKey: ['adminJurisdictions'],
    queryFn: () => base44.entities.Jurisdiction.list('name'),
  });
  const { data: lawVersions = [] } = useQuery({
    queryKey: ['adminTaxLawVersions'],
    queryFn: () => base44.entities.TaxLawVersion.list('-effective_from'),
  });

  const saveJurisdiction = useMutation({
    mutationFn: () => base44.functions.invoke('manageJurisdiction', {
      ...jurisdictionForm,
      locale_regions: lines(jurisdictionForm.locale_regions),
      time_zones: lines(jurisdictionForm.time_zones),
      official_source_urls: lines(jurisdictionForm.official_source_urls),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminJurisdictions'] });
      setJurisdictionForm(blankJurisdiction);
      toast.success('Jurisdiction saved');
    },
    onError: error => toast.error(error?.response?.data?.error || error?.message || 'Unable to save jurisdiction'),
  });

  const saveLaw = useMutation({
    mutationFn: () => base44.functions.invoke('manageTaxLawVersion', {
      ...lawForm,
      source_urls: lines(lawForm.source_urls),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminTaxLawVersions'] });
      setLawForm(blankLaw);
      toast.success(lawForm.status === 'published' ? 'Approved tax-law version published' : 'Tax-law draft saved');
    },
    onError: error => toast.error(error?.response?.data?.error || error?.message || 'Unable to save tax-law version'),
  });
  const checkSources = useMutation({
    mutationFn: code => base44.functions.invoke('checkJurisdictionSources', { jurisdiction_code: code }),
    onSuccess: result => {
      const changes = (result?.results || []).filter(item => item.changed).length;
      toast.success(changes ? `${changes} official source change(s) require review` : 'Official sources checked; no change detected');
    },
    onError: error => toast.error(error?.response?.data?.error || error?.message || 'Unable to check official sources'),
  });

  const editJurisdiction = item => setJurisdictionForm({
    ...blankJurisdiction,
    ...item,
    locale_regions: (item.locale_regions || []).join(', '),
    time_zones: (item.time_zones || []).join('\n'),
    official_source_urls: (item.official_source_urls || []).join('\n'),
  });
  const editLaw = item => setLawForm({
    ...blankLaw,
    ...item,
    source_urls: (item.source_urls || []).join('\n'),
  });

  return (
    <div className="space-y-8">
      <div className="border-l-[5px] border-[#1d70b8] bg-white p-5">
        <h2 className="text-xl font-bold">Jurisdictions and approved tax law</h2>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">
          Add any jurisdiction without changing application code. A jurisdiction may be activated for location and consultant services, but AI tax context is published only from a reviewed tax-law version with official sources and an effective date.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="rounded-none p-5">
          <div className="flex items-center gap-3"><Globe2 className="h-5 w-5 text-[#1d70b8]" /><h3 className="text-lg font-bold">Add or update jurisdiction</h3></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Code<Input value={jurisdictionForm.code} onChange={event => setJurisdictionForm(form => ({ ...form, code: event.target.value.toUpperCase() }))} placeholder="ZA" className="mt-2" /></label>
            <label className="text-sm font-semibold">Name<Input value={jurisdictionForm.name} onChange={event => setJurisdictionForm(form => ({ ...form, name: event.target.value }))} placeholder="South Africa" className="mt-2" /></label>
            <label className="text-sm font-semibold">Flag or symbol<Input value={jurisdictionForm.flag} onChange={event => setJurisdictionForm(form => ({ ...form, flag: event.target.value }))} placeholder="🇿🇦" className="mt-2" /></label>
            <label className="text-sm font-semibold">Currency code<Input value={jurisdictionForm.currency_code} onChange={event => setJurisdictionForm(form => ({ ...form, currency_code: event.target.value.toUpperCase() }))} placeholder="ZAR" className="mt-2" /></label>
            <label className="text-sm font-semibold sm:col-span-2">Tax authority<Input value={jurisdictionForm.tax_authority_name} onChange={event => setJurisdictionForm(form => ({ ...form, tax_authority_name: event.target.value }))} placeholder="Official revenue authority" className="mt-2" /></label>
            <label className="text-sm font-semibold sm:col-span-2">Current law label<Input value={jurisdictionForm.law_label} onChange={event => setJurisdictionForm(form => ({ ...form, law_label: event.target.value }))} placeholder="Primary legislation and applicable tax period" className="mt-2" /></label>
            <label className="text-sm font-semibold">Locale region codes<Textarea value={jurisdictionForm.locale_regions} onChange={event => setJurisdictionForm(form => ({ ...form, locale_regions: event.target.value }))} placeholder="ZA" className="mt-2" /></label>
            <label className="text-sm font-semibold">IANA time zones<Textarea value={jurisdictionForm.time_zones} onChange={event => setJurisdictionForm(form => ({ ...form, time_zones: event.target.value }))} placeholder="Africa/Johannesburg" className="mt-2" /></label>
            <label className="text-sm font-semibold sm:col-span-2">Official HTTPS source URLs, one per line<Textarea value={jurisdictionForm.official_source_urls} onChange={event => setJurisdictionForm(form => ({ ...form, official_source_urls: event.target.value }))} placeholder="https://www.example.gov/tax" className="mt-2 min-h-24" /></label>
            <label className="text-sm font-semibold">Status<select value={jurisdictionForm.status} onChange={event => setJurisdictionForm(form => ({ ...form, status: event.target.value }))} className="mt-2 block w-full border-2 border-slate-500 bg-white p-2.5"><option value="draft">Draft</option><option value="active">Active</option><option value="suspended">Suspended</option></select></label>
          </div>
          <Button onClick={() => saveJurisdiction.mutate()} disabled={saveJurisdiction.isPending} className="mt-5 rounded-none bg-[#00703c]"><Plus className="mr-2 h-4 w-4" />Save jurisdiction</Button>
        </Card>

        <Card className="rounded-none p-5">
          <div className="flex items-center gap-3"><BookOpenCheck className="h-5 w-5 text-[#1d70b8]" /><h3 className="text-lg font-bold">Add reviewed tax-law version</h3></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold sm:col-span-2">Jurisdiction<select value={lawForm.jurisdiction_code} onChange={event => setLawForm(form => ({ ...form, jurisdiction_code: event.target.value }))} className="mt-2 block w-full border-2 border-slate-500 bg-white p-2.5"><option value="">Choose jurisdiction</option>{jurisdictions.map(item => <option key={item.code} value={item.code}>{item.flag} {item.name}</option>)}</select></label>
            <label className="text-sm font-semibold sm:col-span-2">Version title<Input value={lawForm.title} onChange={event => setLawForm(form => ({ ...form, title: event.target.value }))} placeholder="Finance Act and published rates" className="mt-2" /></label>
            <label className="text-sm font-semibold">Tax period<Input value={lawForm.tax_period} onChange={event => setLawForm(form => ({ ...form, tax_period: event.target.value }))} placeholder="2026/27" className="mt-2" /></label>
            <label className="text-sm font-semibold">Effective from<Input type="date" value={lawForm.effective_from} onChange={event => setLawForm(form => ({ ...form, effective_from: event.target.value }))} className="mt-2" /></label>
            <label className="text-sm font-semibold">Effective to (optional)<Input type="date" value={lawForm.effective_to} onChange={event => setLawForm(form => ({ ...form, effective_to: event.target.value }))} className="mt-2" /></label>
            <label className="text-sm font-semibold">Status<select value={lawForm.status} onChange={event => setLawForm(form => ({ ...form, status: event.target.value }))} className="mt-2 block w-full border-2 border-slate-500 bg-white p-2.5"><option value="draft">Draft</option><option value="published">Publish approved version</option><option value="superseded">Superseded</option></select></label>
            <label className="text-sm font-semibold sm:col-span-2">Official HTTPS sources, one per line<Textarea value={lawForm.source_urls} onChange={event => setLawForm(form => ({ ...form, source_urls: event.target.value }))} className="mt-2 min-h-24" /></label>
            <label className="text-sm font-semibold sm:col-span-2">Reviewed rule summary for AI context<Textarea value={lawForm.approved_summary} onChange={event => setLawForm(form => ({ ...form, approved_summary: event.target.value }))} placeholder="Record approved rates, thresholds, scope, exceptions and citations. Do not paste unreviewed AI output." className="mt-2 min-h-48" /></label>
          </div>
          <Button onClick={() => saveLaw.mutate()} disabled={saveLaw.isPending} className="mt-5 rounded-none bg-[#00703c]"><BookOpenCheck className="mr-2 h-4 w-4" />{lawForm.status === 'published' ? 'Publish approved version' : 'Save version'}</Button>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section><h3 className="mb-3 text-lg font-bold">Configured jurisdictions</h3><div className="space-y-3">{jurisdictions.map(item => <div key={item.id} className="flex items-center gap-2 border border-slate-300 bg-white p-3"><button onClick={() => editJurisdiction(item)} className="min-w-0 flex-1 p-1 text-left"><span className="font-bold">{item.flag} {item.name}</span><Badge className="ml-3" variant="outline">{item.status}</Badge><span className="mt-1 block text-sm text-slate-600">{item.code} · {item.currency_code}</span></button><Button variant="outline" size="sm" onClick={() => checkSources.mutate(item.code)} disabled={checkSources.isPending}>Check sources</Button></div>)}</div></section>
        <section><h3 className="mb-3 text-lg font-bold">Tax-law versions</h3><div className="space-y-3">{lawVersions.map(item => <button key={item.id} onClick={() => editLaw(item)} className="w-full border border-slate-300 bg-white p-4 text-left"><span className="font-bold">{item.title}</span><Badge className="ml-3" variant="outline">{item.status}</Badge><span className="mt-1 block text-sm text-slate-600">{item.jurisdiction_code} · {item.tax_period} · effective {item.effective_from}</span></button>)}</div></section>
      </div>
    </div>
  );
}
