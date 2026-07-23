import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

type EntityRecord = { id: string };

const deleteMatching = async (
  entity: { filter: (query: Record<string, string>) => Promise<EntityRecord[]>; delete: (id: string) => Promise<unknown> },
  query: Record<string, string>
) => {
  const records = await entity.filter(query);
  await Promise.all(records.map(record => entity.delete(record.id)));
  return records.length;
};

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const entities = base44.asServiceRole.entities;

    await Promise.all([
      deleteMatching(entities.PrivacyPreference, { user_id: user.id }),
      deleteMatching(entities.DataSubjectRequest, { requester_user_id: user.id }),
      deleteMatching(entities.ConsultantApplication, { applicant_user_id: user.id }),
      deleteMatching(entities.ConsultantProfile, { consultant_user_id: user.id }),
      deleteMatching(entities.Conversation, { created_by_id: user.id }),
      deleteMatching(entities.PaidAnalysis, { created_by_id: user.id })
    ]);

    const requestedConsultations = await entities.ConsultantRequest.filter({ requester_user_id: user.id });
    const assignedConsultations = await entities.ConsultantRequest.filter({ consultant_user_id: user.id });
    const consultationIds = new Set([...requestedConsultations, ...assignedConsultations].map(record => record.id));
    await Promise.all([...consultationIds].map(id => entities.ConsultantRequest.delete(id)));

    const personalAuditRecords = await entities.DataGovernanceAudit.filter({ subject_user_id: user.id });
    const emailAuditRecords = await entities.DataGovernanceAudit.filter({ actor_email: user.email });
    const auditIds = new Set([...personalAuditRecords, ...emailAuditRecords].map(record => record.id));
    await Promise.all([...auditIds].map(id => entities.DataGovernanceAudit.delete(id)));

    await entities.DataGovernanceAudit.create({
      event_type: 'account_deleted',
      actor_email: 'deleted-account@redacted.invalid',
      details: 'Self-service deletion completed; identifying account details removed.',
      occurred_at: new Date().toISOString()
    });

    await entities.User.delete(user.id);

    return Response.json({ success: true });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unable to delete account' },
      { status: 500 }
    );
  }
});
