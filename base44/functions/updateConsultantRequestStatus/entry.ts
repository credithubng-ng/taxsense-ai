import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const { requestId, status } = await req.json();
    if (!['contacted', 'closed'].includes(status)) {
      return Response.json({ error: 'Invalid request status' }, { status: 400 });
    }
    const request = await base44.asServiceRole.entities.ConsultantRequest.get(requestId);
    if (!request || (request.consultant_user_id !== user.id && user.role !== 'admin')) {
      return Response.json({ error: 'You cannot update this request.' }, { status: 403 });
    }

    await base44.asServiceRole.entities.ConsultantRequest.update(request.id, {
      status,
      updated_at: new Date().toISOString()
    });
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to update request' }, { status: 500 });
  }
});
