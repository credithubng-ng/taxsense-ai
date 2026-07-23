import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Administrator access required' }, { status: 403 });
    }

    const { profileId, status, reason = '', countryCode } = await req.json();
    if (!profileId || !['active', 'suspended', 'archived'].includes(status)) {
      return Response.json({ error: 'A valid profile and status are required.' }, { status: 400 });
    }
    if (status === 'suspended' && String(reason).trim().length < 5) {
      return Response.json({ error: 'Record a reason before suspending consultant access.' }, { status: 400 });
    }

    const profile = await base44.asServiceRole.entities.ConsultantProfile.get(profileId);
    if (!profile) return Response.json({ error: 'Consultant profile not found' }, { status: 404 });
    const approvedCountry = countryCode || profile.country_code;
    const jurisdictions = approvedCountry
      ? await base44.asServiceRole.entities.Jurisdiction.filter({ code: approvedCountry, status: 'active' })
      : [];
    if (status === 'active' && !jurisdictions.length) {
      return Response.json({ error: 'Assign an active jurisdiction before publishing this consultant.' }, { status: 400 });
    }

    await base44.asServiceRole.entities.ConsultantProfile.update(profile.id, {
      status,
      ...(approvedCountry ? { country_code: approvedCountry } : {})
    });
    await base44.asServiceRole.entities.ConsultantAuditLog.create({
      application_id: profile.application_id || '',
      profile_id: profile.id,
      action: countryCode && countryCode !== profile.country_code ? 'profile_country_assigned' : `profile_${status}`,
      actor_email: user.email,
      reason: String(reason).trim().slice(0, 3000),
      occurred_at: new Date().toISOString()
    });
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to update consultant access' }, { status: 500 });
  }
});
