import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Search, ExternalLink, Linkedin, ShieldCheck, BriefcaseBusiness, ChevronDown, Globe2 } from 'lucide-react';
import ConsultantRequestModal from '../components/consultants/ConsultantRequestModal';
import { useCountry } from '@/hooks/useCountry';
import { CONSULTANT_FIELDS } from '@/lib/consultantFields';

export default function ConsultantDirectory() {
  const [search, setSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('All');
  const [requestingConsultant, setRequestingConsultant] = useState(null);
  const [country, setCountry, jurisdictions, , countryInfo] = useCountry();

  const { data: consultants = [] } = useQuery({
    queryKey: ['consultants', country],
    queryFn: () => base44.entities.ConsultantProfile.filter({
      status: 'active',
      country_code: country
    }, '-approved_at'),
  });

  React.useEffect(() => setSelectedSpec('All'), [country]);

  const filtered = consultants.filter(c => {
    const matchSearch = !search || 
      c.full_name.toLowerCase().includes(search.toLowerCase()) ||
      c.location?.toLowerCase().includes(search.toLowerCase()) ||
      c.bio?.toLowerCase().includes(search.toLowerCase());
    const matchSpec = selectedSpec === 'All' || (c.specializations || []).includes(selectedSpec);
    return matchSearch && matchSpec;
  });

  return (
    <div className="space-y-8 pb-20 md:pb-0">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="premium-label">Consultant directory</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Find an approved consultant.</h1>
          <p className="mt-3 leading-7 text-muted-foreground">Browse approved consultants by country, field and location, then send a consultation request.</p>
        </div>
        <label className="relative inline-flex w-fit items-center rounded-xl border border-border bg-card shadow-sm">
          <span className="sr-only">Change consultant jurisdiction</span>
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

      <div className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-accent/55 p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div><p className="text-sm font-semibold">Approved for listing, not endorsed</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Every displayed profile has passed the TaxSense application review for {countryInfo?.name || 'this jurisdiction'}. Approval permits directory access; it is not a professional recommendation or guarantee. Perform your own checks and choose any suitably qualified adviser, including consultants not listed here.</p></div>
      </div>

      <section className="premium-card space-y-4 p-4">
        <div>
          <p className="text-sm font-bold">Choose a field</p>
          <p className="mt-1 text-xs text-muted-foreground">Choose a tax, accounting or audit field to see approved consultants who provide that service.</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="tablist" aria-label="Consultant fields">
          {['All fields', ...CONSULTANT_FIELDS].map(field => {
            const value = field === 'All fields' ? 'All' : field;
            const selected = selectedSpec === value;
            const needsFullMobileRow = field.length > 22;
            const count = value === 'All'
              ? consultants.length
              : consultants.filter(consultant => (consultant.specializations || []).includes(value)).length;
            return (
              <button key={field} role="tab" aria-selected={selected} onClick={() => setSelectedSpec(value)}
                className={`inline-flex min-h-11 items-center justify-center rounded-2xl border px-2.5 py-2 text-center text-xs font-semibold leading-4 sm:min-h-0 sm:rounded-full sm:px-3.5 sm:text-sm ${
                  needsFullMobileRow ? 'col-span-2 sm:col-auto' : ''
                } ${
                  selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:border-primary/50'
                }`}>
                <span>{field}</span>
                <span className={`ml-1 shrink-0 ${selected ? 'text-primary-foreground/85' : 'text-muted-foreground'}`}>({count})</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="premium-card p-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={`Search approved consultants in ${countryInfo?.name || 'this jurisdiction'}`}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="h-11 rounded-xl border-0 bg-muted/70 pl-10 shadow-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="premium-card border-dashed p-12 text-center shadow-none">
          <BriefcaseBusiness className="mx-auto h-8 w-8 text-primary" />
          <h2 className="mt-4 text-lg font-bold">No approved consultants found</h2>
          <p className="mt-2 text-muted-foreground">There are currently no approved {selectedSpec === 'All' ? '' : `${selectedSpec} `}consultants matching your search in {countryInfo?.name || 'this jurisdiction'}.</p>
          <button onClick={() => { setSelectedSpec('All'); setSearch(''); }} className="gov-link mt-4 font-semibold">Clear filters</button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(consultant => (
            <Card key={consultant.id} className="premium-card flex flex-col gap-5 p-6 transition-all hover:-translate-y-1 hover:border-primary/25">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
                  {consultant.full_name.split(' ').slice(0, 2).map(name => name[0]).join('').toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2"><h3 className="truncate text-lg font-semibold">{consultant.full_name}</h3><ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Approved consultant" /></div>
                  <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />{consultant.location}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-primary">Approved for {countryInfo?.name || country}</p>
                </div>
                {consultant.years_experience > 0 && (
                  <div className="rounded-lg bg-accent px-2.5 py-2 text-center">
                    <p className="text-sm font-semibold text-accent-foreground">{consultant.years_experience}</p>
                    <p className="text-[10px] text-muted-foreground">years</p>
                  </div>
                )}
              </div>

              {consultant.certifications && (
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">{consultant.certifications}</p>
              )}

              <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{consultant.bio}</p>

              <div className="flex flex-wrap gap-1">
                {(consultant.specializations || []).slice(0, 3).map(spec => (
                  <Badge key={spec} variant="secondary" className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                    {spec}
                  </Badge>
                ))}
                {(consultant.specializations || []).length > 3 && (
                  <Badge variant="secondary" className="rounded-full bg-muted text-[11px] text-muted-foreground">
                    +{consultant.specializations.length - 3} more
                  </Badge>
                )}
              </div>

              <div className="mt-auto flex items-center gap-2 border-t border-border pt-4">
                <Button
                  onClick={() => setRequestingConsultant(consultant)}
                  className="h-10 flex-1 rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Request consultation
                </Button>
                <div className="flex gap-1">
                  {consultant.linkedin && (
                    <a href={consultant.linkedin} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl">
                        <Linkedin className="h-4 w-4" />
                      </Button>
                    </a>
                  )}
                  {consultant.website && (
                    <a href={consultant.website} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {requestingConsultant && (
        <ConsultantRequestModal
          consultant={requestingConsultant}
          onClose={() => setRequestingConsultant(null)}
        />
      )}
    </div>
  );
}
