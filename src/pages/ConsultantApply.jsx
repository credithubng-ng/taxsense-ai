import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Shield, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CONSULTANT_FIELDS } from '@/lib/consultantFields';
import { useCountry, COUNTRIES } from '@/hooks/useCountry';

export default function ConsultantApply() {
  const [selectedCountry] = useCountry();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    location: '',
    years_experience: '',
    certifications: '',
    website: '',
    linkedin: '',
    bio: '',
    country_code: selectedCountry,
    specializations: [],
    privacy_acknowledged: false
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { data: applications = [] } = useQuery({
    queryKey: ['myConsultantApplications'],
    queryFn: () => base44.entities.ConsultantApplication.list('-submitted_at')
  });
  const activeApplication = applications.find(application =>
    application.status === 'pending' || application.status === 'approved'
  );

  const toggleSpec = (spec) => {
    setForm(prev => ({
      ...prev,
      specializations: prev.specializations.includes(spec)
        ? prev.specializations.filter(s => s !== spec)
        : [...prev.specializations, spec]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.specializations.length === 0) return alert('Please select at least one specialization.');
    setLoading(true);
    setError('');
    try {
      await base44.functions.invoke('submitConsultantApplication', form);
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError?.response?.data?.error || submitError?.message || 'We could not submit your application.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted || activeApplication?.status === 'pending') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Application Submitted!</h2>
          <p className="text-slate-600 mb-6">
            Thank you for applying. Your application is pending administrator review. We will contact you when a decision has been made.
          </p>
          <Link to={createPageUrl('Landing')}>
            <Button variant="outline" className="w-full">Back to Home</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (activeApplication?.status === 'approved') {
    return (
      <div className="min-h-screen bg-[#f3f2f1] flex items-center justify-center p-6">
        <Card className="max-w-lg w-full rounded-none border-t-[10px] border-[#00703c] p-8">
          <CheckCircle className="h-10 w-10 text-[#00703c]" />
          <h2 className="mt-5 text-3xl font-bold">Your consultant access is approved</h2>
          <p className="mt-4 text-lg">Your public profile and assigned consultation requests are available in your consultant workspace.</p>
          <Link to={createPageUrl('ConsultantWorkspace')} className="premium-button mt-7">Open consultant workspace</Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 mb-8">
          <Shield className="w-7 h-7 text-emerald-600" />
          <span className="text-xl font-bold text-slate-900">TaxSense</span>
        </div>

        <div className="mb-8">
          <p className="premium-label mb-2">Professionals only</p>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Consultant directory application</h1>
          <p className="text-slate-600">This application is only for practising tax, accounting and audit consultants. Apply once as a consultant and select the fields you provide. Every country and field requires administrator review before publication.</p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="border-l-[5px] border-[#d4351c] bg-[#f3f2f1] p-4" role="alert">
                <strong>There is a problem</strong>
                <p className="mt-1">{error}</p>
              </div>
            )}
            <label className="block text-sm font-medium text-slate-700">
              Country where you provide consultancy services *
              <select required value={form.country_code} onChange={e => setForm(p => ({ ...p, country_code: e.target.value }))}
                className="mt-2 block w-full border-2 border-slate-400 bg-white p-3">
                {Object.values(COUNTRIES).map(country => (
                  <option key={country.code} value={country.code}>{country.flag} {country.name}</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                <Input required value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} placeholder="John Adewale" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Professional Email *</label>
                <Input required type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="john@firm.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number *</label>
                <Input required value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+234 800 000 0000" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Location (State/City) *</label>
                <Input required value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="Lagos" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Years of Experience</label>
                <Input type="number" min="0" value={form.years_experience} onChange={e => setForm(p => ({ ...p, years_experience: e.target.value }))} placeholder="10" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Certifications</label>
                <Input value={form.certifications} onChange={e => setForm(p => ({ ...p, certifications: e.target.value }))} placeholder="ICAN, CITN, ACA" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Website</label>
                <Input value={form.website} onChange={e => setForm(p => ({ ...p, website: e.target.value }))} placeholder="https://yourfirm.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">LinkedIn</label>
                <Input value={form.linkedin} onChange={e => setForm(p => ({ ...p, linkedin: e.target.value }))} placeholder="https://linkedin.com/in/..." />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Consultancy fields * <span className="text-slate-500 font-normal">(select all that apply)</span></label>
              <div className="flex flex-wrap gap-2">
                {CONSULTANT_FIELDS.map(spec => (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => toggleSpec(spec)}
                    className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                      form.specializations.includes(spec)
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-emerald-400'
                    }`}
                  >
                    {spec}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Professional Bio *</label>
              <Textarea
                required
                value={form.bio}
                onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                placeholder="Brief description of your experience, firm, and approach..."
                rows={4}
              />
            </div>

            <label className="flex items-start gap-3 rounded-r-xl border-l-4 border-[#ef8354] bg-[#fff1ea] p-4 text-sm">
              <input type="checkbox" required checked={form.privacy_acknowledged} onChange={e => setForm(p => ({ ...p, privacy_acknowledged: e.target.checked }))} className="mt-0.5 h-5 w-5 accent-[#1d70b8]" />
              <span>I have read the <Link to={createPageUrl('Privacy')} className="gov-link">privacy notice</Link> and understand that authorised administrators will review my contact details, credentials and professional history.</span>
            </label>

            <Button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 h-11">
              {loading ? 'Submitting...' : 'Submit consultant application for review'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
