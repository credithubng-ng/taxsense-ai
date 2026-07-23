import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BriefcaseBusiness, CheckCircle, Clock, Loader2, Mail, MapPin, Phone, Save, UserRound } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const statusStyle = {
  new: 'border-[#1d70b8] bg-[#e8f1f8] text-[#003078]',
  contacted: 'border-[#ffdd00] bg-[#fff7bf] text-[#0b0c0c]',
  closed: 'border-[#00703c] bg-[#cce2d8] text-[#005a30]'
};

export default function ConsultantWorkspace() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = React.useState(false);
  const [profileForm, setProfileForm] = React.useState({ location: '', website: '', linkedin: '', bio: '' });

  const { data, isLoading, error } = useQuery({
    queryKey: ['consultantWorkspace'],
    queryFn: () => base44.functions.invoke('getConsultantWorkspace')
  });

  React.useEffect(() => {
    if (data?.profile) {
      setProfileForm({
        location: data.profile.location || '',
        website: data.profile.website || '',
        linkedin: data.profile.linkedin || '',
        bio: data.profile.bio || ''
      });
    }
  }, [data?.profile]);

  const statusMutation = useMutation({
    mutationFn: ({ requestId, status }) =>
      base44.functions.invoke('updateConsultantRequestStatus', { requestId, status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultantWorkspace'] });
      toast.success('Request status updated');
    },
    onError: mutationError => toast.error(mutationError?.response?.data?.error || 'Unable to update request')
  });

  const profileMutation = useMutation({
    mutationFn: () => base44.functions.invoke('updateConsultantProfile', {
      profileId: data.profile.id,
      ...profileForm
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultantWorkspace'] });
      setEditing(false);
      toast.success('Public profile updated');
    },
    onError: mutationError => toast.error(mutationError?.response?.data?.error || 'Unable to update profile')
  });

  if (isLoading) {
    return <div className="grid min-h-80 place-items-center"><Loader2 className="h-7 w-7 animate-spin text-[#1d70b8]" /></div>;
  }

  if (error || !data?.hasAccess) {
    return (
      <div className="max-w-3xl border-t-[10px] border-[#d4351c] bg-[#f3f2f1] p-7">
        <h1 className="text-3xl font-bold">Consultant access is not available</h1>
        <p className="mt-4 text-lg">This workspace is available only after a consultant application has been approved and linked to your TaxSense account.</p>
      </div>
    );
  }

  const { profile, requests = [] } = data;
  const openRequests = requests.filter(request => request.status !== 'closed');

  return (
    <div className="space-y-10 pb-16">
      <header>
        <p className="premium-label">Restricted consultant service</p>
        <h1 className="mt-3 text-4xl font-bold">Consultant workspace</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8">Manage your public profile and consultation requests assigned specifically to your account.</p>
      </header>

      <section className="grid gap-5 sm:grid-cols-3" aria-label="Workspace summary">
        <div className="border-l-[5px] border-[#1d70b8] bg-[#f3f2f1] p-5"><p className="text-3xl font-bold">{requests.length}</p><p className="mt-1">Total requests</p></div>
        <div className="border-l-[5px] border-[#ffdd00] bg-[#f3f2f1] p-5"><p className="text-3xl font-bold">{openRequests.length}</p><p className="mt-1">Open requests</p></div>
        <div className="border-l-[5px] border-[#00703c] bg-[#f3f2f1] p-5"><p className="text-3xl font-bold">{requests.filter(request => request.status === 'closed').length}</p><p className="mt-1">Closed requests</p></div>
      </section>

      <section className="border border-[#b1b4b6]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#b1b4b6] bg-[#f3f2f1] p-5 sm:flex-row sm:items-center">
          <div><h2 className="text-2xl font-bold">Public profile</h2><p className="mt-1 text-[#505a5f]">Only approved professional information appears in the directory.</p></div>
          <button type="button" onClick={() => setEditing(value => !value)} className="gov-link font-bold">{editing ? 'Cancel editing' : 'Edit profile'}</button>
        </div>
        <div className="p-5">
          {editing ? (
            <form onSubmit={event => { event.preventDefault(); profileMutation.mutate(); }} className="max-w-3xl space-y-5">
              <label className="block font-bold">Location<Input value={profileForm.location} onChange={event => setProfileForm(current => ({ ...current, location: event.target.value }))} className="mt-2 rounded-none border-2 border-[#0b0c0c]" required /></label>
              <label className="block font-bold">Website<Input value={profileForm.website} onChange={event => setProfileForm(current => ({ ...current, website: event.target.value }))} className="mt-2 rounded-none border-2 border-[#0b0c0c]" /></label>
              <label className="block font-bold">LinkedIn<Input value={profileForm.linkedin} onChange={event => setProfileForm(current => ({ ...current, linkedin: event.target.value }))} className="mt-2 rounded-none border-2 border-[#0b0c0c]" /></label>
              <label className="block font-bold">Professional biography<Textarea value={profileForm.bio} onChange={event => setProfileForm(current => ({ ...current, bio: event.target.value }))} className="mt-2 min-h-36 rounded-none border-2 border-[#0b0c0c]" required /></label>
              <Button className="premium-button" disabled={profileMutation.isPending}><Save className="h-4 w-4" />Save profile</Button>
            </form>
          ) : (
            <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
              <div>
                <h3 className="text-xl font-bold">{profile.full_name}</h3>
                <p className="mt-3 flex items-center gap-2"><MapPin className="h-4 w-4" />{profile.location}</p>
                <p className="mt-2">{profile.certifications}</p>
              </div>
              <div>
                <p className="leading-7">{profile.bio}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(profile.specializations || []).map(item => <span key={item} className="border border-[#b1b4b6] bg-[#f3f2f1] px-3 py-1 text-sm">{item}</span>)}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-3xl font-bold">Consultation requests</h2>
        <p className="mt-3 text-[#505a5f]">These records contain confidential customer information. Use them only to respond to the stated request.</p>
        {requests.length === 0 ? (
          <div className="mt-6 border border-[#b1b4b6] bg-[#f3f2f1] p-7">
            <BriefcaseBusiness className="h-7 w-7" />
            <p className="mt-3 text-lg font-bold">You have no consultation requests.</p>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {requests.map(request => (
              <article key={request.id} className="border border-[#b1b4b6]">
                <div className="flex flex-col justify-between gap-3 border-b border-[#b1b4b6] bg-[#f3f2f1] p-5 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-xl font-bold">{request.user_name}</h3>
                    <p className="mt-1 text-sm text-[#505a5f]">Reference {request.id}</p>
                  </div>
                  <span className={`w-fit border-l-4 px-3 py-1 text-sm font-bold ${statusStyle[request.status] || statusStyle.new}`}>{request.status}</span>
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    <a className="gov-link inline-flex items-center gap-2" href={`mailto:${request.user_email}`}><Mail className="h-4 w-4" />{request.user_email}</a>
                    {request.user_phone && <a className="gov-link inline-flex items-center gap-2" href={`tel:${request.user_phone}`}><Phone className="h-4 w-4" />{request.user_phone}</a>}
                  </div>
                  <div className="gov-inset mt-5 whitespace-pre-wrap">{request.message}</div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    {request.status === 'new' && <Button className="premium-button" onClick={() => statusMutation.mutate({ requestId: request.id, status: 'contacted' })}><Clock className="h-4 w-4" />Mark contacted</Button>}
                    {request.status !== 'closed' && <Button className="premium-button-secondary" onClick={() => statusMutation.mutate({ requestId: request.id, status: 'closed' })}><CheckCircle className="h-4 w-4" />Close request</Button>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="gov-warning flex items-start gap-3">
        <UserRound className="mt-0.5 h-5 w-5 shrink-0" />
        <p><strong>Data responsibility:</strong> do not download, forward or retain customer information longer than necessary to provide the requested service.</p>
      </div>
    </div>
  );
}
