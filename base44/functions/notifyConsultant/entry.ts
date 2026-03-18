import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { consultantEmail, consultantName, userName, userEmail, userPhone, message } = await req.json();

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: consultantEmail,
      subject: `New Consultation Request from ${userName} — TaxSense`,
      body: `
Hello ${consultantName},

You have received a new consultation request via TaxSense.

---
Client Details:
Name: ${userName}
Email: ${userEmail}
Phone: ${userPhone || 'Not provided'}

Message:
${message}
---

Please reach out to the client directly at your earliest convenience.

Best regards,
TaxSense Team
      `.trim()
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});