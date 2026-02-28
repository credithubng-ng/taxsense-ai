import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { ip_address } = await req.json();

    if (!ip_address) {
      return Response.json({ error: 'IP address required' }, { status: 400 });
    }

    const today = new Date().toISOString().split('T')[0];

    // Find or create usage record for today
    const existing = await base44.asServiceRole.entities.AnonymousUserUsage.filter({
      ip_address,
      date: today
    });

    let usage = existing?.[0];
    const DAILY_LIMIT = 5;

    if (!usage) {
      usage = await base44.asServiceRole.entities.AnonymousUserUsage.create({
        ip_address,
        date: today,
        question_count: 0
      });
    }

    const canAsk = usage.question_count < DAILY_LIMIT;

    return Response.json({
      can_ask: canAsk,
      current_count: usage.question_count,
      daily_limit: DAILY_LIMIT,
      remaining: Math.max(0, DAILY_LIMIT - usage.question_count)
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});