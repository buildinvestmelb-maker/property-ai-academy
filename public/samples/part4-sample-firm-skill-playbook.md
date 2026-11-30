---
name: au-tender-scope-gap-audit
description: Audit 3 anonymised subcontractor or head-contractor tenders to expose scope exclusions, provisional sum traps, GST basis mismatches, and draft Post-Tender Clarification Questions (PTQs).
practice_owner: Commercial Quantity Surveying Practice Lead (AIQS / RICS)
version: 1.2.0
review_cycle: Quarterly
rics_risk_tier: AMBER - Controlled (Approved Zero-Training Enterprise Workspace Only)
---

# Firm Practice Playbook — Australian 3-Bidder Tender Scope-Gap Audit

## 1. Pre-Flight Redaction & Data Boundary Rules
- Verify all bidder company names, ABNs, estimator signatures, and real site addresses are replaced with `[BIDDER-A]`, `[BIDDER-B]`, `[BIDDER-C]`, and `[PROJECT-CODE]`.
- Reject any unredacted client confidential file or personal contact list before prompting.
- Read-only connector boundary: if reading from SharePoint/Procore via Enterprise Search or MCP, confirm every document is current tender revision (exclude `_SUPERSEDED` folders).

## 2. Deterministic Math Boundary (Strict Prohibition)
- **NEVER** sum extended tender totals, add 10% GST, compute `$/sqm` rates, or recommend contract award inside chat prose.
- Output structured CSV/Markdown rows so all financial equalisation runs inside the firm's audited Excel tender template.

## 3. Mandatory Six-Point Australian Scope-Gap Checklist
Check every bidder across all six high-risk commercial areas:
1. Authority Headworks, Utility Mains & Kiosk Substations
2. Rock Excavation (>5 MPa / >10 MPa UCS), Groundwater Dewatering & Contaminated Spoil Levies
3. Adjoining Party Walls, Underpinning, Dilapidation Surveys & Vibration Monitoring
4. Understated Provisional Sums (PS) & Prime Cost (PC) Allowances compared with peer fixed bids
5. Preliminaries Duration, Street Gantries, Council Hoarding Permits & Road Occupancy Fees
6. GST Basis (EX vs INC GST), Quote Validity Windows, Escalation/Rise-and-Fall & D&C Novation Caps

## 4. Required Output Schema
- **Table 1:** Scope-Gap & Equalisation Matrix (`Trade Item | Bidder A | Bidder B | Bidder C | Source Row/Note | Excel Equalisation Action`)
- **Table 2:** Numbered Post-Tender Clarification Questions (PTQs) grouped by anonymised bidder
- **Missing Data Rule:** Write `NOT STATED IN RETURN` whenever a bidder omits a commercial condition.

## 5. Mandatory Sign-Off & RICS Governance Trigger
End every output with:
> *"Draft commercial scope analysis only. All normalised totals, $/sqm benchmarks, GST verification, and tender award recommendations require deterministic Excel verification, a logged Written Reliability Decision, and qualified Quantity Surveyor sign-off."*
