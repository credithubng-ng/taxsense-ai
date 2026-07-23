# DPIA working document — AI tax assistance

Status: required before production approval  
Owner: to be assigned

## Processing in scope

- AI tax conversations and tax-risk classification;
- uploaded payslips, invoices, returns and financial statements;
- administrator review of flagged conversations;
- consultant matching and transfer of tax-issue descriptions;
- use of external AI, hosting and storage providers.

## Why a DPIA is appropriate

The service can process financial information at scale, infer user circumstances, handle documents containing third-party information, and influence tax/compliance decisions. These factors may create a high risk to rights and freedoms if information is disclosed, inaccurate outputs are relied upon, or profiling is misunderstood.

## Risks requiring assessment

| Risk | Possible harm | Existing control | Additional decision/action |
|---|---|---|---|
| Excessive data in uploaded documents | identity theft, financial exposure | just-in-time minimisation warnings | automatic redaction/scanning and approved deletion period |
| Unauthorised administrator access | confidentiality loss | admin role checks and entity rules | MFA, access reviews, monitoring and least-privilege testing |
| AI inaccuracy or outdated tax rules | financial loss or non-compliance | disclaimers and human-consultant pathway | source governance, effective-date versioning and test evidence |
| Sensitive inference/profiling | unfair treatment or distress | human-review request pathway | document purpose, necessity, lawful basis and objection handling |
| Cross-border processing | loss of regulatory protection | processor disclosure in notice | transfer map, adequacy/SCC/IDTA assessment and TIA |
| Failure to delete from processors/backups | excessive retention | retention-review control | verified deletion workflow and processor commitments |
| Consultant misuse of customer details | privacy breach | assigned-record access and confidentiality notice | contractual terms, training, access logs and sanctions |
| Account compromise | exposure of tax records | Base44 authentication and SSO | enforce MFA for admins, session policy and incident detection |

## Required sign-off

Record necessity and proportionality, consultation performed, residual risk, mitigating actions, owner, deadline, DPO advice and executive approval. Consult the competent supervisory authority before processing if high residual risk cannot be reduced.
