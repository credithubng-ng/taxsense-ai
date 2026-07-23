import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const clean = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const input = await req.json();
    const consultant = await base44.asServiceRole.entities.ConsultantProfile.get(input.consultantId);
    if (!consultant || consultant.status !== 'active') {
      return Response.json({ error: 'This consultant is not available.' }, { status: 404 });
    }

    const message = clean(input.message, 4000);
    if (message.length < 20) {
      return Response.json({ error: 'Describe the tax issue in at least 20 characters.' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const request = await base44.asServiceRole.entities.ConsultantRequest.create({
      consultant_id: consultant.id,
      consultant_name: consultant.full_name,
      consultant_email: consultant.contact_email,
      consultant_user_id: consultant.consultant_user_id,
      requester_user_id: user.id,
      user_name: user.full_name || clean(input.user_name, 160) || user.email,
      user_email: user.email,
      user_phone: clean(input.user_phone, 40),
      message,
      status: 'new',
      created_at: now,
      updated_at: now,
      privacy_notice_version: '2026-07-23',
      sharing_notice_acknowledged_at: now
    });

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: consultant.contact_email,
      subject: `New consultation request — TaxSense`,
      body: [
        `Hello ${consultant.full_name},`,
        '',
        'You have received a new consultation request through TaxSense.',
        'Sign in to your consultant workspace to review and manage the request.',
        '',
        `Request reference: ${request.id}`,
        '',
        'TaxSense'
      ].join('\n')
    });

    return Response.json({ success: true, requestId: request.id });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to submit request' }, { status: 500 });
  }
});
