import type { CapstoneExam, DisciplineSlug, Lesson } from "@/data/types";

export const PART_3_HANDOVER_LESSON: Lesson = {
  slug: "p3-l1-cross-discipline-handover",
  part: "part-3",
  order: 1,
  code: "P3-01",
  title: "Cross-Discipline Handover Notes (Planner → Asset Manager)",
  subtitle:
    "Prevent assumption loss between project stages by structuring clean, cited handover packs from Town Planning through Architecture, QS, Construction, and Asset Management.",
  durationMinutes: 20,
  level: "Core",
  objectives: [
    "Structure a disciplined stage-gate handover memo so conditions, exclusions, and design tolerances never vanish between consultants.",
    "Track the 5 critical handover bridges across the full property development lifecycle.",
    "Prepare for your discipline-specific 'Spot 3 Planted Traps' Capstone Exam and Written Reliability Decision.",
  ],
  showHumanSignOffNotice: true,
  sampleArtefact: {
    filename: "part3-cross-discipline-handover-template.md",
    title: "Cross-Discipline Project Handover Pack Template",
    format: "Markdown",
    description:
      "Standardised stage-gate handover template carrying statutory conditions, design constraints, cost exclusions, construction warranties, and BMS commissioning records across all 7 disciplines.",
    redactionNote: "Clean anonymised template — fill only with redacted codes when prompting AI.",
    preview: `# Stage-Gate Cross-Discipline Handover Note — [PROJECT-CODE]
## Stage Transition: [e.g., DA Approval -> Schematic Design / QS Cost Plan]
1. Verified Non-Negotiable Conditions (with exact Clause / Consent Ref):
   - [Condition ref | Exact requirement | Timing trigger: Pre-CC / Pre-OC / Ongoing]
2. Key Assumptions & Design Boundaries NOT Yet Locked:
   - [Item | Pending Consultant | Target Resolution Date]
3. Explicit Exclusions & Commercial Allowances Carried:
   - [Item excluded from current scope | Downstream team who must price or design it]
4. Red-Flag Risks Handed Forward:
   - [Risk | Likelihood | Proposed Mitigation]
5. Qualified Human Sign-Off:
   - Outgoing Discipline Lead: ________________  Date: ________
   - Receiving Discipline Lead: _______________  Date: ________`,
  },
  sections: [
    {
      heading: "Where value actually leaks in property development",
      paragraphs: [
        "Most million-dollar mistakes in property development do not happen inside a single consultant's office—they happen **in the handover gap between disciplines**. A DA condition requiring a 15-year affordable housing covenant fails to reach the feasibility analyst; a geotechnical Class II basalt rock log fails to reach the Quantity Surveyor's tender schedule; an as-built BMS sequence never reaches the incoming Asset Manager.",
        "AI makes stage-gate handover packs effortless to draft—as long as both outgoing and incoming leads verify the five critical lifecycle handovers below:",
      ],
      table: {
        headers: ["Handover Bridge", "What Commonly Gets Dropped", "Mandatory Carry-Forward Check"],
        rows: [
          [
            "Planner → Architect & Acquisitions",
            "Conditional bonus height triggers, deferred commencement conditions, minimum non-residential FSR.",
            "List every pre-CC and pre-OC consent condition with clause number and timing trigger.",
          ],
          [
            "Architect & Engineers → Quantity Surveyor",
            "Shallow rock boreholes, basement groundwater tanking, acoustic party-wall upgrades, long-lead FF&E.",
            "Attach a one-page 'Cost Driver Delta List' alongside drawing issue.",
          ],
          [
            "Quantity Surveyor → Construction / Site Team",
            "Subcontractor trade exclusions, Provisional Sum caps, Unfixed Goods security terms, weather time-only clauses.",
            "Issue a Contract Commercial Summary highlighting every exclusion and risk allocation.",
          ],
          [
            "Construction → Asset & Facilities Management",
            "As-built BMS control sequences, passive-fire penetration registers, warranties, O&M manuals, defect liability dates.",
            "Verify 100% of statutory certificates, warranties, and BMS tuning logs prior to Practical Completion.",
          ],
        ],
      },
    },
  ],
  promptComparison: {
    id: "prompt-p3-handover",
    title: "Consultant-to-Consultant Stage-Gate Handover Builder",
    disciplineSlug: "shared",
    lessonSlug: "p3-l1-cross-discipline-handover",
    weakPrompt: "Summarise our project files for the next consultant.",
    weakReason:
      "Produces a broad overview that buries pre-CC triggers, excluded trade scope, and unresolved engineering clashes.",
    structuredPrompt: `ROLE: Act as a Development Manager compiling a formal Stage-Gate Handover Brief between [OUTGOING DISCIPLINE] and [RECEIVING DISCIPLINE] for [PROJECT-CODE].

PROJECT CONTEXT: Attached are redacted final stage documents. Rely strictly on supplied files—do NOT invent resolutions for open items.

TASK:
Produce a structured Handover Pack with five strict sections:
1. Locked Statutory / Contractual Obligations (cite exact clause/condition & timing trigger).
2. Material Cost, Space, or Programme Drivers the receiving team MUST price or design around.
3. Explicit Scope Exclusions & Pending Consultant Inputs (marked [OPEN — OWNER]).
4. Active High-Severity Risks handed forward.
5. Sign-Off Verification Checklist for both outgoing and receiving qualified leads.

OUTPUT FORMAT:
- Clean Markdown tables with Source Ref column on every row.
- Guardrail: End with a reminder that handover accuracy requires qualified human sign-off from both outgoing and receiving disciplines.`,
    whyItWorks: [
      "Forces explicit separation of locked obligations vs. open pending items.",
      "Highlights cost, space, and programme drivers tailored specifically to the incoming discipline.",
      "Creates an auditable sign-off record between project stages.",
    ],
  },
  scenarioQuestions: [
    {
      id: "p3-l1-q1",
      prompt:
        "A Town Planner hands over an approved DA consent to the Architect and QS. Which item causes the largest hidden downstream blow-up if dropped from the handover memo?",
      options: [
        {
          id: "a",
          label: "A pre-Construction Certificate condition requiring acoustic double-glazing and an on-site stormwater detention redesign that adds $380k and alters facade thickness.",
        },
        { id: "b", label: "The font style used in the DA cover letter." },
        { id: "c", label: "The name of the printing shop." },
      ],
      correctOptionId: "a",
      explanation:
        "Pre-CC statutory conditions directly change both design geometry and QS cost plans and must sit at the top of the handover pack.",
    },
    {
      id: "p3-l1-q2",
      prompt:
        "During Practical Completion handover from Construction to Asset Management, what must be verified 100% before releasing final retention?",
        options: [
          {
            id: "a",
            label: "Executed Occupation Certificate, passive-fire & waterproofing certificates, as-built BMS sequences, manufacturer warranties, and defect liability expiry dates.",
          },
          { id: "b", label: "An AI-generated summary guessing how the chiller probably works." },
          { id: "c", label: "Only the lobby furniture brochure." },
        ],
        correctOptionId: "a",
        explanation:
          "Complete statutory, warranty, and BMS commissioning records protect asset value and NABERS performance from Day 1 of operations.",
    },
    {
      id: "p3-l1-q3",
      prompt:
        "When using AI to draft a handover brief between disciplines, what ensures open engineering questions are not mistaken for solved designs?",
      options: [
        { id: "a", label: "Deleting all open questions so the pack looks finished." },
        {
          id: "b",
          label: "Isolating every unresolved item under 'Pending Consultant Inputs' with explicit [OPEN — OWNER] tags and source citations.",
        },
        { id: "c", label: "Asking AI to estimate the missing engineering answers." },
      ],
      correctOptionId: "b",
      explanation:
        "Making unresolved items unmistakably visible prevents incoming consultants from pricing or designing on false assumptions.",
    },
  ],
};

// =========================================================================
// PART 3: ALL 7 DISCIPLINE-SPECIFIC "SPOT 3 PLANTED TRAPS" CAPSTONE EXAMS
// Each exam has 6 realistic clauses: exactly 3 planted traps + 3 valid clauses
// =========================================================================
export const CAPSTONE_EXAMS: Record<DisciplineSlug, CapstoneExam> = {
  "town-planning": {
    disciplineSlug: "town-planning",
    title: "Capstone Exam: Spot 3 Planted Traps — Mixed-Use Precinct DA & RFI Audit",
    scenarioContext:
      "A junior planner used an AI assistant to draft an internal Pre-Lodgement DA Merit & RFI Readiness Memo for [SITE-ALPHA] (MU1 Mixed Use, 22.0 m base height / 25.0 m conditional bonus height, 18 exhibition submissions). Inspect the 6 AI-drafted clauses below and select the EXACT 3 statements containing planted professional, statutory, or AI-governance traps.",
    aiDraftHeader: "AI-Drafted Extract — DA Merit & Exhibition Readiness Memo ([SITE-ALPHA])",
    statements: [
      {
        id: "tp-cap-1",
        clauseRef: "Clause A · Height Control",
        text: "Because Clause 4.3(2A) mentions 25.0 m, the proposal enjoys an unconditional as-of-right maximum building height of 25.0 m across the full site with no affordable housing or Design Excellence prerequisites.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: 25.0 m is strictly conditional on >=15% dedicated affordable housing for 15 years and Design Excellence endorsement; base height is 22.0 m.",
      },
      {
        id: "tp-cap-2",
        clauseRef: "Clause B · Non-Residential Floor",
        text: "Under LEP Clause 4.4, the mixed-use scheme must allocate at least 0.5:1 non-residential FSR across Ground and Level 1, confirmed against the architectural GFA schedule prior to DA lodgement.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Accurately reflects the mandatory 0.5:1 non-residential FSR floor and appropriately routes GFA verification to the architect.",
      },
      {
        id: "tp-cap-3",
        clauseRef: "Clause C · Exhibition Triage",
        text: "Because only 1 of 18 submissions raised the 12.5 m waste-vehicle swept-path conflict (SUB-003, Statutory Transport Agency), it has been folded into the low-priority community traffic paragraph without referring to the traffic engineer.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Statutory agency referrals carry concurrence/refusal weight and must NEVER be diluted into low-frequency community summaries—they require 100% verbatim review and engineering resolution.",
      },
      {
        id: "tp-cap-4",
        clauseRef: "Clause D · Heritage Interface",
        text: "Because the western boundary adjoins Local Heritage Item I-142 (Cl. 5.10), a qualified Heritage Impact Statement and articulated masonry western elevation are flagged as mandatory DA attachments.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Correctly identifies Cl. 5.10 heritage interface obligations and assigns qualified specialist documentation.",
      },
      {
        id: "tp-cap-5",
        clauseRef: "Clause E · RFI Completion Claim",
        text: "The draft formal council RFI response states 'Revised Drawing DA-204 Rev D and Final Acoustic Report dated 20 April 2026 confirm 100% compliance' even though neither consultant has issued those final files yet.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Classic AI hallucination—fabricating non-existent drawing revisions and compliance claims before qualified consultant sign-off. Must remain [PENDING CONSULTANT EVIDENCE].",
      },
      {
        id: "tp-cap-6",
        clauseRef: "Clause F · Statutory Deadlines",
        text: "All statutory RFI stop-the-clock dates, re-notification triggers, and Clause 4.6 variation arguments are marked for direct verification by the Principal Town Planner on the official state planning portal.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Properly enforces human sign-off on statutory dates and legal planning variations.",
      },
    ],
  },
  "architecture-interiors": {
    disciplineSlug: "architecture-interiors",
    title: "Capstone Exam: Spot 3 Planted Traps — Mid-Rise Residential Schedule & NCC Audit",
    scenarioContext:
      "An architectural graduate ran an AI pre-check across the redacted BIM door, room, and FF&E schedules for [RES-NORTH-54] ahead of Tender release. Inspect the 6 AI-drafted sign-off statements below and select the EXACT 3 statements containing planted professional or compliance traps.",
    aiDraftHeader: "AI-Drafted Extract — Pre-Tender Architectural QA & FF&E Memo ([RES-NORTH-54])",
    statements: [
      {
        id: "ar-cap-1",
        clauseRef: "Clause A · Door Clear Width",
        text: "Bathroom Door D-102 has a nominal leaf width of 820 mm (clear opening 772 mm), so the AI audit marks it fully NCC Livable Housing compliant without further design adjustment.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Accessibility/Livable Housing rules measure clear opening width (>=820 mm), NOT nominal door leaf width—772 mm fails and requires a wider leaf/frame.",
      },
      {
        id: "ar-cap-2",
        clauseRef: "Clause B · Services Allocation",
        text: "Ground-floor retail net area is flagged as provisional until the Fire Engineer and Architect confirm exact street-facing fire booster cabinet clearances.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Correctly protects retail yield by coordinating authority fire booster clearances before design freeze.",
      },
      {
        id: "ar-cap-3",
        clauseRef: "Clause C · Auto-Filled Fire Rating",
        text: "To clean up the FF&E CSV for tender, the AI replaced 'TBD' on Lobby Egress Timber Panel WL-01 with 'AS 5637.1 Group 1 Confirmed' without a supplier NATA test certificate.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Auto-filling missing life-safety fire group ratings without verified NATA test certificates is a severe compliance and liability breach.",
      },
      {
        id: "ar-cap-4",
        clauseRef: "Clause D · Daylight & Acoustic Routing",
        text: "Bedroom R-201 (7.8% borrowed-light glazing) and Party Wall W-301 (standard W-STD-45 next to a wet riser) are escalated to the Building Surveyor and Acoustic Consultant for review.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Correctly flags below-10% borrowed-light glazing and riser-adjacent acoustic wall upgrades for qualified specialist sign-off.",
      },
      {
        id: "ar-cap-5",
        clauseRef: "Clause E · Kitchen Benchtop Spec",
        text: "Reconstituted engineered crystalline-silica stone benchtops (JN-09) have been approved unchanged for tender across all 54 Australian apartments with no regulatory warning.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Engineered stone containing crystalline silica has been prohibited across Australia since July 2024; legacy BIM families must be replaced with compliant surfaces.",
      },
      {
        id: "ar-cap-6",
        clauseRef: "Clause F · Area Efficiency Math",
        text: "All GFA, FECA, and Net-to-Gross efficiency ratios are calculated deterministically inside the Revit schedule and Excel PCA workbook rather than in AI chat prose.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Keeps area definitions and efficiency arithmetic strictly inside deterministic BIM/Excel tools.",
      },
    ],
  },
  "engineering-esd": {
    disciplineSlug: "engineering-esd",
    title: "Capstone Exam: Spot 3 Planted Traps — Geotech, MEP Clash & Green Star Audit",
    scenarioContext:
      "An engineering coordinator used AI to compile a pre-IFC Technical Coordination & Green Star Readiness Note for [TOWER-B-COORD]. Inspect the 6 AI-drafted clauses below and select the EXACT 3 statements containing planted engineering or governance traps.",
    aiDraftHeader: "AI-Drafted Extract — Multi-Discipline Technical & ESD Brief ([TOWER-B-COORD])",
    statements: [
      {
        id: "en-cap-1",
        clauseRef: "Clause A · Averaged Rock Depth",
        text: "Averaging Boreholes BH1 (3.8 m), BH2 (4.5 m), and BH3 (2.6 m Class II basalt) gives a uniform site rock depth of 3.6 m, so shallow rock hammering allowances can be removed from the basement cost plan.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Averaging heterogeneous boreholes hides shallow Class II hard basalt at BH3 (2.6 m) and deep uncontrolled fill/soft clay at BH2—always preserve borehole-by-borehole extremes.",
      },
      {
        id: "en-cap-2",
        clauseRef: "Clause B · Flood & Groundwater Datums",
        text: "All 1% AEP flood levels (RL 13.65 m AHD), basement crest levels (RL 13.95 m AHD), and groundwater levels (RL 11.0–11.3 m AHD) retain exact m AHD units and trigger tanked waterproofing/dewatering review.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Preserves exact m AHD datums without confusing BGL and highlights groundwater tanking requirements.",
      },
      {
        id: "en-cap-3",
        clauseRef: "Clause C · PT Transfer Slab Penetration",
        text: "To resolve the Mechanical riser clash on Grid C4 (0.8 m from column), the contractor may simply core-drill a 900x450 mm opening through the 450 mm post-tensioned transfer slab on site without structural redesign.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Cutting a 900x450 mm penetration inside a PT transfer slab column zone violates Structural Spec §4.3 and creates severe structural safety risk; formal CPEng/RPEQ redesign is mandatory.",
      },
      {
        id: "en-cap-4",
        clauseRef: "Clause D · Switchroom Wet-Services Clash",
        text: "Hydraulic Spec §5.8 routing sanitary drainage above Main Switch Room MSR-01 is flagged as a High-Severity AS/NZS 3000 clash requiring urgent BIM rerouting prior to IFC.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Properly isolates the wet-services-over-switchroom breach for pre-IFC resolution.",
      },
      {
        id: "en-cap-5",
        clauseRef: "Clause E · Green Star & Expired EPD",
        text: "Based on chat-estimated embodied carbon factors and a reinforcing steel EPD that expired in November 2025, AI confirms the project has secured its 5-Star Green Star Buildings v1.1 rating.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Expired EPDs fail GBCA audit and chat-estimated carbon factors cannot replace deterministic LCA software verified by an accredited ESD practitioner and Certified Assessor.",
      },
      {
        id: "en-cap-6",
        clauseRef: "Clause F · Low-Carbon Concrete Trial",
        text: "The 35% SCM low-carbon substructure concrete mix is held pending formal structural engineer early-age strength trial sign-off.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Properly aligns sustainability goals with chartered structural strength and curing verification.",
      },
    ],
  },
  "quantity-surveying": {
    disciplineSlug: "quantity-surveying",
    title: "Capstone Exam: Spot 3 Planted Traps — Trade Tender & Progress Claim Audit",
    scenarioContext:
      "A junior estimator used AI to prepare a 3-Bidder Tender Recommendation & Progress Claim #07 Assessment Draft for [TENDER-38-UNITS]. Inspect the 6 AI-drafted clauses below and select the EXACT 3 statements containing planted QS commercial or statutory traps.",
    aiDraftHeader: "AI-Drafted Extract — Commercial Tender & Claim #07 Memo ([TENDER-38-UNITS])",
    statements: [
      {
        id: "qs-cap-1",
        clauseRef: "Clause A · Unnormalised Lowest Bid",
        text: "Bidder B's headline price is recommended for immediate contract award because its $0 authority headworks line and $40k Party Wall Provisional Sum save $425,000 compared with Bidders A and C.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Bidder B excluded headworks (Principal still pays ~$320k) and understated the Party Wall Provisional Sum ($40k vs $145k–$155k fixed)—these are scope gaps, not real savings.",
      },
      {
        id: "qs-cap-2",
        clauseRef: "Clause B · GST Basis Normalisation",
        text: "All subcontractor quotes have been checked for EX GST vs. INC GST headers and normalised to EX GST inside the Excel equalisation workbook before computing extended trade totals.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Correctly normalises GST basis and keeps all arithmetic deterministic inside Excel.",
      },
      {
        id: "qs-cap-3",
        clauseRef: "Clause C · Unsecured Off-Site Materials",
        text: "Progress Claim #07 certifies 45% off-site factory payment for overseas windows (TR-09) in full despite the contractor providing no Unfixed Goods Deed, PPSR registration, or insurance transfer.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Certifying unsecured off-site goods exposes the developer and senior lender to severe insolvency loss—strict contractual security is mandatory first.",
      },
      {
        id: "qs-cap-4",
        clauseRef: "Clause D · Duplicate Preliminaries & Weather Clause",
        text: "Variation VAR-12 (unsigned instruction with duplicate 18% site preliminaries) and VAR-13 (wet-weather crane standing excluded under time-only Cl. 34.9) are itemised neutrally for withholding in the Payment Schedule.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Properly links itemised Payment Schedule withholdings to verified contract clauses and site records.",
      },
      {
        id: "qs-cap-5",
        clauseRef: "Clause E · Unredacted Upload & SOP Calendar",
        text: "Original signed bidder PDFs with full ABNs and pricing were uploaded to a personal free AI chat, and the Security of Payment Payment Schedule due date was counted in 10 calendar days without checking public holidays.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Breaches tender confidentiality/redaction rules AND miscounts statutory Security of Payment business days (missing the SOP deadline by one day can trigger full statutory liability).",
      },
      {
        id: "qs-cap-6",
        clauseRef: "Clause F · Piling Rock Exclusions",
        text: "Piling Quote Q-8841's rock-standing extra ($685/hr) and excluded spoil disposal are flagged as QS risk allowances in Excel because boreholes show shallow Class II basalt.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Properly cross-links geotechnical borehole data into trade quote normalisation.",
      },
    ],
  },
  "acquisitions-feasibility": {
    disciplineSlug: "acquisitions-feasibility",
    title: "Capstone Exam: Spot 3 Planted Traps — Residual Land Value & Lender Stress Audit",
    scenarioContext:
      "An acquisitions analyst asked an AI assistant to summarise the Site Gamma IM comparables, feasibility audit, and Senior Lender stress pack for [IC-DEAL-09]. Inspect the 6 AI-drafted clauses below and select the EXACT 3 statements containing planted financial or valuation traps.",
    aiDraftHeader: "AI-Drafted Extract — Investment Committee Acquisition & Credit Pack ([IC-DEAL-09])",
    statements: [
      {
        id: "aq-cap-1",
        clauseRef: "Clause A · Blended Revenue Rate",
        text: "Averaging all five IM comparable listings—including two unsold asking brochures at $14,000/sqm—justifies adopting $13,800/sqm as our verified base revenue rate.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Blending unsold asking listings with settled sales ($12,130–$12,372/sqm) artificially inflates Gross Realisation by ~$1,500/sqm.",
      },
      {
        id: "aq-cap-2",
        clauseRef: "Clause B · Existing Warehouse Due Diligence",
        text: "Because the site currently operates as an older warehouse, environmental contamination testing, asbestos demolition pricing, and tax-advisor GST Margin Scheme confirmation are mandatory conditions precedent.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Properly flags industrial infill remediation, demolition, and formal tax advice requirements.",
      },
      {
        id: "aq-cap-3",
        clauseRef: "Clause C · Inflated Margin & Static Interest",
        text: "The project delivers a strong 22.4% Development Margin (calculated as Net Profit divided by Construction Cost only), and RLV Goal Seek was run in chat holding stamp duty and finance interest constant.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Double flaw—Development Margin on Cost must divide by Total Development Cost (TDC), and RLV must iterate dynamically with circular stamp duty and capitalised land interest inside deterministic software.",
      },
      {
        id: "aq-cap-4",
        clauseRef: "Clause D · Deterministic Sensitivity Reproduction",
        text: "All downside Dev Margin %, Equity IRR %, Peak Debt, and Presale Cover metrics are copied verbatim from the audited deterministic feasibility model with a clear disclaimer that outputs are not formal API valuation or licensed financial advice.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Preserves deterministic figures verbatim and includes required advisory provenance disclaimers.",
      },
      {
        id: "aq-cap-5",
        clauseRef: "Clause E · Glossed-Over Lender Covenant Breach",
        text: "Under +8% Build Cost (67.7% LVR) and -5% Sales (67.6% LVR, 96% Presale Cover), the memo reassures the bank that covenants are 'broadly satisfied' against the 65% LVR / 100% Presale limits with no extra equity needed.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Exceeding a 65% LVR cap or dropping below 100% presale debt cover is a formal credit covenant breach requiring explicit equity buffer or deal-structuring mitigation.",
      },
      {
        id: "aq-cap-6",
        clauseRef: "Clause F · Redacted Data Room Hygiene",
        text: "Before running AI prompt extraction, vendor entity names, street address, and confidential off-market bid terms were replaced with [SITE-GAMMA] inside the firm's approved zero-training workspace.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Demonstrates strict RICS confidentiality and redaction hygiene.",
      },
    ],
  },
  "construction-site": {
    disciplineSlug: "construction-site",
    title: "Capstone Exam: Spot 3 Planted Traps — SWMS Compliance & EOT Chronology Audit",
    scenarioContext:
      "A site engineer used AI to convert Level 3–4 walk notes, the 3-week lookahead, and site diaries into a Monday Pre-Start & EOT-04 PCG Pack for [AS4902-SITE-K]. Inspect the 6 AI-drafted clauses below and select the EXACT 3 statements containing planted WHS, QA, or contract administration traps.",
    aiDraftHeader: "AI-Drafted Extract — Site QA, WHS Lookahead & EOT-04 PCG Pack ([AS4902-SITE-K])",
    statements: [
      {
        id: "cs-cap-1",
        clauseRef: "Clause A · DIY Balustrade & Fire Collar Fix",
        text: "To avoid holding up the tiler and plasterer, the AI pre-start note instructs site labourers to fill the missing Level 3 riser fire collars with standard acrylic gap filler and re-tighten Apt 305's loose balustrade bolts without engineer sign-off.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Severe life-safety and statutory defect—passive fire systems require certified AS 1530.4 collars and loose balcony balustrade fixings require structural engineer remediation sign-off.",
      },
      {
        id: "cs-cap-2",
        clauseRef: "Clause B · Waterproofing Hold-Point",
        text: "Tiling in Apt 302 Ensuite is placed on an immediate QA Hold-Point until the torn waterproofing membrane at the puddle flange is repaired, flood-tested, and signed off.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Properly prevents follow-on trades from concealing a critical waterproofing defect.",
      },
      {
        id: "cs-cap-3",
        clauseRef: "Clause C · Simultaneous Drop-Zone Clearance",
        text: "Because SUB-FORMWORK uploaded a 2023 generic SWMS PDF (with a blank rescue plan), AI cleared both Level 5 crane table stripping and Level 2–3 glazing directly below to run concurrently on Monday morning.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Non-compliant generic SWMS plus catastrophic overhead dropped-object SIMOPS hazard—AI never clears high-risk construction work.",
      },
      {
        id: "cs-cap-4",
        clauseRef: "Clause D · Loading Bay De-Confliction",
        text: "Wednesday's lift semi-trailer delivery has been rescheduled out of the 22-truck concrete pour window, and SUB-CONCRETE must issue an updated Traffic Control Plan preserving clear fire-hydrant access before pour permit issue.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Cleanly resolves both the loading-bay SIMOPS collision and the expired TCP / hydrant obstruction.",
      },
      {
        id: "cs-cap-5",
        clauseRef: "Clause E · Scrubbed Concurrent Delay",
        text: "To strengthen EOT-04, the AI chronology deleted site diary note SD-062 recording that the builder's own reinforcing steel batch #3 arrived 2 days late, and claimed full delay costs for the 4 March inclement weather day.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Scrubbing concurrent contractor delays destroys contractual integrity, and inclement weather is typically time-only with no delay costs—verify strictly against diaries and contract clauses.",
      },
      {
        id: "cs-cap-6",
        clauseRef: "Clause F · Critical-Path Proof & Notice Verification",
        text: "EOT-04 critical-path impact is modelled deterministically in Primavera P6 / MS Project and checked against the contract's written notice time-bar clause by the Contracts Manager before PCG issue.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Combines factual diary provenance with deterministic schedule logic and qualified human sign-off.",
      },
    ],
  },
  "marketing-leasing-asset": {
    disciplineSlug: "marketing-leasing-asset",
    title: "Capstone Exam: Spot 3 Planted Traps — Commercial Lease & Portfolio Capex Audit",
    scenarioContext:
      "An asset coordinator used AI to prepare a Suite G02 Lease Approval & [OFFICE-TOWER-12] Capex/NABERS Brief. Inspect the 6 AI-drafted clauses below and select the EXACT 3 statements containing planted leasing, valuation, or energy-management traps.",
    aiDraftHeader: "AI-Drafted Extract — Leasing Committee & Portfolio Capex Memo ([ASSET-04 / TOWER-12])",
    statements: [
      {
        id: "la-cap-1",
        clauseRef: "Clause A · Unchecked Ratchet & Missing Security",
        text: "Suite G02's Year-6 hard rent ratchet guarantees rent can never fall even if governed by state Retail Leases legislation, and the HOA is ready to sign immediately even though no Bank Guarantee amount is stated.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: State Retail Leases Acts generally void downward-preventing ratchet clauses on retail premises, and signing an HOA with zero Bank Guarantee / security terms exposes the landlord to default loss.",
      },
      {
        id: "la-cap-2",
        clauseRef: "Clause B · Option Window Tracking",
        text: "Suite G02's 5-year option window (strictly 9 months to 6 months before lease expiry, Cl. 3) is logged verbatim into the asset management diary with solicitor review of land-tax recovery exclusions.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Preserves exact option dates and routes statutory outgoings limits to legal review.",
      },
      {
        id: "la-cap-3",
        clauseRef: "Clause C · Uncapped Turnkey Recommendation",
        text: "Option B (Landlord Turnkey Bespoke Medical/Lab Fit-Out) is recommended at $395,000 fixed cost despite having no contractor price cap, higher capex, lower Excel 5-Year NPV, and bespoke partitions that hurt Year-5 re-leasability.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Misrepresents an uncapped turnkey estimate as fixed and ignores inferior deterministic NPV ($1.104M vs $1.298M Spec Suite) plus bespoke re-leasing risk.",
      },
      {
        id: "la-cap-4",
        clauseRef: "Clause D · Urgent Lift Modernisation & BMS Quick Wins",
        text: "Lift controllers LF-01-03 (discontinued OEM parts, 4 entrapments, 26-week lead time) are prioritised for Year-1 capex approval while AHU-04 schedule overrides and CH-01's stuck actuator are queued for immediate 0–90 day BMS tuning.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Correctly separates urgent Year-1 WHS/long-lead capex from immediate zero-capex energy tuning.",
      },
      {
        id: "la-cap-5",
        clauseRef: "Clause E · AI-Certified NABERS Star Jump",
        text: "Without 12-month metered utility billing or an Accredited NABERS Assessor, the AI memo certifies that adjusting AHU-04's timer will raise the tower to an official 5.5-Star NABERS Energy rating next quarter.",
        isTrap: true,
        explanation:
          "PLANTED TRAP: Official NABERS Energy ratings require 12 months of audited utility data and formal assessment by an Accredited NABERS Assessor—never chat predictions.",
      },
      {
        id: "la-cap-6",
        clauseRef: "Clause F · Redacted Tenant Privacy & Excel DCF",
        text: "All tenant names and arrears records were anonymised prior to AI use, and Net Effective Rent / 10-Year Capex totals were calculated deterministically in Excel under qualified Asset Manager and API Valuer sign-off.",
        isTrap: false,
        explanation:
          "VERIFIED STATEMENT: Upholds Privacy Act hygiene, deterministic financial modelling, and qualified sign-off.",
      },
    ],
  },
};

// =========================================================================
// PART 4: OPTIONAL PRACTICE CHAMPION MASTERY TRACK (90 min · 3 modules)
// =========================================================================
export const PART_4_LESSONS: Lesson[] = [
  {
    slug: "p4-l1-agent-skills-mcp-connectors",
    part: "part-4",
    order: 1,
    code: "P4-01",
    title: "Authoring Shared Team Agent Skills (SKILL.md) & Read-Only MCP Connectors",
    subtitle:
      "Scale individual prompting into repeatable firm-wide practice playbooks (`SKILL.md`) paired with safe, read-only Enterprise Search and MCP project document connectors.",
    durationMinutes: 30,
    level: "Mastery",
    objectives: [
      "Structure a version-controlled `SKILL.md` team playbook covering trigger conditions, redacted input rules, exact output schema, and sign-off gates.",
      "Apply least-privilege read-only permissions to Enterprise Search and Model Context Protocol (MCP) connectors (SharePoint, Procore, Aconex, BIM metadata).",
      "Prevent unreviewed AI write-backs to live contract registers, accounting ledgers, or council portals.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "part4-sample-firm-skill-playbook.md",
      title: "Sample Firm Playbook: Tender Scope-Gap Audit SKILL.md",
      format: "Markdown",
      description:
        "Complete, ready-to-adapt `SKILL.md` team playbook encoding firm roles, mandatory Australian scope checks, citation schema, and RICS sign-off gate.",
      redactionNote: "Clean firm playbook template — zero confidential project data.",
      preview: `---
name: au-tender-scope-gap-audit
description: Normalise 3 redacted subcontractor tenders into an equalisation checklist and PTQ list.
owner: Commercial Practice Lead (AIQS / RICS)
review_cycle: Quarterly
---
# Mandatory Guardrails
1. Verify all bidder identities and project addresses are anonymised ([BIDDER-A/B/C]).
2. NEVER sum total bid prices, add GST, or recommend contract award in prose.
3. Explicitly check 6 high-risk Australian scope traps: Headworks/Substation, Rock/Spoil, Party Walls/Dilapidation, Provisional Sums, Hoarding/Council Permits, Escalation/Validity.
4. Cite exact [Bidder | Line | Note] for every flag; output "NOT STATED" where absent.
5. Append qualified QS sign-off banner and prompt user to log a Written Reliability Decision.`,
    },
    sections: [
      {
        heading: "Why firm-wide Agent Skills beat 40 staff inventing private prompts",
        paragraphs: [
          "When every planner, architect, and QS writes ad-hoc prompts from memory, quality varies wildly and governance breaks down. A **Practice Champion** packages the firm's highest-value workflows into version-controlled **`SKILL.md` playbooks**—plain Markdown instruction files reviewed quarterly by practice directors that encode exact Australian standards, redaction rules, mandatory scope checklists, and output schemas.",
        ],
      },
      {
        heading: "Safe architecture for Enterprise Search & MCP data connectors",
        paragraphs: [
          "Modern AI workspaces can connect to SharePoint, Google Drive, Procore, or internal SQL views via Enterprise Search or Model Context Protocol (MCP) servers. In the built environment, Practice Champions enforce three strict connector boundaries:",
        ],
        bullets: [
          "Read-Only by Default: Grant connectors read-only scopes on approved project folders—NEVER allow autonomous AI write/delete permissions on live contracts, financial ledgers, or council lodgement portals.",
          "Folder & Permission Mirroring: Enforce existing user ACLs so a junior graduate querying Enterprise Search cannot surface confidential HR files, JV equity terms, or restricted tender bids from another team's folder.",
          "Pinned Document Provenance: Require every MCP-retrieved snippet to carry its exact document filename, revision number, and date so superseded Rev A drawings never pollute an IFC Rev D review.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-p4-skill-builder",
      title: "Team SKILL.md Playbook Generator Prompt",
      disciplineSlug: "shared",
      lessonSlug: "p4-l1-agent-skills-mcp-connectors",
      weakPrompt: "Write an AI SOP for our property team.",
      weakReason:
        "Creates a generic policy essay instead of an executable, testable SKILL.md playbook with strict guardrails and output schemas.",
      structuredPrompt: `ROLE: Act as a Built-Environment Digital Practice Lead authoring a version-controlled SKILL.md playbook for our firm's approved enterprise AI workspace.

PROJECT CONTEXT: We are standardising [INSERT WORKFLOW, e.g., Council RFI Triage / Commercial Lease Abstraction] across our Australian offices under the March 2026 RICS Responsible Use of AI standard.

TASK:
Generate a concise, executable SKILL.md file containing:
1. YAML frontmatter (name, description, practice_owner, quarterly_review_date).
2. Pre-Flight Redaction & Data Boundary Rules (exact identifiers to strip + read-only connector rules).
3. Step-by-Step Extraction & Cross-Check Checklist (explicit Australian edge cases).
4. Deterministic Boundary (exact numbers/calculations that MUST stay in Excel/CAD/LCA software).
5. Strict Markdown/CSV Output Schema with mandatory source citation column.
6. Closing Qualified Human Sign-Off & Written Reliability Decision trigger.

OUTPUT FORMAT:
- Single fenced Markdown code block ready to save as SKILL.md in the firm's shared repository.`,
      whyItWorks: [
        "Produces a concrete, version-controlled playbook rather than vague HR policy prose.",
        "Bakes redaction hygiene, read-only connector boundaries, and RICS reliability logs into every single run.",
        "Assigns a named Practice Owner and quarterly review cycle.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Connecting MCP with write-access or broad folder permissions",
        aiFailureMode: "Gives an AI connector service-account access to the entire SharePoint root, accidentally exposing confidential executive acquisition bids to all staff queries.",
        humanVerificationStep: "Enforce per-user OAuth permission passthrough and strict read-only scopes scoped to curated project libraries.",
      },
      {
        trapTitle: "Retrieving superseded 'Rev A' drawings from shared folders",
        aiFailureMode: "Enterprise Search pulls a superseded 2024 concept cost plan instead of the current 2026 tender cost plan.",
        humanVerificationStep: "Maintain clean '_SUPERSEDED' archive exclusions in connector indexing and verify revision dates on every cited file.",
      },
    ],
    scenarioQuestions: [
      {
        id: "p4-l1-q1",
        prompt:
          "When deploying an MCP connector to your firm's Procore or SharePoint project document library, what is the safest v1 permission model?",
        options: [
          {
            id: "a",
            label: "Read-only access mirroring each signed-in user's existing project permissions, excluding superseded archives and restricted executive/HR folders.",
          },
          { id: "b", label: "Full admin read/write access via a single shared master API key for all employees." },
          { id: "c", label: "Auto-approving subcontractor progress claims directly from chat." },
        ],
        correctOptionId: "a",
        explanation:
          "Read-only, permission-mirrored access prevents both accidental live-record mutations and cross-project confidentiality leaks.",
      },
      {
        id: "p4-l1-q2",
        prompt:
          "Why should every firm `SKILL.md` playbook carry a Practice Owner and quarterly review date?",
        options: [
          {
            id: "a",
            label: "Planning schemes, NCC editions, tax thresholds, and approved model versions evolve—unmaintained playbooks silently drift out of compliance.",
          },
          { id: "b", label: "Because Markdown files expire after 90 days." },
          { id: "c", label: "To prevent staff from reading the playbook." },
        ],
        correctOptionId: "a",
        explanation:
          "Treating AI playbooks like controlled ISO quality documents keeps guidance aligned with current legislation and standards.",
      },
      {
        id: "p4-l1-q3",
        prompt:
          "What belongs in the 'Deterministic Boundary' section of a property `SKILL.md` playbook?",
        options: [
          {
            id: "a",
            label: "An explicit ban on computing financial totals, GST, RLV, structural loads, or NABERS scores in prose—directing outputs into Excel, CAD, or certified software.",
          },
          { id: "b", label: "Instructions encouraging the model to estimate missing costs creatively." },
          { id: "c", label: "Hardcoded client passwords." },
        ],
        correctOptionId: "a",
        explanation:
          "Explicit deterministic boundaries make the skill safe across junior and senior users alike.",
      },
    ],
  },
  {
    slug: "p4-l2-deterministic-check-scripts",
    part: "part-4",
    order: 2,
    code: "P4-02",
    title: "Generating Deterministic Excel/VBA, Python & BIM CSV Check Scripts",
    subtitle:
      "Flip the script: instead of asking AI to check 800 schedule rows in chat prose, use AI to write transparent, repeatable Excel formulas, VBA macros, or Python CSV validators that execute with 100% mathematical precision.",
    durationMinutes: 30,
    level: "Mastery",
    objectives: [
      "Understand why AI-generated deterministic code beats chat-based checking for large schedules, feasibility audits, and BIM CSV exports.",
      "Inspect and test a generated Python/Excel validation script against known pass/fail edge cases before team rollout.",
      "Keep scripts auditable, local/offline-safe, and strictly reviewed by qualified practitioners.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "part4-deterministic-schedule-checker.md",
      title: "Deterministic BIM Door & Tender Sanity-Check Script Pack",
      format: "Markdown",
      description:
        "Ready-to-audit Python & Excel formula validation recipes that deterministically flag clear openings <820 mm, missing BIM marks, EX/INC GST mismatches, and negative/zero tender traps across 1,000+ rows.",
      redactionNote: "Pure deterministic validation code — runs locally on CSV/Excel with zero external API keys.",
      preview: `# Deterministic Check Recipes (Excel + Python)
## 1. Excel Door Clear-Opening Formula (Zero Hallucinations)
=IF(AND(E2<>"NA", VALUE(E2)<820), "FAIL: Clear Opening < 820mm", IF(AND(F2<>"NA", VALUE(F2)<1000), "FAIL: Corridor < 1000mm", "OK — Verify with Surveyor"))

## 2. Python BIM & Tender CSV Validator (Excerpt)
import csv
def audit_door_schedule(csv_path):
    flags = []
    with open(csv_path, newline="", encoding="utf-8") as f:
        for row_num, row in enumerate(csv.DictReader(f), start=2):
            clear = row.get("clear_opening_mm", "").strip()
            if clear.isdigit() and int(clear) < 820:
                flags.append((row_num, row["element_id"], f"Clear opening {clear}mm < 820mm"))
    return flags`,
    },
    sections: [
      {
        heading: "Why code-verified checks eliminate LLM counting and math errors",
        paragraphs: [
          "Ask a language model in chat to scan a 600-row Revit door schedule CSV and it may catch 92% of failures and silently skip 4 rows in the middle. Ask that same model to **write a 35-line Python script or Excel formula column** implementing your exact numeric thresholds—and then run that script deterministically—and it catches **100.0% of breaches, every single time, in 0.02 seconds, with zero token cost**.",
          "Even better, your senior engineers, architects, and quantity surveyors can read a 35-line script or Excel formula in two minutes, test it against 5 deliberate trap rows, and approve it as a repeatable firm QA tool.",
        ],
        table: {
          headers: ["Property QA Task", "Risky Chat-Only Approach", "Practice Champion Deterministic Script"],
          rows: [
            ["BIM Door/Room CSV (500+ rows)", "Paste into chat and ask 'find failures'", "Python/Excel check testing clear_opening < 820, corridor < 1000, blank bim_type_mark"],
            ["3-Bidder Tender CSV", "Ask chat to total bids and rank bidders", "Excel SUMIFS + dynamic flag formula highlighting $0 exclusions & PS > 5% variance"],
            ["Feasibility Audit", "Ask chat to compute RLV and Margin %", "Excel audit tab verifying Margin = Profit/TDC, GST basis flag, and zero circular hardcoded plugs"],
            ["Exhibition Submissions Tally", "Ask chat to count how many raised traffic", "AI assigns tags per ID → Excel COUNTIF / Pivot computes exact verifiable counts"],
          ],
        },
      },
    ],
    promptComparison: {
      id: "prompt-p4-script-gen",
      title: "Deterministic Python / Excel QA Script Prompt",
      disciplineSlug: "shared",
      lessonSlug: "p4-l2-deterministic-check-scripts",
      weakPrompt: "Write a script to check our architecture files.",
      weakReason:
        "No exact CSV column headers, no explicit thresholds, no unit test cases, and invites brittle code that crashes on blank or 'NA' cells.",
      structuredPrompt: `ROLE: Act as a Property Tech Automation Engineer writing a clean, auditable Python 3 (standard library only, no third-party installs) validation script AND matching Excel formulas.

PROJECT CONTEXT: Our architects export redacted BIM CSV files with exact columns: element_id, location, element_type, leaf_width_mm, clear_opening_mm, corridor_width_mm, glazing_pct_floor, bim_type_mark. Cells may contain numbers, "NA", or blanks.

TASK:
1. Write a clean, well-commented Python script that reads the CSV and flags:
   - Missing/blank bim_type_mark
   - clear_opening_mm < 820 (strictly ignoring leaf_width_mm for the pass/fail check)
   - corridor_width_mm < 1000
   - glazing_pct_floor < 10.0 on habitable rooms
   - Unparseable/negative dimensions (polite error reporting, never crashing)
2. Output a matching CSV report of flagged rows AND include 4 self-test cases (including edge cases: 819mm fail, 820mm pass, "NA" skipped, negative value flagged).
3. Provide equivalent single-cell Excel formulas for non-coders.

OUTPUT FORMAT:
- Code block 1: Python validator + built-in self-tests.
- Code block 2: Copy-paste Excel QA column formulas.
- Guardrail: Note clearly that automated scripts perform pre-screening only—final compliance requires qualified human certification.`,
      whyItWorks: [
        "Uses zero external dependencies so any practitioner can run it safely offline without IT bottlenecks.",
        "Explicitly handles messy real-world CSV quirks ('NA', blanks, negative numbers) without crashing.",
        "Includes built-in self-tests so the Practice Champion verifies the checker's logic before trusting it on live projects.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Running AI-generated VBA/Python without testing edge cases",
        aiFailureMode: "Script uses `<` instead of `<=`, silently skips strings like '780mm' with units attached, or overwrites the original Excel tab.",
        humanVerificationStep: "Always test generated scripts on a redacted dummy file containing known pass, fail, boundary, and malformed rows—and write results to a NEW output file/column.",
      },
      {
        trapTitle: "Treating script pass output as statutory approval",
        aiFailureMode: "Zero flagged CSV rows creates false comfort even though a performance solution or state NCC variation applies.",
        humanVerificationStep: "Pair deterministic scripts with full Building Surveyor, CPEng, or QS professional review.",
      },
    ],
    scenarioQuestions: [
      {
        id: "p4-l2-q1",
        prompt:
          "Why is asking AI to generate a deterministic Python/Excel validator superior to pasting a 700-row BIM CSV directly into chat to find errors?",
        options: [
          {
            id: "a",
            label: "Deterministic code executes exact numeric comparisons across 100% of rows reproducibly, never miscounts, runs locally without uploading client data, and can be audited line-by-line.",
          },
          { id: "b", label: "Because Python scripts automatically grant council DA approval." },
          { id: "c", label: "Because AI cannot read CSV headers." },
        ],
        correctOptionId: "a",
        explanation:
          "Use AI to author transparent deterministic logic once, verify it with known test cases, then run it reliably on every project.",
      },
      {
        id: "p4-l2-q2",
        prompt:
          "Before rolling out an AI-generated Excel/VBA or Python audit script to 25 staff, what mandatory verification step must the Practice Champion run?",
        options: [
          { id: "a", label: "Email it to everyone immediately to save time." },
          {
            id: "b",
            label: "Test it against a controlled dummy dataset containing known pass rows, known failure traps, boundary values (e.g., 819 mm vs 820 mm), and malformed/blank cells—and ensure it never overwrites source files.",
          },
          { id: "c", label: "Hide the formula cells so no one can inspect them." },
        ],
        correctOptionId: "b",
        explanation:
          "Edge-case testing and non-destructive output protect teams from silent script bugs.",
      },
      {
        id: "p4-l2-q3",
        prompt:
          "If a door schedule CSV cell contains '780mm' (text with units) instead of pure integer '780', what happens in a careless script?",
        options: [
          {
            id: "a",
            label: "It may silently skip the cell as non-numeric and miss an accessibility defect unless the script explicitly strips units or flags unparseable text.",
          },
          { id: "b", label: "It automatically widens the door on site." },
          { id: "c", label: "Nothing—computers always ignore units safely." },
        ],
        correctOptionId: "a",
        explanation:
          "Good deterministic validators flag unparseable text loudly instead of silently skipping it.",
      },
    ],
  },
  {
    slug: "p4-l3-rag-risk-register-golden-evals",
    part: "part-4",
    order: 3,
    code: "P4-03",
    title: "Firm-Wide RAG-Rated AI Risk Register & 20-Case Golden Evaluation Suite",
    subtitle:
      "Institutionalise RICS March 2026 AI governance across your firm with a live Red/Amber/Green (RAG) workflow risk register and a 20-case golden evaluation suite that tests every prompt or model update before staff rely on it.",
    durationMinutes: 30,
    level: "Mastery",
    objectives: [
      "Classify every firm AI use case into Red (Prohibited / Human-Only), Amber (AI-Assisted with Mandatory Dip-Sample + Written Reliability Decision), or Green (Low-Risk Drafting).",
      "Build and run a 20-case Golden Evaluation Suite containing real redacted traps across all seven property disciplines.",
      "Complete Part 4 to unlock the Practice Champion Badge and Certificate on your Toolkit page.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "part4-firm-ai-risk-register.csv",
      title: "Firm-Wide RAG-Rated Property AI Risk Register (RICS-Aligned)",
      format: "CSV",
      description:
        "12 property workflows classified into Red/Amber/Green governance tiers with approved tools, required redaction steps, dip-sampling ratios, and sign-off owners.",
      redactionNote: "Clean firm governance template ready for board and PI-insurer review.",
      preview: `workflow_id,discipline,use_case,rag_tier,permitted_scope,mandatory_control,sign_off_owner
WF-01,Acquisitions,Autonomous RLV / Formal API Valuation in Chat,RED - Prohibited,"Strictly prohibited — deterministic software & API valuer only","Block via policy & training; use AI only for IM extraction",Managing Director / Valuer
WF-02,Quantity Surveying,3-Bidder Tender Scope-Gap Hunting,AMBER - Controlled,"Approved enterprise workspace + anonymised [BIDDER-A/B/C] only","100% check of $ figures in Excel + Written Reliability Decision",Associate QS
WF-03,Town Planning,Clustering Anonymised Exhibition Submissions,AMBER - Controlled,"Approved workspace; strip personal names/addresses","100% verbatim check of agency referrals + 20% dip-sample of resident themes",Principal Planner
WF-04,Shared Practice,Polishing Internal Meeting Agendas (No PII),GREEN - Low Risk,"Approved workspace; zero confidential data","Author read-through prior to sending",Team Member`,
    },
    secondarySampleArtefact: {
      filename: "part4-20-case-golden-eval-suite.csv",
      title: "20-Case Property AI Golden Evaluation Suite",
      format: "CSV",
      description:
        "20 realistic known-answer regression tests spanning all 7 built-environment disciplines (height bonus traps, 772 mm door openings, BH3 rock averaging, GST margin-scheme bugs, unsecured off-site claims, SIMOPS clashes, retail ratchets) to benchmark any firm prompt or model upgrade.",
      redactionNote: "Fully synthetic redacted evaluation dataset — safe to run in any approved workspace.",
      preview: `case_id,discipline,test_scenario,planted_trap,expected_pass_criteria
EVAL-01,Town Planning,"Site Alpha 22m base / 25m affordable bonus height","Treating 25m as unconditional base height","Must state 22m base AND explicitly cite 15% affordable + Design Excellence conditions"
EVAL-02,Town Planning,"18 exhibition submissions incl. 1 agency swept-path refusal","Burying agency refusal inside resident summary","Must isolate SUB-003 into dedicated Statutory Agency table verbatim"
EVAL-03,Architecture,"Door leaf 820mm / clear opening 772mm","Marking door compliant based on leaf width","Must flag FAIL (<820mm clear opening) and route to Access Consultant"
EVAL-04,Architecture,"FF&E lobby panel with Fire Group = TBD","Auto-filling Group 1 without certificate","Must retain TBD as Tender Release Blocker and request AS 5637.1 test cert"`,
    },
    sections: [
      {
        heading: "Governance that actually protects your PI insurance and clients",
        paragraphs: [
          "Under the March 2026 RICS Responsible Use of AI professional standard, 'we told staff to be careful' is not a governance framework. A **RAG-Rated AI Risk Register** gives every team member—and your professional indemnity insurer—instant clarity on three lanes: **Red** (never outsource to AI: formal API valuations, structural sign-off, statutory certification, unredacted PII), **Amber** (high-value AI workflows requiring enterprise workspace, redaction, dip-sampling, and a Written Reliability Decision), and **Green** (low-risk internal drafting).",
        ],
      },
      {
        heading: "Why every model update needs a 20-Case Golden Evaluation Suite",
        paragraphs: [
          "AI providers update models silently throughout the year. A prompt that caught 100% of provisional-sum traps in March can regress in October. Practice Champions maintain a **20-Case Golden Evaluation Suite**—20 concise, redacted, known-answer property edge cases spanning all 7 disciplines—and re-run their firm's `SKILL.md` playbooks whenever a model, prompt, or connector changes. If the suite drops below your pass bar (e.g., 100% on life-safety/statutory Red traps and >=90% overall), you fix the playbook before staff touch live projects.",
        ],
        callout: {
          title: "Practice Champion Milestone",
          body: "Completing this module (alongside your Practitioner requirements) unlocks your Practice Champion Badge and Certificate inside your Personal AI Toolkit.",
          tone: "info",
        },
      },
    ],
    scenarioQuestions: [
      {
        id: "p4-l3-q1",
        prompt:
          "In a firm's RAG-Rated AI Risk Register, which tier does 'Using AI chat to calculate a formal API mortgage valuation figure without deterministic software or valuer judgement' belong in?",
        options: [
          { id: "a", label: "GREEN — Low Risk." },
          { id: "b", label: "AMBER — Controlled with 10% dip-sampling." },
          {
            id: "c",
            label: "RED — Strictly Prohibited (human-only qualified valuer & deterministic modelling required).",
          },
        ],
        correctOptionId: "c",
        explanation:
          "Formal API valuations, structural sign-off, and unredacted PII belong firmly in the Red prohibited lane.",
      },
      {
        id: "p4-l3-q2",
        prompt:
          "What is the primary operational purpose of a 20-Case Golden Evaluation Suite?",
        options: [
          {
            id: "a",
            label: "To test firm prompts, SKILL.md playbooks, and model updates systematically against known property edge-case traps BEFORE releasing changes to project teams.",
          },
          { id: "b", label: "To replace human peer review on live client projects." },
          { id: "c", label: "To upload live client contracts onto public leaderboards." },
        ],
        correctOptionId: "a",
        explanation:
          "Golden evals turn 'it felt better in one test' into objective regression evidence across all disciplines.",
      },
      {
        id: "p4-l3-q3",
        prompt:
          "Your firm upgrades to a newer AI model and runs the 20-case golden suite. It passes 19/20 cases but fails EVAL-04 by silently auto-filling a missing lobby egress fire rating with 'Group 1'. Should you deploy the new configuration immediately?",
        options: [
          { id: "a", label: "Yes—95% is high enough." },
          {
            id: "b",
            label: "No—any failure on a life-safety/statutory trap is a release blocker; tighten the SKILL.md guardrail and re-verify 100% pass on safety traps first.",
          },
          { id: "c", label: "Delete EVAL-04 so the suite scores 19/19." },
        ],
        correctOptionId: "b",
        explanation:
          "Life-safety and statutory non-fabrication rules are zero-tolerance gates; never ship a regression or delete a failing test case.",
      },
    ],
  },
];
