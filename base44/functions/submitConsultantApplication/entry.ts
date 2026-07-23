import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const SPECIALIZATIONS = new Set([
  'Personal Income Tax', 'Corporate Tax', 'VAT & Indirect Taxes',
  'Transfer Pricing', 'Tax Audit & Investigation', 'Estate Planning',
  'Payroll & PAYE', 'Customs & Excise', 'Accounting & Financial Reporting',
  'Audit & Assurance', 'Bookkeeping & Management Accounts'
]);

const text = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const input = await req.json();
    const countryCode = String(input.country_code || '').trim().toUpperCase();
    const jurisdictions = await base44.asServiceRole.entities.Jurisdiction.filter({
      code: countryCode,
      status: 'active'
    });
    if (!jurisdictions.length) {
      return Response.json({ error: 'Choose the country where you provide consultancy services.' }, { status: 400 });
    }
    if (!input.privacy_acknowledged) {
      return Response.json({ error: 'Confirm that you have read the privacy notice.' }, { status: 400 });
    }
    const now = new Date().toISOString();
    const specializations = Array.isArray(input.specializations)
      ? input.specializations.filter((item: unknown) => typeof item === 'string' && SPECIALIZATIONS.has(item))
      : [];

    const application = {
      applicant_user_id: user.id,
      account_email: user.email,
      full_name: text(input.full_name, 160),
      professional_email: text(input.email, 254).toLowerCase(),
      phone: text(input.phone, 40),
      location: text(input.location, 160),
      country_code: countryCode,
      years_experience: Math.max(0, Math.min(80, Number(input.years_experience) || 0)),
      certifications: text(input.certifications, 500),
      website: text(input.website, 500),
      linkedin: text(input.linkedin, 500),
      bio: text(input.bio, 3000),
      specializations,
      status: 'pending',
      submitted_at: now,
      privacy_notice_version: '2026-07-23',
      privacy_notice_acknowledged_at: now
    };

    if (!application.full_name || !application.professional_email || !application.phone ||
        !application.location || !application.bio || specializations.length === 0) {
      return Response.json({ error: 'Complete all required fields.' }, { status: 400 });
    }

    const existing = await base44.asServiceRole.entities.ConsultantApplication.filter({
      applicant_user_id: user.id
    });
    if (existing.some((item: { status: string }) => item.status === 'pending' || item.status === 'approved')) {
      return Response.json({ error: 'You already have an active consultant application.' }, { status: 409 });
    }

    const created = await base44.asServiceRole.entities.ConsultantApplication.create(application);
    await base44.asServiceRole.entities.ConsultantAuditLog.create({
      application_id: created.id,
      action: 'application_submitted',
      actor_email: user.email,
      occurred_at: now
    });

    return Response.json({ id: created.id, status: created.status });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to submit application' }, { status: 500 });
  }
});
