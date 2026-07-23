import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const REQUEST_TYPES = new Set([
  'access', 'rectification', 'erasure', 'restriction',
  'portability', 'objection', 'automated_decision_review'
]);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });
    const input = await req.json();
    const requestType = String(input.request_type || '');
    const details = String(input.details || '').trim().slice(0, 5000);
    if (!REQUEST_TYPES.has(requestType) || details.length < 10) {
      return Response.json({ error: 'Choose a valid request type and provide enough detail.' }, { status: 400 });
    }

    const open = await base44.asServiceRole.entities.DataSubjectRequest.filter({
      requester_user_id: user.id,
      request_type: requestType
    });
    if (open.some((item: { status: string }) => !['completed', 'refused'].includes(item.status))) {
      return Response.json({ error: 'You already have an open request of this type.' }, { status: 409 });
    }

    const submitted = new Date();
    const due = new Date(submitted);
    due.setMonth(due.getMonth() + 1);
    const record = await base44.asServiceRole.entities.DataSubjectRequest.create({
      requester_user_id: user.id,
      requester_email: user.email,
      request_type: requestType,
      details,
      status: 'received',
      submitted_at: submitted.toISOString(),
      due_at: due.toISOString()
    });
    await base44.asServiceRole.entities.DataGovernanceAudit.create({
      event_type: 'data_subject_request_received',
      subject_user_id: user.id,
      actor_email: user.email,
      record_id: record.id,
      details: requestType,
      occurred_at: submitted.toISOString()
    });
    return Response.json({ success: true, request: record });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to submit data request' }, { status: 500 });
  }
});
