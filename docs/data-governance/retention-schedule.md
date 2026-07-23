# Draft retention schedule

No deletion period is legally universal. These periods are operational proposals and must be approved against TaxSense’s purposes, limitation periods, tax duties and processor capabilities.

| Record | Trigger | Proposed review point | Proposed outcome |
|---|---|---:|---|
| Rejected consultant application | rejection date | 12 months | delete or irreversibly anonymise unless a dispute or legal hold applies |
| Withdrawn consultant application | withdrawal date | 90 days | delete or anonymise |
| Active consultant profile | suspension/termination | immediate directory removal | archive minimum necessary contract/audit evidence |
| Closed consultation request | closure date | 24 months | delete contact details and free text unless legal hold applies |
| Completed/refused rights request | resolution date | 3 years | retain minimal evidence, then delete/anonymise |
| Privacy preference history | account closure/last change | 6 years proposed | retain evidence required to demonstrate preference/consent handling |
| AI conversation | last activity | decision required | delete conversation and associated attachments at approved period |
| Uploaded document | analysis completion | short period required | delete as soon as operationally possible; verify processor deletion |
| Paid analysis/payment record | transaction date | statutory decision required | retain minimum financial record; separate analysis content where possible |
| Security/audit event | event date | risk-based decision required | retain proportionately; protect against alteration |

## Retention operation

`runRetentionReview` is deliberately review-only. It identifies candidate record IDs and records that the review occurred. It does not erase data automatically because:

- legal holds and statutory retention can override normal deletion;
- linked records and backups require coordinated deletion;
- deletion must be tested against Base44 and all processors;
- an accountable person must approve the production schedule.

When approved, implement a scheduled deletion/anonymisation job, exception register, backup-expiry procedure and deletion verification report.
