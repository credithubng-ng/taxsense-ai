import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Administrator access required' }, { status: 403 });
    }

    const input = await req.json();
    const code = String(input.jurisdiction_code || '').trim().toUpperCase();
    const status = String(input.status || 'draft');
    const summary = String(input.approved_summary || '').trim();
    const urls = Array.isArray(input.source_urls)
      ? input.source_urls.map((url: unknown) => String(url).trim()).filter(Boolean).slice(0, 20)
      : [];
    const jurisdiction = await base44.asServiceRole.entities.Jurisdiction.filter({ code });
    if (!jurisdiction.length) {
      return Response.json({ error: 'Create the jurisdiction before adding tax-law versions.' }, { status: 400 });
    }
    if (!['draft', 'published', 'superseded'].includes(status)) {
      return Response.json({ error: 'Invalid tax-law status.' }, { status: 400 });
    }
    if (!input.title || !input.tax_period || !input.effective_from || summary.length < 20 || urls.length === 0) {
      return Response.json({ error: 'Title, tax period, effective date, approved summary and an official source are required.' }, { status: 400 });
    }
    if (urls.some(url => {
      try { return new URL(url).protocol !== 'https:'; } catch { return true; }
    })) {
      return Response.json({ error: 'Tax-law sources must be valid HTTPS URLs.' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const record = {
      jurisdiction_code: code,
      title: String(input.title).trim().slice(0, 300),
      tax_period: String(input.tax_period).trim().slice(0, 80),
      effective_from: String(input.effective_from),
      ...(input.effective_to ? { effective_to: String(input.effective_to) } : {}),
      source_urls: urls,
      approved_summary: summary.slice(0, 30000),
      status,
      reviewed_by: user.email,
      reviewed_at: now,
      ...(status === 'published' ? { published_at: now } : {})
    };

    if (status === 'published') {
      const published = await base44.asServiceRole.entities.TaxLawVersion.filter({
        jurisdiction_code: code,
        status: 'published'
      });
      await Promise.all(published
        .filter((version: { id: string }) => version.id !== input.id)
        .map((version: { id: string }) =>
          base44.asServiceRole.entities.TaxLawVersion.update(version.id, { status: 'superseded' })
        ));
    }

    const saved = input.id
      ? await base44.asServiceRole.entities.TaxLawVersion.update(input.id, record)
      : await base44.asServiceRole.entities.TaxLawVersion.create(record);
    await base44.asServiceRole.entities.DataGovernanceAudit.create({
      event_type: `tax_law_${status}`,
      actor_email: user.email,
      record_id: saved.id,
      details: `${code}: ${record.title} (${record.tax_period})`,
      occurred_at: now
    });
    return Response.json({ success: true, version: saved });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to save tax-law version' }, { status: 500 });
  }
});
