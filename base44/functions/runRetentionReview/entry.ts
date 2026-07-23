import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const ageInDays = (date: string | undefined) =>
  date ? Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000) : 0;

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Administrator access required' }, { status: 403 });
    }

    const [applications, requests, rightsRequests] = await Promise.all([
      base44.asServiceRole.entities.ConsultantApplication.list(),
      base44.asServiceRole.entities.ConsultantRequest.list(),
      base44.asServiceRole.entities.DataSubjectRequest.list()
    ]);
    const report = {
      generated_at: new Date().toISOString(),
      review_only: true,
      candidates: {
        rejected_consultant_applications: applications.filter(
          (item: { status: string; reviewed_at?: string }) => item.status === 'rejected' && ageInDays(item.reviewed_at) > 365
        ).map((item: { id: string }) => item.id),
        closed_consultation_requests: requests.filter(
          (item: { status: string; updated_at?: string; created_date?: string }) =>
            item.status === 'closed' && ageInDays(item.updated_at || item.created_date) > 730
        ).map((item: { id: string }) => item.id),
        resolved_rights_requests: rightsRequests.filter(
          (item: { status: string; resolved_at?: string }) =>
            ['completed', 'refused'].includes(item.status) && ageInDays(item.resolved_at) > 1095
        ).map((item: { id: string }) => item.id)
      }
    };
    await base44.asServiceRole.entities.DataGovernanceAudit.create({
      event_type: 'retention_review_generated',
      actor_email: user.email,
      details: JSON.stringify(Object.fromEntries(
        Object.entries(report.candidates).map(([key, ids]) => [key, ids.length])
      )),
      occurred_at: report.generated_at
    });
    return Response.json(report);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to run retention review' }, { status: 500 });
  }
});
