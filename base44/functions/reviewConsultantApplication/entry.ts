import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Administrator access required' }, { status: 403 });
    }

    const { applicationId, decision, notes = '', source = 'application', countryCode } = await req.json();
    if (!applicationId || !['approved', 'rejected'].includes(decision)) {
      return Response.json({ error: 'A valid application and decision are required.' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const applications = source === 'legacy'
      ? base44.asServiceRole.entities.Consultant
      : base44.asServiceRole.entities.ConsultantApplication;
    const application = await applications.get(applicationId);
    if (!application) return Response.json({ error: 'Application not found' }, { status: 404 });

    let profile = null;
    if (decision === 'approved') {
      const approvedCountry = application.country_code || countryCode;
      const jurisdictions = await base44.asServiceRole.entities.Jurisdiction.filter({
        code: approvedCountry,
        status: 'active'
      });
      if (!jurisdictions.length) {
        return Response.json({ error: 'Assign an active jurisdiction before approving this consultant.' }, { status: 400 });
      }
      const consultantUserId = application.applicant_user_id || application.created_by_id;
      if (!consultantUserId) {
        return Response.json({ error: 'The applicant must have a linked TaxSense user account before approval.' }, { status: 409 });
      }

      const matches = await base44.asServiceRole.entities.ConsultantProfile.filter({
        consultant_user_id: consultantUserId
      });
      const profileData = {
        consultant_user_id: consultantUserId,
        application_id: application.id,
        contact_email: application.professional_email || application.email,
        full_name: application.full_name,
        location: application.location,
        country_code: approvedCountry,
        years_experience: application.years_experience || 0,
        certifications: application.certifications || '',
        website: application.website || '',
        linkedin: application.linkedin || '',
        bio: application.bio,
        specializations: application.specializations || [],
        status: 'active',
        approved_at: now,
        approved_by: user.email
      };
      profile = matches[0]
        ? await base44.asServiceRole.entities.ConsultantProfile.update(matches[0].id, profileData)
        : await base44.asServiceRole.entities.ConsultantProfile.create(profileData);
    }

    await applications.update(application.id, {
      status: decision,
      reviewed_at: now,
      reviewed_by: user.email,
      admin_notes: String(notes).slice(0, 3000)
    });

    await base44.asServiceRole.entities.ConsultantAuditLog.create({
      application_id: application.id,
      profile_id: profile?.id || '',
      action: `application_${decision}`,
      actor_email: user.email,
      reason: String(notes).slice(0, 3000),
      occurred_at: now
    });

    return Response.json({ success: true, profileId: profile?.id || null });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to review application' }, { status: 500 });
  }
});
