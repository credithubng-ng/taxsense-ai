import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, MessageSquare, Calendar, User, Users, CheckCircle, XCircle, MapPin, ShieldCheck, Globe2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCountry } from '@/hooks/useCountry';
import JurisdictionAdmin from '@/components/admin/JurisdictionAdmin';

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('conversations');
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [consultantNotes, setConsultantNotes] = useState({});
  const [consultantCountries, setConsultantCountries] = useState({});
  const [profileNotes, setProfileNotes] = useState({});
  const [rightsResponses, setRightsResponses] = useState({});
  const [, , jurisdictions] = useCountry();
  const jurisdictionByCode = Object.fromEntries(jurisdictions.map(item => [item.code, item]));
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      if (currentUser.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setUser(currentUser);
    } catch (error) {
      console.error('Failed to load user:', error);
    }
  };

  const { data: flaggedConversations, isLoading, refetch } = useQuery({
    queryKey: ['flaggedConversations'],
    queryFn: () => base44.entities.Conversation.filter({ is_flagged: true }, '-created_date'),
    enabled: !!user,
    initialData: []
  });

  const handleReview = async (convId) => {
    try {
      await base44.entities.Conversation.update(convId, {
        admin_notes: adminNotes,
        reviewed_by: user.email,
        reviewed_at: new Date().toISOString()
      });
      toast.success('Review saved successfully');
      setAdminNotes('');
      refetch();
    } catch (error) {
      toast.error('Failed to save review');
      console.error(error);
    }
  };

  const { data: pendingConsultants = [] } = useQuery({
    queryKey: ['pendingConsultants'],
    queryFn: async () => {
      const [applications, legacyPending, legacyApproved, profiles] = await Promise.all([
        base44.entities.ConsultantApplication.filter({ status: 'pending' }, '-submitted_at'),
        base44.entities.Consultant.filter({ status: 'pending' }, '-created_date'),
        base44.entities.Consultant.filter({ status: 'approved' }, '-created_date'),
        base44.entities.ConsultantProfile.list()
      ]);
      const migratedApplicationIds = new Set(profiles.map(profile => profile.application_id));
      return [
        ...applications.map(application => ({ ...application, _source: 'application' })),
        ...legacyPending.map(application => ({ ...application, _source: 'legacy' })),
        ...legacyApproved
          .filter(application => !migratedApplicationIds.has(application.id))
          .map(application => ({ ...application, _source: 'legacy', _needsMigration: true }))
      ];
    },
    enabled: !!user,
  });

  const { data: consultantProfiles = [] } = useQuery({
    queryKey: ['consultantProfiles'],
    queryFn: () => base44.entities.ConsultantProfile.list('-approved_at'),
    enabled: !!user,
  });

  const { data: dataSubjectRequests = [] } = useQuery({
    queryKey: ['dataSubjectRequests'],
    queryFn: () => base44.entities.DataSubjectRequest.list('-submitted_at'),
    enabled: !!user,
  });

  const handleConsultantAction = async (consultant, status) => {
    try {
      await base44.functions.invoke('reviewConsultantApplication', {
        applicationId: consultant.id,
        decision: status,
        source: consultant._source,
        countryCode: consultant.country_code || consultantCountries[consultant.id],
        notes: consultantNotes[consultant.id] || ''
      });
      queryClient.invalidateQueries({ queryKey: ['pendingConsultants'] });
      setConsultantNotes(current => ({ ...current, [consultant.id]: '' }));
      toast.success(status === 'approved' ? 'Consultant access approved' : 'Application rejected');
    } catch (error) {
      toast.error(error?.response?.data?.error || error?.message || 'Unable to review application');
    }
  };

  const handleProfileStatus = async (profile, status) => {
    try {
      await base44.functions.invoke('setConsultantProfileStatus', {
        profileId: profile.id,
        status,
        countryCode: consultantCountries[profile.id] || profile.country_code,
        reason: profileNotes[profile.id] || ''
      });
      queryClient.invalidateQueries({ queryKey: ['consultantProfiles'] });
      setProfileNotes(current => ({ ...current, [profile.id]: '' }));
      toast.success(status === 'active' ? 'Consultant access restored' : 'Consultant access suspended');
    } catch (error) {
      toast.error(error?.response?.data?.error || error?.message || 'Unable to update consultant access');
    }
  };

  const handleDataRequest = async (request, status) => {
    try {
      await base44.functions.invoke('reviewDataSubjectRequest', {
        request_id: request.id,
        status,
        response_summary: rightsResponses[request.id] || ''
      });
      queryClient.invalidateQueries({ queryKey: ['dataSubjectRequests'] });
      toast.success('Data-protection request updated');
    } catch (error) {
      toast.error(error?.response?.data?.error || error?.message || 'Unable to update request');
    }
  };

  const runRetentionReview = async () => {
    try {
      const report = await base44.functions.invoke('runRetentionReview');
      const total = Object.values(report.candidates || {}).reduce((sum, ids) => sum + ids.length, 0);
      toast.success(`Retention review completed: ${total} record${total === 1 ? '' : 's'} require review`);
    } catch (error) {
      toast.error(error?.response?.data?.error || 'Unable to run retention review');
    }
  };

  const riskColors = {
    side_income: 'bg-yellow-100 text-yellow-800',
    freelancing: 'bg-blue-100 text-blue-800',
    crypto: 'bg-purple-100 text-purple-800',
    rental_income: 'bg-green-100 text-green-800',
    online_sales: 'bg-pink-100 text-pink-800',
    cash_heavy: 'bg-red-100 text-red-800',
    missed_filings: 'bg-orange-100 text-orange-800',
    employing_staff: 'bg-indigo-100 text-indigo-800'
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-600 mt-1">Manage conversations and consultant applications</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('conversations')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'conversations' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          Flagged Cases
          {flaggedConversations.length > 0 && (
            <span className="bg-amber-100 text-amber-700 text-xs px-1.5 py-0.5 rounded-full">{flaggedConversations.length}</span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('consultants')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'consultants' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          Consultant Applications
          {pendingConsultants.length > 0 && (
            <span className="bg-blue-100 text-blue-700 text-xs px-1.5 py-0.5 rounded-full">{pendingConsultants.length}</span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('profiles')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'profiles' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          Approved Consultants
          {consultantProfiles.length > 0 && (
            <span className="bg-slate-100 text-slate-700 text-xs px-1.5 py-0.5 rounded-full">{consultantProfiles.length}</span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('jurisdictions')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'jurisdictions' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Globe2 className="w-4 h-4" />
          Jurisdictions
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'privacy' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Data Rights
          {dataSubjectRequests.filter(request => !['completed', 'refused'].includes(request.status)).length > 0 && (
            <span className="bg-red-100 text-red-700 text-xs px-1.5 py-0.5 rounded-full">{dataSubjectRequests.filter(request => !['completed', 'refused'].includes(request.status)).length}</span>
          )}
        </button>
      </div>

      {activeTab === 'consultants' && (
        <div className="space-y-4">
          {pendingConsultants.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No Pending Applications</h3>
                <p className="text-slate-600">All consultant applications have been reviewed.</p>
              </CardContent>
            </Card>
          ) : (
            pendingConsultants.map(c => (
              <Card key={c.id} className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-slate-900">{c.full_name}</h3>
                      <Badge variant="outline" className="text-xs">{c._needsMigration ? 'Legacy approved profile' : 'Pending'}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                      <span>{c.professional_email || c.email}</span>
                      <span>•</span>
                      <span>{c.phone}</span>
                      {c.location && <><span>•</span><span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{c.location}</span></>}
                    </div>
                    {c.certifications && <p className="text-sm text-slate-600"><strong>Certs:</strong> {c.certifications}</p>}
                    {c.years_experience > 0 && <p className="text-sm text-slate-600"><strong>Experience:</strong> {c.years_experience} years</p>}
                    {c.country_code ? (
                      <p className="text-sm text-slate-600"><strong>Country zone:</strong> {jurisdictionByCode[c.country_code]?.name || c.country_code}</p>
                    ) : (
                      <label className="block max-w-sm text-sm font-medium text-slate-700">
                        Country zone required before approval
                        <select
                          value={consultantCountries[c.id] || ''}
                          onChange={event => setConsultantCountries(current => ({ ...current, [c.id]: event.target.value }))}
                          className="mt-2 block w-full border-2 border-slate-600 bg-white p-2"
                        >
                          <option value="">Choose a country</option>
                          {jurisdictions.map(country => (
                            <option key={country.code} value={country.code}>{country.flag} {country.name}</option>
                          ))}
                        </select>
                      </label>
                    )}
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(c.specializations || []).map(s => (
                        <Badge key={s} variant="secondary" className="text-xs bg-emerald-50 text-emerald-700">{s}</Badge>
                      ))}
                    </div>
                    <p className="text-sm text-slate-600 mt-2">{c.bio}</p>
                    <label className="block pt-2 text-sm font-medium text-slate-700">
                      Review notes
                      <Textarea
                        value={consultantNotes[c.id] || ''}
                        onChange={event => setConsultantNotes(current => ({ ...current, [c.id]: event.target.value }))}
                        placeholder="Record verification performed or the reason for the decision"
                        className="mt-2 rounded-none border-2 border-slate-600"
                      />
                    </label>
                  </div>
                  <div className="flex gap-2 sm:flex-col">
                    <Button
                      onClick={() => handleConsultantAction(c, 'approved')}
                      className="bg-emerald-600 hover:bg-emerald-700 flex items-center gap-1"
                      size="sm"
                    >
                      <CheckCircle className="w-4 h-4" /> {c._needsMigration ? 'Publish securely' : 'Approve'}
                    </Button>
                    <Button
                      onClick={() => handleConsultantAction(c, 'rejected')}
                      variant="outline"
                      className="border-red-300 text-red-600 hover:bg-red-50 flex items-center gap-1"
                      size="sm"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {activeTab === 'profiles' && (
        <div className="space-y-4">
          {consultantProfiles.length === 0 ? (
            <Card><CardContent className="py-12 text-center"><p className="text-slate-600">There are no securely published consultant profiles.</p></CardContent></Card>
          ) : consultantProfiles.map(profile => (
            <Card key={profile.id} className="rounded-none p-5">
              <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold">{profile.full_name}</h3>
                    <Badge className={profile.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>{profile.status}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{profile.location} · {jurisdictionByCode[profile.country_code]?.name || 'Country not assigned'} · {profile.certifications || 'No certifications listed'}</p>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{profile.bio}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Approved country zone
                    <select
                      value={consultantCountries[profile.id] ?? profile.country_code ?? ''}
                      onChange={event => setConsultantCountries(current => ({ ...current, [profile.id]: event.target.value }))}
                      className="mt-2 block w-full border-2 border-slate-600 bg-white p-2"
                    >
                      <option value="">Choose a country</option>
                      {jurisdictions.map(country => (
                        <option key={country.code} value={country.code}>{country.flag} {country.name}</option>
                      ))}
                    </select>
                  </label>
                  <Button
                    onClick={() => handleProfileStatus(profile, profile.status)}
                    variant="outline"
                    className="mt-3 w-full rounded-none border-slate-600"
                  >
                    Save country zone
                  </Button>
                  <label className="mt-5 block text-sm font-medium text-slate-700">
                    Access decision reason
                    <Textarea
                      value={profileNotes[profile.id] || ''}
                      onChange={event => setProfileNotes(current => ({ ...current, [profile.id]: event.target.value }))}
                      className="mt-2 rounded-none border-2 border-slate-600"
                      placeholder="Required when suspending access"
                    />
                  </label>
                  <Button
                    onClick={() => handleProfileStatus(profile, profile.status === 'active' ? 'suspended' : 'active')}
                    variant={profile.status === 'active' ? 'outline' : 'default'}
                    className={`mt-3 w-full rounded-none ${profile.status === 'active' ? 'border-red-600 text-red-700 hover:bg-red-50' : 'bg-emerald-700 hover:bg-emerald-800'}`}
                  >
                    {profile.status === 'active' ? 'Suspend consultant access' : 'Restore consultant access'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'privacy' && (
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-4 border-l-[5px] border-[#1d70b8] bg-white p-5 sm:flex-row sm:items-center">
            <div><h2 className="text-xl font-bold">Data-governance operations</h2><p className="mt-1 text-sm text-slate-600">Review individual-rights deadlines and identify records that have reached their proposed retention period.</p></div>
            <Button onClick={runRetentionReview} variant="outline" className="rounded-none border-2 border-slate-700">Run retention review</Button>
          </div>
          {dataSubjectRequests.length === 0 ? (
            <Card><CardContent className="py-12 text-center"><p className="text-slate-600">There are no data-protection requests.</p></CardContent></Card>
          ) : dataSubjectRequests.map(request => (
            <Card key={request.id} className="rounded-none p-5">
              <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold">{request.request_type.replace(/_/g, ' ')}</h3>
                    <Badge variant="outline">{request.status.replace(/_/g, ' ')}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{request.requester_email}</p>
                  <p className="mt-1 text-sm text-slate-600">Due {new Date(request.due_at).toLocaleDateString()}</p>
                  <p className="gov-inset mt-4">{request.details}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Outcome or handling note
                    <Textarea
                      value={rightsResponses[request.id] ?? request.response_summary ?? ''}
                      onChange={event => setRightsResponses(current => ({ ...current, [request.id]: event.target.value }))}
                      className="mt-2 rounded-none border-2 border-slate-600"
                    />
                  </label>
                  {!['completed', 'refused'].includes(request.status) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button onClick={() => handleDataRequest(request, 'in_progress')} variant="outline" className="rounded-none">Begin review</Button>
                      <Button onClick={() => handleDataRequest(request, 'completed')} className="rounded-none bg-emerald-700">Complete</Button>
                      <Button onClick={() => handleDataRequest(request, 'refused')} variant="outline" className="rounded-none border-red-600 text-red-700">Refuse</Button>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'jurisdictions' && <JurisdictionAdmin />}

      {activeTab === 'conversations' && isLoading && (
        <div className="text-center py-12">
          <p className="text-slate-500">Loading flagged conversations...</p>
        </div>
      )}
      {activeTab === 'conversations' && !isLoading && flaggedConversations.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Flagged Cases</h3>
            <p className="text-slate-600">All conversations are clear. Check back later.</p>
          </CardContent>
        </Card>
      )}
      {activeTab === 'conversations' && !isLoading && flaggedConversations.length > 0 && (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-5 space-y-4">
            {flaggedConversations.map((conv) => (
              <Card
                key={conv.id}
                className={`cursor-pointer transition-all ${
                  selectedConversation?.id === conv.id
                    ? 'ring-2 ring-emerald-500 shadow-lg'
                    : 'hover:shadow-md'
                }`}
                onClick={() => {
                  setSelectedConversation(conv);
                  setAdminNotes(conv.admin_notes || '');
                }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-slate-500" />
                      <CardTitle className="text-base">
                        Conversation #{conv.id.slice(0, 8)}
                      </CardTitle>
                    </div>
                    {conv.reviewed_by && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        Reviewed
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Calendar className="w-4 h-4" />
                      {new Date(conv.created_date).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <User className="w-4 h-4" />
                      {conv.created_by}
                    </div>
                    {conv.user_classification && conv.user_classification !== 'unclassified' && (
                      <Badge variant="outline" className="text-xs">
                        {conv.user_classification.replace(/_/g, ' ')}
                      </Badge>
                    )}
                    {conv.risk_signals && conv.risk_signals.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {conv.risk_signals.map((signal, idx) => (
                          <Badge
                            key={idx}
                            className={`text-xs ${riskColors[signal] || 'bg-gray-100 text-gray-800'}`}
                          >
                            {signal.replace(/_/g, ' ')}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="col-span-12 lg:col-span-7">
            {selectedConversation ? (
              <Card>
                <CardHeader>
                  <CardTitle>Review Case</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                    <div>
                      <p className="text-sm font-medium text-slate-700">User Classification</p>
                      <p className="text-sm text-slate-900">
                        {selectedConversation.user_classification?.replace(/_/g, ' ') || 'Not classified'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700">Risk Signals Detected</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedConversation.risk_signals?.length > 0 ? (
                          selectedConversation.risk_signals.map((signal, idx) => (
                            <Badge key={idx} className={riskColors[signal] || 'bg-gray-100 text-gray-800'}>
                              {signal.replace(/_/g, ' ')}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-slate-500">No risk signals detected</span>
                        )}
                      </div>
                    </div>
                    {selectedConversation.reviewed_by && (
                      <div>
                        <p className="text-sm font-medium text-slate-700">Previously Reviewed By</p>
                        <p className="text-sm text-slate-900">{selectedConversation.reviewed_by}</p>
                        <p className="text-xs text-slate-500">
                          {new Date(selectedConversation.reviewed_at).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">
                      Admin Notes
                    </label>
                    <Textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Add your review notes here..."
                      rows={6}
                      className="resize-none"
                    />
                  </div>

                  <Button
                    onClick={() => handleReview(selectedConversation.id)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                  >
                    Save Review
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600">Select a conversation to review</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
