import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const profiles = await base44.asServiceRole.entities.ConsultantProfile.filter({
      consultant_user_id: user.id
    });
    const profile = profiles.find((item: { status: string }) => item.status === 'active');
    if (!profile) return Response.json({ hasAccess: false, profile: null, requests: [] });

    const requests = await base44.asServiceRole.entities.ConsultantRequest.filter(
      { consultant_user_id: user.id },
      '-created_date'
    );
    const { contact_email: _contactEmail, approved_by: _approvedBy, ...safeProfile } = profile;
    return Response.json({ hasAccess: true, profile: safeProfile, requests });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to load workspace' }, { status: 500 });
  }
});
