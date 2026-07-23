import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const cleanList = (value: unknown, max = 20) =>
  Array.isArray(value) ? value.map(item => String(item).trim()).filter(Boolean).slice(0, max) : [];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Administrator access required' }, { status: 403 });
    }

    const input = await req.json();
    const code = String(input.code || '').trim().toUpperCase();
    const status = String(input.status || 'draft');
    const urls = cleanList(input.official_source_urls, 12);
    if (!/^[A-Z0-9-]{2,12}$/.test(code) || String(input.name || '').trim().length < 2) {
      return Response.json({ error: 'A valid jurisdiction code and name are required.' }, { status: 400 });
    }
    if (!['draft', 'active', 'suspended'].includes(status)) {
      return Response.json({ error: 'Invalid jurisdiction status.' }, { status: 400 });
    }
    if (status === 'active' && urls.length === 0) {
      return Response.json({ error: 'Add at least one official source before activating a jurisdiction.' }, { status: 400 });
    }
    if (urls.some(url => {
      try { return new URL(url).protocol !== 'https:'; } catch { return true; }
    })) {
      return Response.json({ error: 'Official sources must be valid HTTPS URLs.' }, { status: 400 });
    }

    const record = {
      code,
      name: String(input.name).trim().slice(0, 120),
      flag: String(input.flag || '').trim().slice(0, 16),
      currency_code: String(input.currency_code || '').trim().toUpperCase().slice(0, 3),
      law_label: String(input.law_label || '').trim().slice(0, 300),
      tax_authority_name: String(input.tax_authority_name || '').trim().slice(0, 200),
      locale_regions: cleanList(input.locale_regions).map(item => item.toUpperCase()),
      time_zones: cleanList(input.time_zones),
      official_source_urls: urls,
      status,
      created_by_admin: user.email,
      reviewed_at: new Date().toISOString()
    };
    if (record.currency_code.length !== 3) {
      return Response.json({ error: 'Use a three-letter ISO currency code.' }, { status: 400 });
    }

    const existing = await base44.asServiceRole.entities.Jurisdiction.filter({ code });
    const saved = existing.length
      ? await base44.asServiceRole.entities.Jurisdiction.update(existing[0].id, record)
      : await base44.asServiceRole.entities.Jurisdiction.create(record);

    await base44.asServiceRole.entities.DataGovernanceAudit.create({
      event_type: existing.length ? 'jurisdiction_updated' : 'jurisdiction_created',
      actor_email: user.email,
      record_id: saved.id,
      details: `${code} set to ${status}`,
      occurred_at: new Date().toISOString()
    });
    return Response.json({ success: true, jurisdiction: saved });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to save jurisdiction' }, { status: 500 });
  }
});
