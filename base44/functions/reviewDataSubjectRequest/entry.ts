import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const STATUSES = new Set(['identity_check', 'in_progress', 'completed', 'refused']);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Administrator access required' }, { status: 403 });
    }
    const input = await req.json();
    const status = String(input.status || '');
    const response = String(input.response_summary || '').trim().slice(0, 5000);
    if (!input.request_id || !STATUSES.has(status)) {
      return Response.json({ error: 'A valid request and status are required.' }, { status: 400 });
    }
    if (['completed', 'refused'].includes(status) && response.length < 10) {
      return Response.json({ error: 'Record the outcome before closing the request.' }, { status: 400 });
    }

    const record = await base44.asServiceRole.entities.DataSubjectRequest.get(input.request_id);
    if (!record) return Response.json({ error: 'Request not found' }, { status: 404 });
    const now = new Date().toISOString();
    const updates: Record<string, string> = {
      status,
      response_summary: response,
      handled_by: user.email
    };
    if (['completed', 'refused'].includes(status)) updates.resolved_at = now;
    await base44.asServiceRole.entities.DataSubjectRequest.update(record.id, updates);
    await base44.asServiceRole.entities.DataGovernanceAudit.create({
      event_type: `data_subject_request_${status}`,
      subject_user_id: record.requester_user_id,
      actor_email: user.email,
      record_id: record.id,
      details: response,
      occurred_at: now
    });
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to update data request' }, { status: 500 });
  }
});
