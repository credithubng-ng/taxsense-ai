import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Star, Search, ExternalLink, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ConsultantRequestModal from '../components/consultants/ConsultantRequestModal';

export default function ConsultantDirectory() {
  const [search, setSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('All');
  const [requestingConsultant, setRequestingConsultant] = useState(null);

  const { data: consultants = [] } = useQuery({
    queryKey: ['consultants'],
    queryFn: () => base44.entities.Consultant.filter({ status: 'approved' }, '-created_date'),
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Find a Tax Consultant</h1>
          <p className="text-slate-600 mt-1">Connect with verified Nigerian tax professionals</p>
        </div>
        <Link to={createPageUrl('ConsultantApply')}>
          <Button variant="outline" className="border-emerald-600 text-emerald-700 hover:bg-emerald-50">
            Join as a Consultant
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search by name, location, or expertise..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {allSpecs.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {allSpecs.map(spec => (
            <button
              key={spec}
              onClick={() => setSelectedSpec(spec)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                selectedSpec === spec
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-600 border-slate-300 hover:border-emerald-400'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      )}

      {/* Results */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-slate-500">No consultants found. Try adjusting your search.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(consultant => (
            <Card key={consultant.id} className="p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{consultant.full_name}</h3>
                  <div className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {consultant.location}
                  </div>
                </div>
                {consultant.years_experience > 0 && (
                  <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-600">{consultant.years_experience}</p>
                    <p className="text-xs text-slate-500">yrs exp</p>
                  </div>
                )}
              </div>

              {consultant.certifications && (
                <div className="flex items-center gap-1 text-sm text-slate-600">
                  <Star className="w-3.5 h-3.5 text-amber-500" />
                  {consultant.certifications}
                </div>
              )}

              <p className="text-sm text-slate-600 line-clamp-3">{consultant.bio}</p>

              <div className="flex flex-wrap gap-1">
                {(consultant.specializations || []).slice(0, 3).map(spec => (
                  <Badge key={spec} variant="secondary" className="text-xs bg-emerald-50 text-emerald-700">
                    {spec}
                  </Badge>
                ))}
                {(consultant.specializations || []).length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{consultant.specializations.length - 3} more
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2 mt-auto pt-2 border-t border-slate-100">
                <Button
                  onClick={() => setRequestingConsultant(consultant)}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 h-9 text-sm"
                >
                  Request Consultation
                </Button>
                <div className="flex gap-1">
                  {consultant.linkedin && (
                    <a href={consultant.linkedin} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="icon" className="h-9 w-9">
                        <Linkedin className="w-4 h-4" />
                      </Button>
                    </a>
                  )}
                  {consultant.website && (
                    <a href={consultant.website} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="icon" className="h-9 w-9">
                        <ExternalLink className="w-4 h-4" />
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