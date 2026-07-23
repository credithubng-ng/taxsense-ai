import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const clean = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });
    const input = await req.json();
    const profile = await base44.asServiceRole.entities.ConsultantProfile.get(input.profileId);
    if (!profile || (profile.consultant_user_id !== user.id && user.role !== 'admin')) {
      return Response.json({ error: 'You cannot update this profile.' }, { status: 403 });
    }

    const changes = {
      bio: clean(input.bio, 3000),
      website: clean(input.website, 500),
      linkedin: clean(input.linkedin, 500),
      location: clean(input.location, 160)
    };
    if (!changes.bio || !changes.location) {
      return Response.json({ error: 'Location and professional biography are required.' }, { status: 400 });
    }

    const updated = await base44.asServiceRole.entities.ConsultantProfile.update(profile.id, changes);
    await base44.asServiceRole.entities.ConsultantAuditLog.create({
      profile_id: profile.id,
      action: 'profile_updated',
      actor_email: user.email,
      occurred_at: new Date().toISOString()
    });
    return Response.json({ success: true, profile: updated });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to update profile' }, { status: 500 });
  }
});
