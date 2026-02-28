import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { ip_address } = await req.json();

    if (!ip_address) {
      return Response.json({ error: 'IP address required' }, { status: 400 });
    }

    const today = new Date().toISOString().split('T')[0];

    const existing = await base44.asServiceRole.entities.AnonymousUserUsage.filter({
      ip_address,
      date: today
    });

    let usage = existing?.[0];

    if (!usage) {
      usage = await base44.asServiceRole.entities.AnonymousUserUsage.create({
        ip_address,
        date: today,
        question_count: 1
      });
    } else {
      await base44.asServiceRole.entities.AnonymousUserUsage.update(usage.id, {
        question_count: usage.question_count + 1
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});