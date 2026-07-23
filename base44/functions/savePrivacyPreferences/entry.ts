import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const NOTICE_VERSION = '2026-07-23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });
    const input = await req.json();
    if (!input.notice_acknowledged) {
      return Response.json({ error: 'Privacy notice acknowledgement is required.' }, { status: 400 });
    }
    const now = new Date().toISOString();
    const existing = await base44.asServiceRole.entities.PrivacyPreference.filter({ user_id: user.id });
    const values = {
      user_id: user.id,
      account_email: user.email,
      notice_version: NOTICE_VERSION,
      notice_acknowledged: true,
      product_updates: Boolean(input.product_updates),
      acknowledged_at: existing[0]?.acknowledged_at || now,
      updated_at: now
    };
    const preference = existing[0]
      ? await base44.asServiceRole.entities.PrivacyPreference.update(existing[0].id, values)
      : await base44.asServiceRole.entities.PrivacyPreference.create(values);

    await base44.asServiceRole.entities.DataGovernanceAudit.create({
      event_type: 'privacy_preferences_updated',
      subject_user_id: user.id,
      actor_email: user.email,
      record_id: preference.id,
      details: `Notice ${NOTICE_VERSION}; product updates ${values.product_updates ? 'enabled' : 'disabled'}`,
      occurred_at: now
    });
    return Response.json({ success: true, preference });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to save privacy preferences' }, { status: 500 });
  }
});
