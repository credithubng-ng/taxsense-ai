import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Search, ExternalLink, Linkedin, ShieldCheck, SlidersHorizontal, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ConsultantRequestModal from '../components/consultants/ConsultantRequestModal';

export default function ConsultantDirectory() {
  const [search, setSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('All');
  const [requestingConsultant, setRequestingConsultant] = useState(null);

  const { data: consultants = [] } = useQuery({
    queryKey: ['consultants'],
    queryFn: () => base44.entities.ConsultantProfile.filter({ status: 'active' }, '-approved_at'),
  });

  const allSpecs = ['All', ...Array.from(new Set(consultants.flatMap(c => c.specializations || [])))];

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
        <div>
          <p className="premium-label">Professional support</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Find the right tax expert.</h1>
          <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">Browse approved professionals by expertise and location, then send a structured consultation request.</p>
        </div>
        <Link to={createPageUrl('ConsultantApply')}>
          <Button variant="outline" className="h-11 rounded-xl border-border bg-card px-5 font-semibold hover:bg-accent">
            Apply to join <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-accent/55 p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div><p className="text-sm font-semibold">A directory, not a recommendation</p><p className="mt-1 text-xs leading-5 text-muted-foreground">TaxSense reviews submitted information before publication but does not guarantee or professionally endorse a consultant. Perform your own checks and choose any suitably qualified adviser—you are not limited to those listed here.</p></div>
      </div>

      <div className="premium-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, location or expertise"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="h-11 rounded-xl border-0 bg-muted/70 pl-10 shadow-none"
          />
        </div>
        {allSpecs.length > 1 && (
          <label className="relative">
            <span className="sr-only">Filter by specialization</span>
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
            <select value={selectedSpec} onChange={e => setSelectedSpec(e.target.value)}
              className="h-11 min-w-[210px] appearance-none rounded-xl border-0 bg-muted/70 pl-10 pr-8 text-sm font-medium">
              {allSpecs.map(spec => <option key={spec}>{spec}</option>)}
            </select>
          </label>
        )}
      </div>

      {filtered.length === 0 ? (
        <Card className="premium-card border-dashed p-12 text-center shadow-none">
          <p className="text-muted-foreground">No experts match those filters. Try a broader search.</p>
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
                  <div className="flex items-center gap-2"><h3 className="truncate text-lg font-semibold">{consultant.full_name}</h3><ShieldCheck className="h-4 w-4 shrink-0 text-primary" /></div>
                  <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />{consultant.location}
                  </div>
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
