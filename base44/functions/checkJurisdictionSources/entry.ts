import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const privateHost = (hostname: string) =>
  hostname === 'localhost' ||
  hostname.endsWith('.local') ||
  /^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(hostname) ||
  /^172\.(1[6-9]|2\d|3[01])\./.test(hostname) ||
  hostname === '::1';

const hashText = async (text: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2, '0')).join('');
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Administrator access required' }, { status: 403 });
    }
    const { jurisdiction_code: requestedCode } = await req.json();
    const code = String(requestedCode || '').trim().toUpperCase();
    const matches = await base44.asServiceRole.entities.Jurisdiction.filter({ code });
    const jurisdiction = matches[0];
    if (!jurisdiction) return Response.json({ error: 'Jurisdiction not found' }, { status: 404 });

    const checkedAt = new Date().toISOString();
    const results = [];
    for (const source of jurisdiction.official_source_urls || []) {
      try {
        const url = new URL(source);
        if (url.protocol !== 'https:' || privateHost(url.hostname)) throw new Error('Source URL is not permitted');
        const response = await fetch(url, {
          redirect: 'follow',
          headers: { 'user-agent': 'TaxSense-Law-Monitor/1.0' },
          signal: AbortSignal.timeout(15000)
        });
        if (!response.ok) throw new Error(`Source returned HTTP ${response.status}`);
        const text = (await response.text()).replace(/\s+/g, ' ').trim();
        const contentHash = await hashText(text);
        const previous = await base44.asServiceRole.entities.TaxLawSourceSnapshot.filter({
          jurisdiction_code: code,
          source_url: source
        }, '-checked_at', 1);
        const changed = !previous.length || previous[0].content_hash !== contentHash;
        const snapshot = await base44.asServiceRole.entities.TaxLawSourceSnapshot.create({
          jurisdiction_code: code,
          source_url: source,
          content_hash: contentHash,
          content_excerpt: text.slice(0, 20000),
          source_last_modified: response.headers.get('last-modified') || '',
          checked_at: checkedAt,
          changed,
          status: changed ? 'review_required' : 'unchanged'
        });
        results.push(snapshot);
      } catch (error) {
        results.push(await base44.asServiceRole.entities.TaxLawSourceSnapshot.create({
          jurisdiction_code: code,
          source_url: source,
          checked_at: checkedAt,
          changed: false,
          status: 'failed',
          error_message: error instanceof Error ? error.message.slice(0, 1000) : 'Source check failed'
        }));
      }
    }
    await base44.asServiceRole.entities.DataGovernanceAudit.create({
      event_type: 'tax_law_sources_checked',
      actor_email: user.email,
      record_id: jurisdiction.id,
      details: `${code}: ${results.filter(item => item.changed).length} source change(s) require review`,
      occurred_at: checkedAt
    });
    return Response.json({ success: true, results });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to check official sources' }, { status: 500 });
  }
});
