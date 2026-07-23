import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, Clock, Loader2, ShieldCheck } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const REQUEST_TYPES = [
  ['access', 'Access my information'],
  ['rectification', 'Correct my information'],
  ['erasure', 'Delete my information'],
  ['restriction', 'Restrict how my information is used'],
  ['portability', 'Receive portable information'],
  ['objection', 'Object to processing'],
  ['automated_decision_review', 'Request human review of an automated outcome']
];

export default function PrivacyCentre() {
  const queryClient = useQueryClient();
  const [requestType, setRequestType] = React.useState('access');
  const [details, setDetails] = React.useState('');
  const [productUpdates, setProductUpdates] = React.useState(false);

  const { data: preferences = [], isLoading: loadingPreferences } = useQuery({
    queryKey: ['privacyPreferences'],
    queryFn: () => base44.entities.PrivacyPreference.list('-updated_at')
  });
  const { data: requests = [], isLoading: loadingRequests } = useQuery({
    queryKey: ['myDataSubjectRequests'],
    queryFn: () => base44.entities.DataSubjectRequest.list('-submitted_at')
  });

  React.useEffect(() => {
    if (preferences[0]) setProductUpdates(Boolean(preferences[0].product_updates));
  }, [preferences]);

  const preferenceMutation = useMutation({
    mutationFn: () => base44.functions.invoke('savePrivacyPreferences', {
      notice_acknowledged: true,
      product_updates: productUpdates
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privacyPreferences'] });
      toast.success('Privacy choices saved');
    },
    onError: error => toast.error(error?.response?.data?.error || 'Unable to save your choices')
  });

  const requestMutation = useMutation({
    mutationFn: () => base44.functions.invoke('submitDataSubjectRequest', {
      request_type: requestType,
      details
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myDataSubjectRequests'] });
      setDetails('');
      toast.success('Your request has been recorded');
    },
    onError: error => toast.error(error?.response?.data?.error || error?.message || 'Unable to submit your request')
  });

  if (loadingPreferences || loadingRequests) {
    return <div className="grid min-h-80 place-items-center"><Loader2 className="h-7 w-7 animate-spin text-[#1d70b8]" /></div>;
  }

  return (
    <div className="space-y-10 pb-16">
      <header>
        <p className="premium-label">Your information</p>
        <h1 className="mt-3 text-4xl font-bold">Privacy Centre</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8">Review privacy information, manage optional communications and exercise your data-protection rights.</p>
        <Link to={createPageUrl('Privacy')} className="gov-link mt-4 inline-block">Read the full privacy notice</Link>
      </header>

      <section className="border border-[#b1b4b6]">
        <div className="border-b border-[#b1b4b6] bg-[#f3f2f1] p-5"><h2 className="text-2xl font-bold">Communication choices</h2></div>
        <div className="p-5">
          <label className="flex max-w-2xl items-start gap-3">
            <input type="checkbox" className="mt-1 h-6 w-6 accent-[#1d70b8]" checked={productUpdates} onChange={event => setProductUpdates(event.target.checked)} />
            <span><strong>Product updates by email</strong><span className="mt-1 block text-[#505a5f]">Optional. This does not affect service or security messages. You can withdraw this choice at any time.</span></span>
          </label>
          <Button className="premium-button mt-6" onClick={() => preferenceMutation.mutate()} disabled={preferenceMutation.isPending}>Save choices</Button>
        </div>
      </section>

      <section className="border border-[#b1b4b6]">
        <div className="border-b border-[#b1b4b6] bg-[#f3f2f1] p-5"><h2 className="text-2xl font-bold">Make a data-protection request</h2></div>
        <form onSubmit={event => { event.preventDefault(); requestMutation.mutate(); }} className="max-w-3xl space-y-6 p-5">
          <label className="block font-bold">
            What would you like us to do?
            <select value={requestType} onChange={event => setRequestType(event.target.value)} className="mt-2 block w-full border-2 border-[#0b0c0c] bg-white p-3 text-base">
              {REQUEST_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="block font-bold">
            Tell us what information or processing your request concerns
            <span className="mt-1 block font-normal text-[#505a5f]">Do not include passwords, security codes or additional identity documents unless requested securely.</span>
            <Textarea value={details} onChange={event => setDetails(event.target.value)} className="mt-2 min-h-36 rounded-none border-2 border-[#0b0c0c]" required minLength={10} maxLength={5000} />
          </label>
          <Button className="premium-button" disabled={requestMutation.isPending}>{requestMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}Submit request</Button>
        </form>
      </section>

      <section>
        <h2 className="text-3xl font-bold">Your requests</h2>
        {requests.length === 0 ? (
          <div className="mt-5 border border-[#b1b4b6] bg-[#f3f2f1] p-6"><ShieldCheck className="h-6 w-6" /><p className="mt-3">You have not submitted a data-protection request.</p></div>
        ) : (
          <div className="mt-5 space-y-4">
            {requests.map(request => (
              <article key={request.id} className="border border-[#b1b4b6] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div><h3 className="text-lg font-bold">{REQUEST_TYPES.find(([value]) => value === request.request_type)?.[1]}</h3><p className="mt-1 text-sm text-[#505a5f]">Submitted {new Date(request.submitted_at).toLocaleDateString()}</p></div>
                  <span className="border-l-4 border-[#1d70b8] bg-[#e8f1f8] px-3 py-1 text-sm font-bold">{request.status.replace(/_/g, ' ')}</span>
                </div>
                <p className="gov-inset mt-4">{request.details}</p>
                {request.response_summary && <div className="mt-4 flex items-start gap-2"><CheckCircle className="mt-0.5 h-5 w-5 text-[#00703c]" /><p>{request.response_summary}</p></div>}
                {!request.resolved_at && <p className="mt-4 flex items-center gap-2 text-sm text-[#505a5f]"><Clock className="h-4 w-4" />Target response date: {new Date(request.due_at).toLocaleDateString()}</p>}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
