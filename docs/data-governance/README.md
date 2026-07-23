# TaxSense data-governance pack

Status: implementation baseline — controller approval required before production.

This directory documents the controls implemented in the TaxSense repository and the organisational work that cannot be completed through code alone.

## Production launch blockers

The controller must complete and approve all of the following:

1. Publish its registered legal name, address, privacy email and, where applicable, UK/EU representative and data-protection officer details.
2. Approve the record of processing activities and lawful basis for every purpose.
3. Complete a data-protection impact assessment for AI tax conversations, document analysis, risk classification and administrator review.
4. Approve retention periods for AI conversations, uploaded files, financial records and authentication records.
5. Obtain and review data-processing agreements with Base44 and every AI, hosting, email, storage and payment provider.
6. Document processing locations and international-transfer safeguards.
7. Confirm whether ICO, NDPC or other controller registration/fee obligations apply.
8. Configure a monitored privacy contact and a breach-reporting escalation route.
9. Test access, rectification, erasure, restriction, objection and portability requests end to end.
10. Test backup restoration, deletion propagation, incident response and administrator access logging.

## Technical controls in this repository

- authenticated access and separated customer, consultant and administrator experiences;
- row-level and field-level controls on application entities;
- private consultant applications and public-field-only consultant profiles;
- owner-scoped consultation requests;
- owner/admin controls on conversation metadata and paid analyses;
- privacy-notice acknowledgement and separate optional communication choice;
- data-subject request register with status, target date and audit events;
- administrator retention review that identifies candidates but does not delete automatically;
- public AI transparency, privacy and storage information;
- disabled legacy email-relay endpoint;
- governance and consultant audit records.

## Important limitation

Repository rules do not prove that the deployed Base44 environment matches them. After deployment, run Base44’s security scan and test every entity as an anonymous visitor, customer, consultant and administrator.
