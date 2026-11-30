import type { Lesson } from "@/data/types";

export const SPECIALIST_TRACKS_PART_1: Lesson[] = [
  // =========================================================================
  // TRACK 1: TOWN PLANNING & URBAN DESIGN (3 Labs · 135 min)
  // =========================================================================
  {
    slug: "p2-town-planning-lab1",
    part: "part-2",
    disciplineSlug: "town-planning",
    order: 1,
    code: "TP-L1",
    title: "Lab 1: Zoning, FSR, Height & Setback Clause Extraction",
    subtitle:
      "Foundational Extraction — Pull exact statutory development controls, overlays, and exceptions from a redacted LEP/DCP extract into a peer-reviewable control sheet.",
    durationMinutes: 45,
    level: "Foundational",
    objectives: [
      "Extract zoning objectives, maximum building height, FSR, and street setbacks with clause-level citations.",
      "Separate mandatory statutory standards (LEP) from merit-based guidelines (DCP) cleanly.",
      "Flag clauses with hidden conditional triggers such as solar-access planes or active street frontages.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "town-planning-lab1-lep-dcp-extract.md",
      title: "Redacted LEP & DCP Controls Extract (Site Alpha)",
      format: "Markdown",
      description:
        "Anonymised NSW E1 Local Centre / MU1 Mixed Use planning extract containing height, FSR, heritage buffer, solar access, and active frontage clauses.",
      redactionNote: "Fully redacted site reference [SITE-ALPHA] — zero real parcel identifiers.",
      preview: `# Redacted Planning Controls Extract — [SITE-ALPHA, Metro Corridor]
Zone: MU1 Mixed Use (Local Environmental Plan — Consolidated Extract)
- Cl. 4.3 Height of Buildings: Base maximum 22.0 m. Clause 4.3(2A) allows up to 25.0 m ONLY where ≥15% gross floor area is dedicated affordable housing for 15 years and Design Excellence is endorsed.
- Cl. 4.4 Floor Space Ratio: Base FSR 2.5:1. Minimum non-residential FSR 0.5:1 on ground and level 1.
- Cl. 5.10 Heritage Conservation: Adjoins Local Heritage Item I-142 along western boundary; Heritage Impact Statement required.
- DCP Part 4.2 Setbacks: 0 m street setback to 10.5 m podium height; minimum 4.0 m upper-level setback above podium; 6.0 m rear setback to R2 residential interface with 45-degree building envelope plane from 3.5 m at rear boundary.
- DCP Part 4.5 Overshadowing: Neighbouring R2 private open space must retain minimum 3 hours direct sunlight between 9am and 3pm on 21 June.`,
    },
    sections: [
      {
        heading: "Why statutory clause extraction fails without structure",
        paragraphs: [
          "Early-stage site due diligence often collapses because a consultant reads the base height (22.0 m) or bonus height (25.0 m) while missing a sub-clause requiring non-residential FSR or an adjoining heritage buffer. When you upload a redacted LEP/DCP extract to AI, force it to split mandatory statutory standards from merit-based DCP controls and surface every conditional 'ONLY IF' trigger.",
        ],
        bullets: [
          "Always verify the consolidation date of the uploaded planning scheme directly on the state planning portal.",
          "Never rely on AI memory for Clause 4.6 variation thresholds, VCAT appeal periods, or statutory stop-the-clock days.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-tp-lab1",
      title: "LEP / DCP Statutory Controls Matrix",
      disciplineSlug: "town-planning",
      lessonSlug: "p2-town-planning-lab1",
      weakPrompt: "What are the height and setback rules for this planning document?",
      weakReason:
        "Merges bonus height with base height, ignores mandatory non-residential FSR floors, and omits heritage/overshadowing triggers.",
      structuredPrompt: `ROLE: Act as a senior Australian statutory town planner preparing a Pre-DA Planning Controls Matrix for an internal design briefing.

PROJECT CONTEXT: Attached is a redacted LEP and DCP extract for [SITE-ALPHA]. Rely strictly on the supplied text.

TASK:
1. Extract every numeric and conditional control (Zone, Height, FSR, Non-Residential FSR, Setbacks, Envelope Planes, Overshadowing, Heritage).
2. Explicitly separate Mandatory Statutory Controls (LEP) from Merit Guidelines (DCP).
3. Highlight every conditional trigger (e.g., bonus height prerequisites or adjoining zone interfaces).

OUTPUT FORMAT:
- Markdown table: Instrument (LEP/DCP) | Clause Ref | Control Topic | Base Requirement | Conditional Trigger / Exception | Verification Required by Planner.
- End with a short "Missing Controls to Check on Official Portal" list (e.g., flooding, acid sulfate soils, acoustic overlays).
- Rule: Write "NOT STATED IN EXTRACT" for any missing control. Never guess statutory timeframes.`,
      whyItWorks: [
        "Separates binding statutory controls from merit-based DCP controls immediately.",
        "Surfaces conditional traps like the 15% affordable housing bonus trigger and minimum 0.5:1 non-residential FSR.",
        "Forces a closing checklist of overlays absent from the extract so nothing gets missed.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Treating bonus height as guaranteed as-of-right height",
        aiFailureMode: "Summarises height simply as 'up to 25 m' while burying the mandatory affordable housing and Design Excellence prerequisites.",
        humanVerificationStep: "Verify the exact wording of the incentive clause and confirm feasibility impact with the acquisitions team before assuming bonus height.",
      },
      {
        trapTitle: "Invented statutory assessment timeframes",
        aiFailureMode: "States a generic '40-day deemed refusal clock' without checking integrated referral triggers or state-specific legislation.",
        humanVerificationStep: "Confirm statutory assessment days directly against the current State Environmental Planning / Planning Act provisions.",
      },
    ],
    scenarioQuestions: [
      {
        id: "tp-l1-q1",
        prompt:
          "In the redacted Site Alpha extract, an AI summary reports 'Maximum building height is 25.0 m'. Why must the planner flag this during dip-sampling?",
        options: [
          {
            id: "a",
            label: "25.0 m is conditional on dedicating at least 15% GFA to affordable housing for 15 years and securing Design Excellence—base height is 22.0 m.",
          },
          { id: "b", label: "25.0 m applies only to basement levels." },
          { id: "c", label: "Height controls are advisory only and never legally relevant." },
        ],
        correctOptionId: "a",
        explanation:
          "Reporting conditional incentive height as an unconditional base envelope misleads the architect and inflates acquisition feasibility.",
      },
      {
        id: "tp-l1-q2",
        prompt:
          "Which control in the extract directly restricts a 100% residential apartment scheme on Site Alpha?",
        options: [
          { id: "a", label: "Zero-metre podium street setback." },
          {
            id: "b",
            label: "Clause 4.4 mandates a minimum non-residential FSR of 0.5:1 on ground and level 1.",
          },
          { id: "c", label: "The 3-hour mid-winter sunlight rule." },
        ],
        correctOptionId: "b",
        explanation:
          "A mandatory 0.5:1 non-residential FSR floor requires commercial/retail area on lower levels and directly shapes massing and yield.",
      },
      {
        id: "tp-l1-q3",
        prompt:
          "The extract mentions nothing about flood planning levels or state transport referrals. What should your prompt instruct AI to do?",
        options: [
          { id: "a", label: "State that the site is flood-free." },
          {
            id: "b",
            label: "Write 'NOT STATED IN EXTRACT' and list flood/transport overlays under 'Missing Controls to Check on Official Portal'.",
          },
          { id: "c", label: "Copy flood levels from a nearby suburb." },
        ],
        correctOptionId: "b",
        explanation:
          "Absence in a partial extract never proves absence on the statutory planning map. Force explicit gap listing.",
      },
    ],
  },
  {
    slug: "p2-town-planning-lab2",
    part: "part-2",
    disciplineSlug: "town-planning",
    order: 2,
    code: "TP-L2",
    title: "Lab 2: Clustering Public Exhibition Submissions",
    subtitle:
      "Intermediate Cross-Checking — Group dozens of anonymised resident and agency submissions by planning theme without flattening unique site-specific objections or agency referrals.",
    durationMinutes: 45,
    level: "Intermediate",
    objectives: [
      "Cluster multi-issue exhibition submissions into transparent theme counts with submission IDs preserved.",
      "Isolate statutory agency objections (Transport, Heritage, Water) from general neighbourhood sentiment.",
      "Run risk-weighted dip-sampling so rare but fatal technical objections are never averaged away.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "town-planning-lab2-exhibition-submissions.csv",
      title: "Redacted Public Exhibition Submissions Log (18 Submissions)",
      format: "CSV",
      description:
        "Anonymised exhibition dataset containing 15 resident submissions and 3 statutory agency referrals (Transport, Heritage, Stormwater).",
      redactionNote: "All submitter names, emails, and street numbers replaced with [SUB-001] to [SUB-018].",
      preview: `submission_id,submitter_type,date_received,primary_concern_text
SUB-001,Resident,2026-03-04,"Traffic on Oak Lane is already jammed at 8:15am school drop-off. 64 apartments will worsen intersection safety."
SUB-002,Resident,2026-03-05,"Six storeys will overshadow my rear courtyard all winter afternoon and block privacy into bedrooms."
SUB-003,Statutory Agency - Transport,2026-03-06,"Swept path for 12.5m waste vehicle clips kerb on entry; driveway sightline does not meet AS2890.1 Cl 3.2.4."
SUB-004,Resident,2026-03-06,"Support new retail at street level but worried about construction truck noise before 7am."
SUB-005,Statutory Agency - Heritage,2026-03-07,"Unarticulated west blank wall visually dominates adjoining Item I-142; requires setback modulation and brick materiality."`,
    },
    sections: [
      {
        heading: "Why naive AI summarisation hides referral showstoppers",
        paragraphs: [
          "When asked to 'summarise public submissions', AI naturally weights themes by frequency. If 14 residents mention parking and 1 statutory transport agency flags an AS2890.1 swept-path non-compliance, a generic summary treats parking as the headline and buries the engineering refusal trigger in half a sentence.",
          "Your structured workflow separates **Statutory Agency Referrals** (reviewed 100% verbatim) from **Community Themes** (clustered with exact submission ID counts and outlier preservation).",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-tp-lab2",
      title: "Submission Clustering & Agency Triage Prompt",
      disciplineSlug: "town-planning",
      lessonSlug: "p2-town-planning-lab2",
      weakPrompt: "Group these council submissions and tell me the main complaints.",
      weakReason:
        "Drops submission IDs, merges resident opinions with statutory agency objections, and misses multi-topic letters.",
      structuredPrompt: `ROLE: Act as a statutory planning consultant preparing a Public Exhibition Submissions Response Matrix for a Development Application.

PROJECT CONTEXT: Attached is a redacted CSV of 18 exhibition submissions (SUB-001 to SUB-018) for [SITE-ALPHA]. Do not fabricate submission IDs or opinions.

TASK:
1. FIRST, create a dedicated "Statutory Agency Referrals" table listing EVERY agency submission verbatim by ID, technical issue, standard cited, and required consultant discipline.
2. SECOND, cluster community submissions into clear planning themes (Traffic/Parking, Overshadowing/Privacy, Height/Bulk, Construction Impacts, Tree Canopy, Support). Because one letter can raise multiple issues, tag each submission ID under every theme it raises.
3. THIRD, list any unique or single-submitter technical anomalies under "Low-Frequency High-Risk Outliers".

OUTPUT FORMAT:
- Section 1: Agency Referrals Markdown Table (ID | Agency | Exact Technical Objection | Referenced Standard | Lead Consultant).
- Section 2: Community Theme Summary Table (Theme | Unique IDs | Count | Representative Neutral Summary | Proposed Design/Planning Response Hook).
- Section 3: Outliers & Unresolved Technical Questions.
- Rule: Every count must match the exact list of IDs shown. Verify counts carefully.`,
      whyItWorks: [
        "Forces 100% visibility of statutory agency referrals before community theme clustering.",
        "Preserves exact Submission IDs so planners can dip-sample any theme in seconds.",
        "Protects single-submitter technical objections (e.g., drainage easements) from disappearing.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Hallucinated submission counts",
        aiFailureMode: "Writes 'Count: 9' next to a list containing only 7 submission IDs because LLMs miscount lists.",
        humanVerificationStep: "Count submission IDs using an Excel formula (COUNTIF / pivot table) after pasting the categorised table.",
      },
      {
        trapTitle: "Dismissive or advocacy-heavy tone",
        aiFailureMode: "Labels resident objections as 'unfounded NIMBY concerns', which damages council credibility and panel perception.",
        humanVerificationStep: "Rewrite every planning response into neutral, evidence-based merit language grounded in consultant reports.",
      },
    ],
    scenarioQuestions: [
      {
        id: "tp-l2-q1",
        prompt:
          "Why must Statutory Agency referrals (Transport, Heritage, Stormwater) always be extracted into their own dedicated top table?",
        options: [
          {
            id: "a",
            label: "Agency submissions carry statutory refusal/concurrence weight and must be reviewed 100% individually rather than blended into high-volume resident themes.",
          },
          { id: "b", label: "Agencies never cite technical standards." },
          { id: "c", label: "Because community submissions do not need to be read." },
        ],
        correctOptionId: "a",
        explanation:
          "A single agency concurrence objection can halt an approval; separating them guarantees zero dilution.",
      },
      {
        id: "tp-l2-q2",
        prompt:
          "During a 20% dip-sample of the AI theme table, you notice SUB-011 mentioned both overshadowed winter living rooms AND a stormwater overland flow pipe, but AI only tagged it under Overshadowing. What should you do?",
        options: [
          { id: "a", label: "Ignore the stormwater note because only one resident raised it." },
          {
            id: "b",
            label: "Add SUB-011 to the Stormwater/Civil outlier row, check whether other multi-issue letters lost secondary points, and refer the pipe question to the civil engineer.",
          },
          { id: "c", label: "Delete SUB-011 from the register." },
        ],
        correctOptionId: "b",
        explanation:
          "Multi-issue letters frequently lose secondary technical objections unless explicitly audited and routed to the relevant engineer.",
      },
      {
        id: "tp-l2-q3",
        prompt:
          "How should you verify the final theme tally before attaching the Submissions Report to a council response?",
        options: [
          { id: "a", label: "Trust the integer printed by the AI." },
          {
            id: "b",
            label: "Export the ID-to-theme mapping into Excel and compute exact counts with formulas.",
          },
          { id: "c", label: "Round all counts to the nearest 10." },
        ],
        correctOptionId: "b",
        explanation:
          "LLMs predict digits rather than tally rows; Excel pivot tables guarantee exact counts for public council records.",
      },
    ],
  },
  {
    slug: "p2-town-planning-lab3",
    part: "part-2",
    disciplineSlug: "town-planning",
    order: 3,
    code: "TP-L3",
    title: "Lab 3: Drafting DA Merit Statements & Council RFI Trackers",
    subtitle:
      "Advanced Workflow Build — Turn a multi-discipline council Request for Information (RFI) register into an owner-assigned response tracker and structured DA merit response draft.",
    durationMinutes: 45,
    level: "Advanced",
    objectives: [
      "Convert raw council RFI items into an actionable multi-consultant responsibility tracker with dependency order.",
      "Draft objective, evidence-linked merit responses that cite supporting drawings and consultant reports rather than vague claims.",
      "Maintain strict human verification of statutory response deadlines and stop-the-clock dates.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "town-planning-lab3-council-rfi-register.csv",
      title: "Redacted Council RFI Register (Pre-Determination)",
      format: "CSV",
      description:
        "10-item council RFI covering urban design articulation, solar access diagrams, swept paths, arborist TPZ encroachment, acoustic glazing, and amended Clause 4.6 request.",
      redactionNote: "Anonymised council ref [DA-2026-0418-ALPHA] — zero real applicant or officer names.",
      preview: `rfi_item,council_team,issue_summary,required_deliverable,statutory_due_date,lead_consultant
RFI-01,Urban Design,"West facade blank wall exceeds 12m adjacent to Heritage Item I-142","Amended elevation drawings + materiality schedule",2026-04-24,Architect & Heritage
RFI-02,Traffic,"12.5m waste truck swept path conflicts with entry kerb","Revised basement ramp geometry & swept-path CAD",2026-04-24,Traffic Engineer
RFI-03,Arborist,"Proposed stormwater trench encroaches 18% into Street Tree T4 TPZ","Non-destructive root investigation & civil realignment",2026-04-24,Arborist & Civil`,
    },
    sections: [
      {
        heading: "Sequencing multi-consultant RFIs so design changes don't collide",
        paragraphs: [
          "The real cost of a council RFI is rarely writing the letter—it is consultants working out of order. If the architect updates the west facade before the traffic engineer adjusts the basement ramp and the civil engineer relocates the stormwater trench outside the tree protection zone, the team pays for rework twice.",
          "In Lab 3, you build an AI Project workflow that maps **upstream dependencies first** (Civil/Traffic/Arborist geometry → Architectural Plans → ESD/Acoustic updates → Planning Merit Letter), leaving clean placeholders `[INSERT FINAL DWG REV]` wherever technical sign-off is pending.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-tp-lab3",
      title: "Council RFI Dependency Tracker & Merit Draft Builder",
      disciplineSlug: "town-planning",
      lessonSlug: "p2-town-planning-lab3",
      weakPrompt: "Write our final response letter to council answering all 10 RFI items positively.",
      weakReason:
        "Pretends unresolved engineering amendments are already finished and fabricates drawing revision numbers and compliance assurances.",
      structuredPrompt: `ROLE: Act as a Principal Town Planner coordinating a multi-consultant Council RFI response package for [DA-2026-0418-ALPHA].

PROJECT CONTEXT: Attached is the redacted 10-item Council RFI CSV. Engineering and architectural revisions are still underway—do NOT claim any revision is completed unless marked complete in the CSV.

TASK:
1. Build a Dependency-Sequenced Action Tracker grouping items into Wave 1 (Site Geometry & Technical Inputs), Wave 2 (Architectural Plan Updates), and Wave 3 (Statutory Merit & Legal Documents).
2. Draft a structured "Council RFI Response Matrix" template for the formal lodgement letter, inserting explicit [PENDING CONSULTANT EVIDENCE: ...] brackets where technical verification is still needed.
3. Flag any RFI item where an amendment could trigger re-notification or require an updated Clause 4.6 variation.

OUTPUT FORMAT:
- Table 1: Sequenced Consultant Action Tracker (Wave | RFI ID | Lead & Supporting Disciplines | Dependency | Target Internal Due Date | Statutory Due Date).
- Table 2: Draft Formal Response Matrix (RFI ID | Council Matter | Draft Objective Response Structure | Required Evidence Attachment Placeholder).
- Guardrail: Do not alter or recalculate statutory response deadlines; copy exact dates from the CSV and flag for planner verification.`,
      whyItWorks: [
        "Prevents premature 'all fixed' claims by inserting auditable [PENDING CONSULTANT EVIDENCE] brackets.",
        "Sequences upstream engineering geometry ahead of architectural and planning sign-off.",
        "Highlights re-notification and statutory variation knock-on risks early.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Fabricated drawing revision numbers and false compliance promises",
        aiFailureMode: "Writes 'As shown on Revised Drawing DA-204 Rev D, full compliance is achieved' when Rev D does not yet exist.",
        humanVerificationStep: "Verify every referenced drawing number, revision letter, and report date directly against the final issued lodgement package before signing.",
      },
      {
        trapTitle: "Missed statutory extension / stop-the-clock rules",
        aiFailureMode: "Assumes council automatically grants extra time if an RFI response is submitted one day late.",
        humanVerificationStep: "Confirm exact statutory RFI lodgement deadline and formal extension agreement in writing with the council assessment officer.",
      },
    ],
    scenarioQuestions: [
      {
        id: "tp-l3-q1",
        prompt:
          "Why should Wave 1 of an RFI action tracker lock in Traffic ramp geometry and Arborist/Civil stormwater alignment before the Architect issues updated DA plans?",
        options: [
          {
            id: "a",
            label: "Because basement ramp and trench realignments physically shift floorplates and ground-level setbacks—resequencing prevents double drafting.",
          },
          { id: "b", label: "Because architects never review traffic drawings." },
          { id: "c", label: "Because council reviews only Wave 1 items." },
        ],
        correctOptionId: "a",
        explanation:
          "Upstream spatial/civil constraints must settle before architectural documentation and planning merit tables are finalised.",
      },
      {
        id: "tp-l3-q2",
        prompt:
          "Your AI-drafted RFI response says 'The amended acoustic report confirms full compliance with council night-time sleep criteria', but the acoustic engineer has not issued their report yet. What is the right fix?",
        options: [
          { id: "a", label: "Lodge it anyway and email the acoustic report next month." },
          {
            id: "b",
            label: "Replace the unverified claim with [PENDING ACOUSTIC ENGINEER REPORT & SIGN-OFF] and hold lodgement until verified evidence is attached.",
          },
          { id: "c", label: "Delete the acoustic RFI row so council forgets it." },
        ],
        correctOptionId: "b",
        explanation:
          "Never lodge unverified technical compliance statements. Use explicit pending placeholders until the specialist issues signed evidence.",
      },
      {
        id: "tp-l3-q3",
        prompt:
          "Who holds final sign-off responsibility for statutory RFI deadlines and merit assessment wording?",
        options: [
          { id: "a", label: "The AI assistant." },
          { id: "b", label: "The qualified town planner / approvals lead reviewing the complete lodgement pack." },
          { id: "c", label: "Whoever uploaded the CSV file." },
        ],
        correctOptionId: "b",
        explanation:
          "Statutory planning advice, variation requests, and compliance deadlines always require qualified human sign-off.",
      },
    ],
  },

  // =========================================================================
  // TRACK 2: ARCHITECTURE & INTERIOR DESIGN (3 Labs · 135 min)
  // =========================================================================
  {
    slug: "p2-architecture-lab1",
    part: "part-2",
    disciplineSlug: "architecture-interiors",
    order: 1,
    code: "AR-L1",
    title: "Lab 1: Brief Interrogation & Area Efficiency Audit",
    subtitle:
      "Foundational Extraction — Interrogate a redacted client development brief against a schematic area schedule to surface missing spaces, net-to-gross drag, and apartment mix drift.",
    durationMinutes: 45,
    level: "Foundational",
    objectives: [
      "Reconcile a narrative client brief against an exported area schedule CSV without losing spatial nuance.",
      "Spot missing back-of-house rooms (waste, booster valve, substations, EoT facilities) before Concept Design freeze.",
      "Keep all GFA/NSA/efficiency ratio arithmetic inside Excel while using AI to flag qualitative brief gaps.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "architecture-lab1-brief-area-schedule.csv",
      title: "Redacted Residential Brief & Schematic Area Schedule",
      format: "CSV",
      description:
        "Floor-by-floor GFA, NSA, circulation, balcony, and back-of-house room targets for a 54-apartment mid-rise project.",
      redactionNote: "Anonymised project code [RES-NORTH-54] — zero client or site address identifiers.",
      preview: `level,space_category,brief_target_sqm,scheme_rev_a_sqm,notes
Basement 1,Car Parking & Ramps,1680,1740,"Includes 62 bays; waste truck headroom 4.5m requested in brief"
Ground,Retail Tenancy + Lobby,420,395,"Fire booster cabinet location not yet allocated in lobby"
Levels 1-5,1-Bed Apartments (18 units),954,936,"Brief minimum 52 sqm internal per 1-bed"
Levels 1-5,2-Bed Apartments (28 units),2184,2128,"Brief minimum 78 sqm internal per 2-bed"
Levels 1-5,Corridors & Cores,540,665,"Single-loaded east wing pushing circulation ratio up"`,
    },
    sections: [
      {
        heading: "Catching spatial omissions before they break feasibility",
        paragraphs: [
          "During Schematic Design, brief requirements live in Word documents and emails while areas live in Revit/ArchiCAD CSV exports. AI is ideal for cross-reading the brief notes against the exported room schedule to list unallocated services rooms (fire booster, comms, NBN MDF, bulky waste, EV distribution) and mismatched minimum unit sizes—while Excel verifies the exact Net-to-Gross ratio.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-ar-lab1",
      title: "Client Brief vs. Area Schedule Gap Audit",
      disciplineSlug: "architecture-interiors",
      lessonSlug: "p2-architecture-lab1",
      weakPrompt: "Check if our floor areas look efficient and tell me how to save space.",
      weakReason:
        "Invites generic design clichés and unreliable mental arithmetic instead of isolating exact brief vs. schedule mismatches.",
      structuredPrompt: `ROLE: Act as an experienced Australian Project Architect conducting a Concept Design Brief Reconciliation for [RES-NORTH-54].

PROJECT CONTEXT: Attached is a redacted CSV comparing client brief area targets against Scheme Rev A areas and notes. Rely strictly on supplied rows.

TASK:
1. Identify every space category where Scheme Rev A conflicts with brief notes or omits required building services/back-of-house rooms.
2. Flag qualitative efficiency risks visible in the notes (e.g., corridor geometry, unallocated booster/waste rooms).
3. Produce a clean list of Architect-to-Client & Architect-to-Services clarification questions.

OUTPUT FORMAT:
- Table 1: Brief vs. Scheme Variance & Omission Register (Level | Space Category | Brief Note / Requirement | Observed Gap or Risk | Discipline to Coordinate).
- Table 2: Excel Verification Checklist (list exact ratio formulas—e.g. NSA/GFA, Avg sqm per 1-Bed/2-Bed—for the architect to verify deterministically in Excel, without calculating totals in prose).
- Guardrail: Do not certify planning or NCC compliance; flag all numerical checks for BIM/Excel confirmation.`,
      whyItWorks: [
        "Separates qualitative brief omissions from deterministic Excel ratio calculations.",
        "Surfaces omitted services rooms (fire booster, waste, substations) before they cannibalise net saleable area later.",
        "Structures direct coordination questions for the client and MEP team.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Mixing GFA, FECA, UCA, and NSA definitions",
        aiFailureMode: "Computes efficiency by dividing NSA by total gross area including basement parking and external balconies, producing a misleading percentage.",
        humanVerificationStep: "Verify GFA/NSA definitions strictly against the Property Council of Australia (PCA) Method of Measurement and state planning GFA exclusions in your BIM schedule.",
      },
      {
        trapTitle: "Overlooking authority service-room clearances",
        aiFailureMode: "Suggests shrinking a fire pump room or substation without knowing utility authority clearances.",
        humanVerificationStep: "Confirm mandatory room sizes directly with the fire, hydraulic, and electrical engineers.",
      },
    ],
    scenarioQuestions: [
      {
        id: "ar-l1-q1",
        prompt:
          "In the redacted schedule, the Ground Level note states 'Fire booster cabinet location not yet allocated in lobby'. Why is flagging this at Schematic Design critical?",
        options: [
          {
            id: "a",
            label: "Late allocation of street-facing fire booster assemblies can cut into prime retail frontage, lobby glazing, or trigger facade redesign after DA.",
          },
          { id: "b", label: "Fire boosters can be placed anywhere inside a basement storeroom without restriction." },
          { id: "c", label: "AI can relocate fire boosters automatically during tender." },
        ],
        correctOptionId: "a",
        explanation:
          "Fire authority street-frontage requirements directly affect ground-floor retail yield and facade elevation design.",
      },
      {
        id: "ar-l1-q2",
        prompt:
          "Why does the structured prompt instruct AI to list Excel formulas rather than calculate the project's Net-to-Gross efficiency ratio in prose?",
        options: [
          {
            id: "a",
            label: "Because efficiency ratios depend on exact PCA/LEP area definitions and must be calculated deterministically inside BIM or Excel—never estimated in chat text.",
          },
          { id: "b", label: "Because Excel cannot read CSV files." },
          { id: "c", label: "Because net-to-gross ratios do not affect development feasibility." },
        ],
        correctOptionId: "a",
        explanation:
          "Deterministic BIM schedules and Excel formulas prevent rounding errors and definition mix-ups.",
      },
      {
        id: "ar-l1-q3",
        prompt:
          "What must be stripped before exporting a Revit/ArchiCAD schedule CSV for AI review?",
        options: [
          { id: "a", label: "Room dimensions and level names." },
          {
            id: "b",
            label: "Client entity names, real street addresses, and any confidential off-market site identifiers.",
          },
          { id: "c", label: "Column headers." },
        ],
        correctOptionId: "b",
        explanation:
          "Redacting client and site identifiers protects confidentiality while keeping every analytical column intact.",
      },
    ],
  },
  {
    slug: "p2-architecture-lab2",
    part: "part-2",
    disciplineSlug: "architecture-interiors",
    order: 2,
    code: "AR-L2",
    title: "Lab 2: Cross-Checking Door & Room Schedules Against NCC 2025",
    subtitle:
      "Intermediate Cross-Checking — Audit exported door, corridor, daylight, and wet-area schedule rows against NCC accessibility, livable housing, and acoustic rules.",
    durationMinutes: 45,
    level: "Intermediate",
    objectives: [
      "Audit structured BIM door and room schedule CSV exports to surface accessibility, glazing, and acoustic anomalies.",
      "Distinguish clear door opening width from nominal door leaf width—a classic NCC / AS1428.1 & Livable Housing failure trap.",
      "Route flagged rows cleanly to the Access Consultant and Building Surveyor for statutory verification.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "architecture-lab2-door-room-ncc-schedule.csv",
      title: "Redacted Door & Room Schedule CSV (NCC Pre-Check)",
      format: "CSV",
      description:
        "14-row redacted BIM export containing nominal door leaf widths, clear opening widths, corridor widths, glazing ratios, WC clearances, and inter-tenancy acoustic wall types.",
      redactionNote: "Anonymised apartment IDs [APT-101] to [APT-304] — zero client/project identifiers.",
      preview: `element_id,location,element_type,leaf_width_mm,clear_opening_mm,corridor_width_mm,glazing_pct_floor,acoustic_wall_type,notes
D-101,APT-101 Entry,Entry Door,870,825,1150,NA,NA,"Threshold step 0mm"
D-102,APT-101 Ground WC,Bathroom Door,820,772,950,NA,NA,"Inward swinging; pan clearance 1050mm"
R-201,APT-201 Bedroom 2,Habitable Room,NA,NA,NA,7.8,W-STD-45,"Borrowed light only via sliding frosted screen"
W-301,APT-301/302 Party Wall,Inter-Tenancy Wall,NA,NA,NA,NA,W-STD-45,"Adjacent to wet-area waste pipe riser"`,
    },
    sections: [
      {
        heading: "Why CSV schedule triage beats eyeballing 400 rows manually",
        paragraphs: [
          "Architectural technicians routinely miss a single 820 mm nominal door leaf whose stop and hinges shrink the actual clear opening to 772 mm, or a habitable bedroom whose natural light ratio drops below 10% of floor area. Exporting clean schedule CSVs allows AI to pre-screen hundreds of rows in seconds against your firm's pinned NCC checklist, creating a crisp red-flag exceptions list for the Architect and Building Surveyor.",
        ],
        callout: {
          title: "Statutory certification boundary",
          body: "AI pre-screening never certifies NCC 2025, AS1428.1, or Livable Housing compliance. Every flagged and borderline element must be verified by a registered architect, access consultant, and licensed building surveyor.",
          tone: "guardrail",
        },
      },
    ],
    promptComparison: {
      id: "prompt-ar-lab2",
      title: "NCC Door, Daylight & Acoustic Schedule Pre-Screen",
      disciplineSlug: "architecture-interiors",
      lessonSlug: "p2-architecture-lab2",
      weakPrompt: "Is this door and room schedule NCC compliant?",
      weakReason:
        "Asks AI to issue a binary compliance certification (liability trap) instead of screening specific thresholds row by row.",
      structuredPrompt: `ROLE: Act as an Architectural QA Coordinator running an internal pre-submission schedule audit prior to Building Surveyor review.

PROJECT CONTEXT: Attached is a redacted BIM CSV export for a Class 2 residential apartment scheme. Screen strictly against these internal QA benchmarks (to be verified against the project's adopted NCC edition and state variations by the Building Surveyor):
- Accessible / Livable entry & sanitary doorway clear opening >= 820 mm (check clear_opening_mm, NOT nominal leaf_width_mm)
- Connecting corridor clear width >= 1000 mm
- Ground/accessible WC pan front clearance >= 1200 mm
- Habitable room natural light glazing >= 10% of floor area (flag borrowed light)
- Inter-tenancy wet-area / riser party walls require upgraded acoustic rating (flag standard W-STD-45 walls next to wet risers)

TASK:
Review every row in the CSV and flag any row that breaches or sits within 5% of a QA benchmark, plus any missing metadata.

OUTPUT FORMAT:
- Markdown table: Element ID | Location | Observed CSV Value | QA Benchmark Triggered | Severity (High/Check) | Specialist to Verify (Access / Acoustic / Building Surveyor).
- Do NOT declare the project "NCC compliant". End with a reminder that statutory compliance requires qualified human certification.`,
      whyItWorks: [
        "Explicitly distinguishes clear_opening_mm from nominal leaf_width_mm—catching the #1 door schedule mistake.",
        "Refuses to issue a false 'Compliant' stamp and routes each flag to the exact specialist.",
        "Flags near-threshold rows (within 5%) where site construction tolerances can cause failure.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Confusing 820 mm door leaf with 820 mm clear opening",
        aiFailureMode: "Sees '820' in the leaf_width_mm column and marks the doorway compliant even though clear_opening_mm is 772 mm.",
        humanVerificationStep: "Always inspect clear_opening_mm (typically requiring an 870 mm or 920 mm leaf depending on jambs and hardware) directly in CAD/BIM.",
      },
      {
        trapTitle: "Outdated NCC edition or state variation blindness",
        aiFailureMode: "Applies NSW Apartment Design Guide rules to a Tasmanian or WA project without noting state adoption dates.",
        humanVerificationStep: "Confirm the applicable NCC edition, state transitional provisions, and BCA report clauses with your licensed building surveyor.",
      },
    ],
    scenarioQuestions: [
      {
        id: "ar-l2-q1",
        prompt:
          "Row D-102 shows leaf_width_mm = 820 and clear_opening_mm = 772, with corridor_width_mm = 950 and WC pan clearance = 1050 mm. How many QA accessibility flags exist on that single row?",
        options: [
          { id: "a", label: "Zero—because the door leaf is 820 mm." },
          {
            id: "b",
            label: "Three—clear opening (772 mm < 820 mm), corridor width (950 mm < 1000 mm), and WC front clearance (1050 mm < 1200 mm).",
          },
          { id: "c", label: "One—only the door swing direction." },
        ],
        correctOptionId: "b",
        explanation:
          "Checking clear opening, corridor width, and WC clearance together catches stacked spatial failures before construction drawings lock.",
      },
      {
        id: "ar-l2-q2",
        prompt:
          "Row R-201 shows glazing_pct_floor = 7.8% with 'Borrowed light only via sliding frosted screen'. Why must AI flag this for the Architect and Building Surveyor?",
        options: [
          {
            id: "a",
            label: "Habitable bedrooms generally require direct natural light >= 10% of floor area under NCC Volume One, and borrowed light bedrooms face strict statutory limits.",
          },
          { id: "b", label: "Frosted screens are prohibited in bathrooms." },
          { id: "c", label: "7.8% exceeds the maximum window limit." },
        ],
        correctOptionId: "a",
        explanation:
          "Sub-10% glazing and borrowed-light bedrooms are classic DA/CC refusal items that must be reviewed early.",
      },
      {
        id: "ar-l2-q3",
        prompt:
          "Why must your prompt prohibit AI from declaring a schedule 'NCC Compliant'?",
        options: [
          {
            id: "a",
            label: "AI only performs pre-screening against checklist values; formal NCC certification requires a licensed building surveyor and registered design professionals.",
          },
          { id: "b", label: "Because NCC rules do not apply to Class 2 buildings." },
          { id: "c", label: "Because CSV files cannot contain numbers." },
        ],
        correctOptionId: "a",
        explanation:
          "Clear boundary wording prevents anyone on the project team from mistaking an internal QA triage table for statutory certification.",
      },
    ],
  },
  {
    slug: "p2-architecture-lab3",
    part: "part-2",
    disciplineSlug: "architecture-interiors",
    order: 3,
    code: "AR-L3",
    title: "Lab 3: Automating FF&E Schedules & BIM CSV Metadata Checks",
    subtitle:
      "Advanced Workflow Build — Audit an exported FF&E and BIM parameter CSV for missing fire-hazard group ratings, slip resistance gaps, procurement lead-time clashes, and broken naming conventions.",
    durationMinutes: 45,
    level: "Advanced",
    objectives: [
      "Audit FF&E schedules for mandatory NCC fire hazard group ratings, wet-area slip ratings (P-ratings), and long-lead procurement risks.",
      "Detect missing or inconsistent BIM naming metadata before issuing a Tender Documentation pack.",
      "Produce an RFI-ready supplier clarification table without altering pricing formulas.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "architecture-lab3-bim-ffe-export.csv",
      title: "Redacted FF&E & BIM Schedule Export (Tender Stage)",
      format: "CSV",
      description:
        "12-row interior finish and fixture export covering lobby wall linings, wet-area tiles, acoustic ceiling baffles, joinery, and sanitaryware with intentional metadata gaps.",
      redactionNote: "Supplier names anonymised to [SUPPLIER-A] through [SUPPLIER-F].",
      preview: `code,item_name,location_zone,fire_group_rating,slip_rating,lead_time_weeks,bim_type_mark,status
WL-01,Timber Veneer Wall Panel,Main Lobby Fire Egress Path,TBD,NA,16,WAL-TIM-01,For Tender
FT-04,Porcelain Floor Tile 600x600,External Balcony & Wet Entry,NA,P2,10,FLR-TIL-04,For Tender
CL-02,PET Acoustic Ceiling Baffle,Level 1 Co-Working,Group 1,NA,8,,For Tender
JN-09,Reconstituted Stone Benchtop,Apartment Kitchens,NA,NA,14,JOI-STN-09,For Tender`,
    },
    sections: [
      {
        heading: "Catching tender-stage specification gaps before contractors price variations",
        paragraphs: [
          "Half of interior fit-out variations come from incomplete FF&E schedules issued at tender: a timber wall lining in a fire-isolated egress lobby marked 'Fire Group: TBD', an external wet-entry tile specified as P2 slip resistance instead of P4/P5, or a 16-week imported stone item that breaks a 12-week procurement window—or worse, a prohibited engineered stone specification under Australia's crystalline silica ban.",
          "In Lab 3, you run a structured AI audit on the exported BIM CSV so your specification team resolves every compliance, health-safety, and procurement gap before tender release.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-ar-lab3",
      title: "FF&E Tender QA & BIM Metadata Completeness Audit",
      disciplineSlug: "architecture-interiors",
      lessonSlug: "p2-architecture-lab3",
      weakPrompt: "Clean up this FF&E CSV and fill in the missing blanks for tender.",
      weakReason:
        "Asking AI to 'fill in the blanks' invites invented fire ratings, fake slip ratings, and unapproved product substitutions.",
      structuredPrompt: `ROLE: Act as a Senior Interior Designer & BIM QA Manager reviewing an FF&E CSV export prior to Tender issue in Australia.

PROJECT CONTEXT: Attached is a redacted FF&E BIM schedule CSV. Do NOT invent product ratings, test certificates, or prices to fill missing cells.

TASK:
Audit every row across four mandatory checks:
1. Life Safety & Regulatory Flags: Missing fire-hazard group ratings in egress/lobby zones; inadequate wet/external slip ratings (flag P2 or missing ratings in external/wet areas); engineered/reconstituted stone crystalline silica compliance review.
2. BIM Metadata Integrity: Blank bim_type_mark, duplicate codes, or mismatched naming conventions.
3. Procurement Risk: Lead times exceeding 12 weeks requiring early contractor procurement or local alternative selection.
4. Supplier Action List: Exact certificate or technical datasheet to request from each anonymised supplier.

OUTPUT FORMAT:
- Table 1: Tender Release Blocker Register (Code | Item | Audit Flag | Risk Category | Action Required Before Tender Issue).
- Table 2: Supplier Datasheet Request Checklist (Code | Anonymised Supplier | Specific Evidence Required, e.g. AS 5637.1 Group Number / AS 4586 Slip Test).
- Guardrail: Keep all missing fields visibly marked as missing; never fabricate test ratings.`,
      whyItWorks: [
        "Strictly bans filling missing compliance cells with AI guesses.",
        "Catches life-safety (fire group), WHS/regulatory (engineered stone ban & slip rating), BIM metadata, and lead-time blockers in one pass.",
        "Produces an immediately usable datasheet checklist for supplier confirmation.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "AI auto-completing missing fire or slip ratings",
        aiFailureMode: "Replaces 'TBD' with 'Group 1' or 'P4' because those sound standard—creating severe life-safety and PI insurance exposure.",
        humanVerificationStep: "Only enter fire group numbers (AS 5637.1) and slip ratings (AS 4586) from verified current NATA-accredited test certificates.",
      },
      {
        trapTitle: "Outdated specification of banned engineered stone",
        aiFailureMode: "Passes 'Reconstituted Stone Benchtop' without flagging Australia's national engineered stone prohibition (effective July 2024).",
        humanVerificationStep: "Verify every stone benchtop specification is compliant zero-crystalline-silica mineral surface, porcelain, or natural stone.",
      },
    ],
    scenarioQuestions: [
      {
        id: "ar-l3-q1",
        prompt:
          "Row WL-01 specifies a Timber Veneer Wall Panel in the Main Lobby Fire Egress Path with fire_group_rating = 'TBD'. Why is 'For Tender' status unsafe?",
        options: [
          {
            id: "a",
            label: "Issuing an egress lining with an unverified fire group rating invites non-compliant pricing or costly post-award variations; a verified AS 5637.1 test certificate is required first.",
          },
          { id: "b", label: "Timber panels never require fire testing in Class 2 lobbies." },
          { id: "c", label: "The AI should simply type 'Group 1' into the CSV." },
        ],
        correctOptionId: "a",
        explanation:
          "Fire-hazard group compliance in egress paths is a hard NCC requirement—never guess or defer without flagging a tender blocker.",
      },
      {
        id: "ar-l3-q2",
        prompt:
          "Why does Row JN-09 ('Reconstituted Stone Benchtop') demand an immediate regulatory flag on an Australian project?",
        options: [
          { id: "a", label: "Because 14 weeks is too short a lead time." },
          {
            id: "b",
            label: "Australia prohibited the manufacture, supply, and installation of engineered stone benchtops containing crystalline silica from July 2024—spec must be replaced with a compliant alternative.",
          },
          { id: "c", label: "Kitchen benchtops require a P5 slip rating." },
        ],
        correctOptionId: "b",
        explanation:
          "Legacy BIM libraries often carry outdated 'reconstituted stone' family names; automated QA audits catch prohibited materials before tender.",
      },
      {
        id: "ar-l3-q3",
        prompt:
          "Row CL-02 has a blank bim_type_mark column. What happens if this goes uncorrected into tender drawings?",
        options: [
          {
            id: "a",
            label: "Drawings and schedules lose their tag cross-reference, leading to missed QS take-offs and builder RFIs.",
          },
          { id: "b", label: "Nothing—BIM tags are purely decorative." },
          { id: "c", label: "The ceiling automatically gets removed from the building." },
        ],
        correctOptionId: "a",
        explanation:
          "Broken BIM type marks sever the link between plans, elevations, and cost schedules.",
      },
    ],
  },

  // =========================================================================
  // TRACK 3: CIVIL, STRUCTURAL, MEP & ESD ENGINEERING (3 Labs · 135 min)
  // =========================================================================
  {
    slug: "p2-engineering-lab1",
    part: "part-2",
    disciplineSlug: "engineering-esd",
    order: 1,
    code: "EN-L1",
    title: "Lab 1: Borehole, Flood & Traffic Table Extraction",
    subtitle:
      "Foundational Extraction — Pull structured geotechnical borehole profiles, 1% AEP flood levels, and peak traffic generation metrics from redacted technical report extracts without losing units or datums.",
    durationMinutes: 45,
    level: "Foundational",
    objectives: [
      "Extract borehole soil/rock depths, groundwater levels, flood RL datums (m AHD), and traffic trip rates with exact units preserved.",
      "Flag datum mismatches (e.g., depth below ground surface vs. m AHD) that corrupt basement design.",
      "Keep all bearing-capacity, hydraulic sizing, and structural design math strictly inside engineering software.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "engineering-lab1-geotech-flood-traffic.md",
      title: "Redacted Geotech, Flood & Traffic Appendices Summary",
      format: "Markdown",
      description:
        "Consolidated redacted technical extract containing 4 borehole logs (BH1–BH4), groundwater readings, 1% AEP flood level + freeboard, and AM/PM traffic trip rates.",
      redactionNote: "Site anonymised to [PRECINCT-WEST]; consultant headers stripped.",
      preview: `# Technical Due Diligence Extract — [PRECINCT-WEST]
## 1. Geotechnical Boreholes (Surface RL ~ 14.2 m AHD)
- BH1: 0.0–1.4 m uncontrolled fill; 1.4–3.8 m stiff clay; 3.8–7.5 m weathered basalt (Class IV rock); groundwater encountered at 3.2 m below ground level (approx. RL 11.0 m AHD).
- BH2: 0.0–2.1 m uncontrolled fill (brick/ash); 2.1–4.5 m soft silty clay; 4.5–8.0 m Class III basalt; groundwater at 2.9 m BGL (RL 11.3 m AHD).
- BH3: Refusal on Class II basalt at 2.6 m BGL; dry to refusal.
## 2. Flood Study (Council Model Rev 2025)
- 1% AEP Flood Level: RL 13.65 m AHD. Minimum habitable floor level: RL 14.15 m AHD (500 mm freeboard). Basement crest minimum: RL 13.95 m AHD.
## 3. Traffic Impact Extract
- Proposed 85 apartments + 450 sqm retail: 48 AM peak trips / 56 PM peak trips. Intersection LoS drops from C to D at South St signalised junction.`,
    },
    sections: [
      {
        heading: "Preserving engineering units, datums, and spatial variance",
        paragraphs: [
          "During due diligence, a project manager often has 300 pages of geotechnical, flood, and traffic appendices sitting in a data room. AI can extract structured summary tables across boreholes and flood levels in minutes—provided you enforce strict **datum hygiene** (`m BGL` vs. `m AHD`) and prevent AI from averaging across boreholes (averaging BH2's 4.5 m rock depth with BH3's 2.6 m rock depth hides both soft-clay piling costs AND shallow hard-rock excavation costs!).",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-en-lab1",
      title: "Datum-Safe Technical Appendix Extractor",
      disciplineSlug: "engineering-esd",
      lessonSlug: "p2-engineering-lab1",
      weakPrompt: "Summarise the ground conditions, flood level, and traffic report in one short paragraph.",
      weakReason:
        "Averages varying borehole rock depths, mixes BGL with AHD datums, and drops the basement crest freeboard requirement.",
      structuredPrompt: `ROLE: Act as a Chartered Civil/Structural Engineering Coordinator preparing a Technical Constraints Summary for [PRECINCT-WEST].

PROJECT CONTEXT: Attached is a redacted extract of Geotechnical, Flood, and Traffic appendices. Rely strictly on supplied figures. NEVER average borehole depths or convert datums unless both figures are explicitly stated in the source.

TASK:
1. Extract a borehole-by-borehole table preserving exact depths (m BGL), rock class, uncontrolled fill depth, and groundwater levels (m BGL and m AHD where stated).
2. Extract all Flood RLs (1% AEP, habitable FFL, basement crest) in exact m AHD with freeboard notes.
3. Extract Traffic peak trip counts and Level of Service (LoS) impacts.
4. Highlight engineering cost/design triggers (e.g., basement tanking/dewatering, rock breaking in BH3, uncontrolled fill disposal, crest ramp grading).

OUTPUT FORMAT:
- Three structured Markdown tables (Geotech | Flood Levels | Traffic Summary) followed by a "Design & Cost Handover Flags for Architect & QS" list.
- Guardrail: Preserve exact units (m BGL vs m AHD). End with a notice that all foundation, dewatering, and flood designs require RPEQ/CPEng human sign-off.`,
      whyItWorks: [
        "Refuses to average heterogeneous boreholes—exposing both shallow Class II basalt rock breaking AND deep soft clay.",
        "Locks in m BGL vs. m AHD units so basement levels never get shifted by mistake.",
        "Converts technical facts directly into handover flags for the Architect and QS.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Mixing 'metres below ground' (m BGL) with Australian Height Datum (m AHD)",
        aiFailureMode: "Reports 'Groundwater at 3.2 m AHD' instead of '3.2 m BGL (RL 11.0 m AHD)'—an 8-metre error.",
        humanVerificationStep: "Verify every RL and depth unit directly against the original borehole log header and registered feature survey.",
      },
      {
        trapTitle: "Averaging worst-case borehole profiles",
        aiFailureMode: "States 'Rock starts around 3.6 m average', masking shallow 2.6 m Class II basalt at BH3 and 2.1 m uncontrolled fill at BH2.",
        humanVerificationStep: "Map each borehole spatially against the proposed basement footprint before pricing excavation or shoring.",
      },
    ],
    scenarioQuestions: [
      {
        id: "en-l1-q1",
        prompt:
          "Why is averaging rock depth across BH1 (3.8 m), BH2 (4.5 m), and BH3 (2.6 m) a serious technical and cost error?",
        options: [
          {
            id: "a",
            label: "Averaging hides both expensive hard-rock hammering at BH3 (Class II basalt at 2.6 m) and deeper contaminated/uncontrolled fill plus soft clay retention at BH2.",
          },
          { id: "b", label: "Because Class II basalt is softer than clay." },
          { id: "c", label: "Because boreholes are only used for landscaping." },
        ],
        correctOptionId: "a",
        explanation:
          "Geotechnical risk is governed by spatial extremes, never averages. Keep borehole rows separate.",
      },
      {
        id: "en-l1-q2",
        prompt:
          "With groundwater at RL 11.0–11.3 m AHD and surface RL at 14.2 m AHD, what immediate engineering handover flag applies to a single-level basement (~3.6 m excavation)?",
        options: [
          { id: "a", label: "No groundwater interaction will occur." },
          {
            id: "b",
            label: "Excavation to ~RL 10.6 m AHD penetrates the groundwater table—requiring dewatering permits, tanked basement waterproofing, and uplift/buoyancy design.",
          },
          { id: "c", label: "The 1% AEP flood level automatically drains the basement." },
        ],
        correctOptionId: "b",
        explanation:
          "Basement underside below RL 11.3 m AHD triggers permanent tanking, buoyancy checks, and temporary dewatering allowances.",
      },
      {
        id: "en-l1-q3",
        prompt:
          "Who must sign off on final footing bearing capacities, shoring design, and flood crest levels?",
        options: [
          { id: "a", label: "The AI assistant once the table is generated." },
          { id: "b", label: "Qualified Chartered / Registered Engineers (CPEng / RPEQ / registered state practitioner)." },
          { id: "c", label: "The marketing team." },
        ],
        correctOptionId: "b",
        explanation:
          "All structural, geotechnical, and hydraulic engineering calculations require qualified human sign-off.",
      },
    ],
  },
  {
    slug: "p2-engineering-lab2",
    part: "part-2",
    disciplineSlug: "engineering-esd",
    order: 2,
    code: "EN-L2",
    title: "Lab 2: Multi-Discipline Specification Clash Triage",
    subtitle:
      "Intermediate Cross-Checking — Cross-read redacted Structural, Mechanical, Hydraulic, and Electrical specification extracts to uncover spatial, penetration, and clearance clashes before IFC issue.",
    durationMinutes: 45,
    level: "Intermediate",
    objectives: [
      "Identify hidden inter-discipline clashes written inside text specifications that 3D clash detection alone often misses.",
      "Produce an owner-assigned clash resolution register prior to Issued-for-Construction (IFC) drawings.",
      "Separate confirmed specification contradictions from items needing BIM Navisworks/Solibri model checks.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "engineering-lab2-multidiscipline-spec-clash.md",
      title: "Redacted Structural, Mechanical, Hydraulic & Electrical Spec Extracts",
      format: "Markdown",
      description:
        "Four redacted design specification excerpts containing embedded clashes around post-tensioned transfer slab penetrations, riser sizing, ceiling plenum depth, and switchroom hydraulic pipe prohibitions.",
      redactionNote: "Project code [TOWER-B-COORD]; zero consultant firm or client identifiers.",
      preview: `# Multi-Discipline Specification Excerpts — [TOWER-B-COORD]
- Structural Spec §4.3: Level 2 transfer slab is 450 mm post-tensioned concrete. Zero penetrations >150 mm diameter permitted within 1.5 m of column grids without prior structural redesign.
- Mechanical Spec §7.2: Supply/exhaust duct risers require a 900x450 mm penetration on Grid C4 (0.8 m from column) and 420 mm clear ceiling plenum in typical corridors (slab-to-slab 3050 mm, ceiling height 2600 mm, slab thickness 220 mm).
- Hydraulic Spec §5.8: Horizontal 100 mm sanitary drainage lines require 1:60 fall across 12 m corridor runs (200 mm vertical drop plus 120 mm pipe/lagging) and route directly above Ground Main Switch Room (MSR-01).
- Electrical Spec §3.1: Strictly zero water, stormwater, or sanitary pipework permitted within or passing directly over Main Switch Room MSR-01 (AS/NZS 3000 compliance).`,
    },
    sections: [
      {
        heading: "Catching paper clashes before they hit site",
        paragraphs: [
          "Even on BIM projects, critical rules—like 'no penetrations within 1.5 m of PT transfer columns' or 'zero wet pipes over the Main Switch Room'—live in Word/PDF specifications rather than 3D geometry. AI excels at reading four discipline specifications side-by-side and spotlighting exact clause contradictions before tender or pour.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-en-lab2",
      title: "Multi-Discipline Spec Clash Triage Prompt",
      disciplineSlug: "engineering-esd",
      lessonSlug: "p2-engineering-lab2",
      weakPrompt: "Are there any problems between these four engineering specs?",
      weakReason:
        "Produces vague narrative observations without citing exact clashing clause pairs or assigning a lead resolution owner.",
      structuredPrompt: `ROLE: Act as a Principal Design Manager running a pre-IFC Multi-Discipline Specification Clash Audit for [TOWER-B-COORD].

PROJECT CONTEXT: Attached are redacted excerpts from the Structural, Mechanical, Hydraulic, and Electrical specifications. Rely strictly on supplied clauses.

TASK:
Cross-compare all four specifications and identify every spatial, penetration, plenum-depth, or regulatory contradiction between disciplines.

OUTPUT FORMAT:
- Markdown Table: Clash ID | Disciplines in Conflict | Exact Clashing Clause Pair | Plain-English Conflict Description | Construction Risk if Unresolved | Lead Discipline to Propose Fix | Model/Calc Check Required.
- Highlight ceiling plenum stack-up math explicitly as a "Verify in CAD/Section" item (e.g., slab-to-slab minus slab minus ceiling height vs. required duct/pipe zone).
- Guardrail: Do not redesign structures or certify AS/NZS 3000 electrical compliance; flag for qualified RPEQ/CPEng sign-off.`,
      whyItWorks: [
        "Forces clause-to-clause citation pairing (e.g., Structural §4.3 vs. Mechanical §7.2).",
        "Flags the AS/NZS 3000 wet-pipe-over-switchroom breach immediately.",
        "Surfaces the corridor ceiling plenum squeeze (3050 - 220 - 2600 = 230 mm available vs. 420 mm duct + 320 mm sanitary drop) for CAD section verification.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "AI proposing unauthorised structural core-drilling",
        aiFailureMode: "Suggests 'simply core-drill the 900x450 mm opening in the post-tensioned transfer slab on site'.",
        humanVerificationStep: "NEVER cut or relocate penetrations in post-tensioned slabs without formal chartered structural engineer redesign and sign-off.",
      },
      {
        trapTitle: "Missing cumulative ceiling zone arithmetic",
        aiFailureMode: "Notes duct height and pipe drop separately without checking whether both fit inside the available slab-to-ceiling void.",
        humanVerificationStep: "Verify critical corridor cross-sections directly in coordinated 3D BIM/Navisworks and 1:20 reflected ceiling sections.",
      },
    ],
    scenarioQuestions: [
      {
        id: "en-l2-q1",
        prompt:
          "Which critical electrical safety clash exists between Hydraulic Spec §5.8 and Electrical Spec §3.1?",
        options: [
          {
            id: "a",
            label: "Hydraulic Spec routes sanitary drainage directly over Main Switch Room MSR-01, directly breaching Electrical Spec §3.1 and AS/NZS 3000 prohibitions on wet services above switchrooms.",
          },
          { id: "b", label: "Electrical switchrooms require 1:60 floor fall." },
          { id: "c", label: "Sanitary pipes cannot be 100 mm diameter." },
        ],
        correctOptionId: "a",
        explanation:
          "Wet services passing over a Main Switch Room is a major electrical compliance defect that causes mandatory rerouting if missed before pour.",
      },
      {
        id: "en-l2-q2",
        prompt:
          "With slab-to-slab = 3050 mm, slab thickness = 220 mm, and ceiling height = 2600 mm, the available ceiling plenum is 230 mm—yet Mechanical Spec §7.2 needs 420 mm and Hydraulic needs 320 mm. What should happen next?",
        options: [
          { id: "a", label: "Proceed to tender and let the plumber work it out on site." },
          {
            id: "b",
            label: "Log a High-Severity Spatial Clash for an urgent BIM coordination workshop between Architect, Mechanical, and Hydraulic engineers (evaluating bulkhead zones, rerouting, or floor-to-floor increase).",
          },
          { id: "c", label: "Ask AI to approve lowering the corridor ceiling to 1950 mm." },
        ],
        correctOptionId: "b",
        explanation:
          "Resolving plenum clashes in BIM before tender prevents ceiling bulkheads, NCC headroom breaches, and major site variations.",
      },
      {
        id: "en-l2-q3",
        prompt:
          "Why does Mechanical Spec §7.2 (900x450 mm penetration 0.8 m from Grid C4 column) conflict with Structural Spec §4.3?",
        options: [
          {
            id: "a",
            label: "Structural §4.3 prohibits penetrations larger than 150 mm within 1.5 m of column grids in the post-tensioned transfer slab without structural redesign.",
          },
          { id: "b", label: "Mechanical ducts are always circular." },
          { id: "c", label: "There is no conflict because 0.8 m is less than 1.5 m." },
        ],
        correctOptionId: "a",
        explanation:
          "A 900x450 mm duct penetration inside the 1.5 m punching-shear/tendon zone of a PT transfer column requires immediate structural resolution.",
      },
    ],
  },
  {
    slug: "p2-engineering-lab3",
    part: "part-2",
    disciplineSlug: "engineering-esd",
    order: 3,
    code: "EN-L3",
    title: "Lab 3: Green Star Buildings v1.1 Credit Evidence & Embodied-Carbon Summaries",
    subtitle:
      "Advanced Workflow Build — Audit an upfront embodied-carbon and Green Star Buildings v1.1 credit register CSV for missing Environmental Product Declarations (EPDs), inconsistent units, and submission gaps.",
    durationMinutes: 45,
    level: "Advanced",
    objectives: [
      "Audit a Green Star Buildings v1.1 credit evidence tracker to spot missing supplier EPDs and expired certifications.",
      "Separate deterministic embodied-carbon totals (calculated in LCA software/Excel) from qualitative evidence completeness checks.",
      "Prepare an auditable ESD submission readiness memo for Green Star Certified Assessor review.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "engineering-lab3-greenstar-carbon.csv",
      title: "Redacted Green Star Buildings v1.1 & Upfront Carbon Register",
      format: "CSV",
      description:
        "Material quantities, concrete cement-replacement targets, EPD validity dates, and Green Star Buildings v1.1 credit evidence status across 10 building elements.",
      redactionNote: "Project code [ESD-5STAR-DELTA]; concrete/steel suppliers anonymised.",
      preview: `element,material_spec,quantity,unit,epd_status,epd_expiry,credit_ref,evidence_note
Substructure Concrete,40 MPa 35% SCM Blend,1450,m3,Product-Specific EPD,2027-08-31,Upfront Carbon Emissions,"Mix design trial pending strength sign-off"
Reinforcing Steel,500N Rebar (EAF Route),410,tonnes,Expired EPD,2025-11-30,Responsible Products,"Supplier renewing EPD—old cert attached"
Facade Glazing,Double Glazed Low-E Unit,2850,m2,Industry Average Only,NA,Upfront Carbon Emissions,"No product-specific EPD provided yet"
Refrigerants,Chiller R-513A (GWP 631),180,kg,Datasheet Confirmed,NA,Responsible Systems,"Verify leak detection interlock spec"`,
    },
    sections: [
      {
        heading: "Keeping Green Star evidence audit-ready without fabricating carbon math",
        paragraphs: [
          "Under GBCA Green Star Buildings v1.1, losing a single Responsible Products or Upfront Carbon credit because a supplier attached an expired EPD or a generic brochure can delay certification or trigger contractual liquidated damages. AI excels at auditing credit evidence registers for expiry dates, missing third-party verifications, and contractor follow-ups—while your accredited ESD engineer runs all Life Cycle Assessment (LCA) totals deterministically in eTool/One Click LCA/Excel.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-en-lab3",
      title: "Green Star Buildings v1.1 Evidence & EPD Completeness Audit",
      disciplineSlug: "engineering-esd",
      lessonSlug: "p2-engineering-lab3",
      weakPrompt: "Calculate our upfront carbon score and confirm we will pass 5-Star Green Star.",
      weakReason:
        "Asks AI to invent embodied-carbon factors and certify a formal GBCA rating without deterministic LCA modelling.",
      structuredPrompt: `ROLE: Act as an ESD Coordinator preparing a Green Star Buildings v1.1 Evidence Readiness Audit for [ESD-5STAR-DELTA] prior to GBCA submission.

PROJECT CONTEXT: Attached is a redacted material and credit evidence CSV. Current review date is 2026. Do NOT calculate LCA kgCO2e totals or estimate emission factors not supplied in the file.

TASK:
1. Flag every row with an expired EPD, missing product-specific EPD, pending structural mix sign-off, or incomplete commissioning/interlock evidence.
2. Group blockers by Green Star credit area (Upfront Carbon Emissions, Responsible Products, Responsible Systems) and assign the responsible party (Contractor, Structural Engineer, MEP Engineer, ESD Lead).
3. Draft concise supplier/contractor RFI requests stating the exact missing documentary proof.

OUTPUT FORMAT:
- Table 1: Evidence Blocker Register (Element | Credit Ref | Evidence Gap | Expiry/Risk | Action Owner | Exact Proof Required).
- Section 2: Short "Deterministic LCA Inputs Still Pending" checklist for the ESD engineer's LCA model.
- Guardrail: Explicitly state that Green Star credit compliance and LCA emission totals must be verified by a qualified ESD practitioner and GBCA Certified Assessor.`,
      whyItWorks: [
        "Catches the expired steel EPD (2025-11-30) and unconfirmed concrete 35% SCM structural strength sign-off.",
        "Keeps all kgCO2e calculations strictly inside deterministic LCA software.",
        "Generates immediate, specific documentary RFIs for the head contractor and suppliers.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Inventing kgCO2e emission factors from memory",
        aiFailureMode: "Multiplies concrete m3 by an outdated overseas emission factor and claims a '22% upfront carbon reduction achieved'.",
        humanVerificationStep: "Run all upfront carbon calculations strictly inside approved LCA software using verified Australian/product-specific EPDs.",
      },
      {
        trapTitle: "Overlooking structural curing impact of high-SCM low-carbon concrete",
        aiFailureMode: "Recommends jumping to 60% cement replacement across post-tensioned slabs without checking early-age stripping strength.",
        humanVerificationStep: "Obtain written structural engineer approval and batch-plant trial data before committing to low-carbon concrete mixes on critical-path pours.",
      },
    ],
    scenarioQuestions: [
      {
        id: "en-l3-q1",
        prompt:
          "The Reinforcing Steel row lists an EPD expiring on 2025-11-30 (prior to the 2026 submission). Why must this be flagged as a submission blocker?",
        options: [
          {
            id: "a",
            label: "GBCA certification requires current, valid third-party verified EPDs covering the procurement/delivery period—an expired certificate risks losing the credit during audit.",
          },
          { id: "b", label: "EPDs never expire once issued." },
          { id: "c", label: "Steel does not count toward upfront embodied carbon." },
        ],
        correctOptionId: "a",
        explanation:
          "Expired certificates are one of the most common reasons Green Star submissions receive round-1 assessor RFIs.",
      },
      {
        id: "en-l3-q2",
        prompt:
          "Why does Substructure Concrete (35% SCM blend) require coordination with the Structural Engineer even though its EPD is valid to 2027?",
        options: [
          {
            id: "a",
            label: "The evidence note shows mix design trial strength sign-off is still pending—high-SCM mixes can affect early-age strength and construction programme.",
          },
          { id: "b", label: "Because 40 MPa concrete cannot be poured in substructures." },
          { id: "c", label: "Because valid EPDs must be shorter than 6 months." },
        ],
        correctOptionId: "a",
        explanation:
          "Sustainability specifications must always align with structural performance and site curing cycles.",
      },
      {
        id: "en-l3-q3",
        prompt:
          "Where should final upfront carbon kgCO2e/m2 totals and Green Star credit points be calculated?",
        options: [
          { id: "a", label: "Inside a conversational AI chat reply." },
          {
            id: "b",
            label: "Inside deterministic LCA modelling tools / verified spreadsheets reviewed by a qualified ESD practitioner.",
          },
          { id: "c", label: "Estimated roughly from the building height." },
        ],
        correctOptionId: "b",
        explanation:
          "Deterministic LCA models with audited EPDs are mandatory for credible carbon reporting and GBCA review.",
      },
    ],
  },

  // =========================================================================
  // TRACK 4: QUANTITY SURVEYING & COST ESTIMATING (3 Labs · 135 min)
  // =========================================================================
  {
    slug: "p2-qs-lab1",
    part: "part-2",
    disciplineSlug: "quantity-surveying",
    order: 1,
    code: "QS-L1",
    title: "Lab 1: Normalising Unstructured Trade Quote PDFs",
    subtitle:
      "Foundational Extraction — Convert a messy, narrative piling & civil subcontractor quote into a clean, line-by-line Excel-ready schedule with every exclusion, validity cap, and rise-and-fall clause isolated.",
    durationMinutes: 45,
    level: "Foundational",
    objectives: [
      "Normalise unstructured narrative trade quotes into standard AIQS-style elemental rows without altering quoted figures.",
      "Isolate buried exclusions, provisional rates, rock-drilling daywork clauses, and short quote validity periods.",
      "Verify every extracted dollar figure 100% against the source quote before entering Excel.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "qs-lab1-unstructured-piling-quote.md",
      title: "Redacted Unstructured Piling & Shoring Trade Quote",
      format: "Markdown",
      description:
        "Realistic messy email/PDF quote text for CFA perimeter shoring piles with embedded exclusions for rock socketing, spoil haulage, crane pad, and GST.",
      redactionNote: "Subcontractor anonymised as [PILING-CO-A]; site anonymised as [SITE-BETA].",
      preview: `QUOTATION REF: Q-8841 ([PILING-CO-A] — Redacted)
Site: [SITE-BETA] | Date: 12 Mar 2026 | Validity: 14 days only
We are pleased to offer CFA Perimeter Retention Piling (68 piles x 600mm dia x 9.5m avg depth) for a Lump Sum of $418,500 EX GST.
Included: Mob/demob (1 visit only), supply & place 40MPa concrete, 12m steel cages per prelim sketch.
Notes & Conditions (fine print):
- Price assumes firm clay/stiff soil only. Rock encountered (>10 MPa UCS) charged as extra at $685/hr rig standing + $420/m rock auger wear.
- Excludes working platform / piling mat design & certification, traffic control, service locating/pot-holing, spoil removal off-site, and concrete pump washout bins.
- Steel price subject to quarterly rise-and-fall if awarded after 30 days. Retention capped at 2.5% bank guarantee only.`,
    },
    sections: [
      {
        heading: "Why the fine print costs more than the headline lump sum",
        paragraphs: [
          "Subcontractor quotes rarely follow your tender schedule format. Critical cost bombs—like excluding off-site spoil disposal, piling platform certification, or charging $685/hr when Class II basalt rock appears—sit buried in three-line footers. AI normalises narrative quotes into consistent CSV tables in seconds, letting the Quantity Surveyor spend their time on commercial risk pricing rather than retyping PDFs.",
        ],
        callout: {
          title: "Zero AI arithmetic on tender totals",
          body: "AI extracts verbatim quoted rates and text exclusions; every extended total, GST addition, and risk allowance calculation must run inside your deterministic cost plan / Excel workbook and receive qualified QS sign-off.",
          tone: "guardrail",
        },
      },
    ],
    promptComparison: {
      id: "prompt-qs-lab1",
      title: "Unstructured Trade Quote Normaliser",
      disciplineSlug: "quantity-surveying",
      lessonSlug: "p2-qs-lab1",
      weakPrompt: "What is the total cost of this piling quote including GST and rock?",
      weakReason:
        "Asks AI to guess rock hours and calculate totals in prose instead of normalising verbatim scope, exclusions, and commercial conditions.",
      structuredPrompt: `ROLE: Act as a Chartered Quantity Surveyor normalising a redacted subcontractor trade quote into an Excel-ready evaluation sheet for [SITE-BETA].

PROJECT CONTEXT: Attached is an unstructured piling quotation from [PILING-CO-A]. Copy every number verbatim—do NOT add GST, sum line items, or estimate rock hours.

TASK:
1. Extract commercial metadata (Quote Ref, Date, Validity Window, GST Basis, Mobilisation Limits, Retention/Security Terms, Rise-and-Fall Triggers).
2. Extract stated Included Scope items verbatim.
3. Extract EVERY Exclusion and Conditional Extra Rate into a structured Risk & Allowance table so the QS can price missing scope inside Excel.

OUTPUT FORMAT:
- Section 1: Commercial Terms Table (Term | Quoted Position | Commercial Risk Flag).
- Section 2: Clean CSV block of Scope & Exclusions (category,item_description,quoted_amount_ex_gst,unit_or_basis,status_included_or_excluded,qs_allowance_required).
- Guardrail: Write "NOT STATED" where absent. All $/sqm rates, GST, and risk allowances require qualified QS pricing and sign-off in Excel.`,
      whyItWorks: [
        "Preserves verbatim quoted figures and explicitly locks GST basis (EX GST) to prevent 10% comparison errors.",
        "Pulls every hidden exclusion (piling mat, spoil haulage, service pot-holing, rock standing rate) directly into QS allowance rows.",
        "Flags the tight 14-day validity window and 2.5% retention cap immediately.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Quietly dropping 'EX GST' vs 'INC GST'",
        aiFailureMode: "Copies '$418,500' into a comparison table beside another quote that included GST, creating an instant 10% illusion of savings.",
        humanVerificationStep: "Verify GST status verbatim on every quote header and normalise all figures to EX GST inside Excel.",
      },
      {
        trapTitle: "Missing '1 mobilisation visit only' clause",
        aiFailureMode: "Ignores the parenthetical '(1 visit only)' which triggers a $18k–$35k remobilisation variation if staged excavation is needed.",
        humanVerificationStep: "Cross-check mobilisation assumptions against the builder's staging programme before contract award.",
      },
    ],
    scenarioQuestions: [
      {
        id: "qs-l1-q1",
        prompt:
          "If geotechnical boreholes on Site Beta already showed Class II basalt rock at 2.6 m depth, why is [PILING-CO-A]'s '$418,500 Lump Sum' misleading?",
        options: [
          {
            id: "a",
            label: "The lump sum assumes stiff clay only—drilling into rock triggers open-ended $685/hr standing charges plus $420/m auger wear extras.",
          },
          { id: "b", label: "CFA rigs cannot drill in clay." },
          { id: "c", label: "Because lump sum prices always override written rock exclusions." },
        ],
        correctOptionId: "a",
        explanation:
          "A low headline lump sum paired with open-ended rock rates frequently finishes far higher than an inclusive bid.",
      },
      {
        id: "qs-l1-q2",
        prompt:
          "Which three excluded scope items in [PILING-CO-A]'s quote must the QS carry in other trades or preliminary allowances to compare bids apples-to-apples?",
        options: [
          {
            id: "a",
            label: "Certified piling working platform, off-site spoil haulage/disposal, and underground service pot-holing/traffic control.",
          },
          { id: "b", label: "Supply of 40 MPa concrete and 12 m steel cages." },
          { id: "c", label: "Building permit fees only." },
        ],
        correctOptionId: "a",
        explanation:
          "Normalisation ensures every excluded item is explicitly allowed for before ranking bidders.",
      },
      {
        id: "qs-l1-q3",
        prompt:
          "Why did the prompt forbid AI from adding GST or estimating rock drilling totals in chat prose?",
        options: [
          {
            id: "a",
            label: "All commercial cost plan math, GST, and risk allowances must remain deterministic inside Excel and be signed off by a qualified Quantity Surveyor.",
          },
          { id: "b", label: "Because GST does not apply to piling." },
          { id: "c", label: "Because Excel cannot multiply by 1.1." },
        ],
        correctOptionId: "a",
        explanation:
          "Keep AI on verbatim text extraction and exclusion hunting; keep all pricing math inside Excel.",
      },
    ],
  },
  {
    slug: "p2-qs-lab2",
    part: "part-2",
    disciplineSlug: "quantity-surveying",
    order: 2,
    code: "QS-L2",
    title: "Lab 2: 3-Bidder Scope-Gap Hunting",
    subtitle:
      "Intermediate Cross-Checking — Interrogate a 3-bidder head-contractor tender CSV to expose hidden exclusions around authority headworks, rock excavation, party walls, and understated provisional sums.",
    durationMinutes: 45,
    level: "Intermediate",
    objectives: [
      "Hunt classic Australian tender scope gaps across 3 anonymised bidders (headworks, rock, party walls, provisional sums, escalation).",
      "Spot 'artificially cheap' headline bids propped up by low Provisional Sums (PS) and Prime Cost (PC) allowances.",
      "Draft sharp post-tender clarification questions (PTQs) ready for structured bidder interviews.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "qs-lab2-3-bidder-tender-comparison.csv",
      title: "Redacted 3-Bidder Trade & Head Contract Comparison CSV",
      format: "CSV",
      description:
        "Side-by-side comparison of [BIDDER-A], [BIDDER-B], and [BIDDER-C] across preliminaries, bulk excavation, rock, authority headworks, party wall protection, lifts, and provisional sums.",
      redactionNote: "All contractor names anonymised to [BIDDER-A/B/C]; project code [TENDER-38-UNITS].",
      preview: `trade_item,bidder_a_ex_gst,bidder_a_notes,bidder_b_ex_gst,bidder_b_notes,bidder_c_ex_gst,bidder_c_notes
Preliminaries & Supervision,1180000,"52-week programme; crane incl",940000,"44-week programme; excludes street gantry & council hoarding permits",1210000,"54-week programme; all permits incl"
Bulk Excavation & Rock,465000,"Fixed price incl rock to RL 9.5m",290000,"EXCLUDES rock >5MPa & contaminated spoil levy (dayworks extra)",480000,"Includes 350m3 rock allowance; extra at $290/m3"
Authority Headworks & Substation,320000,"Fixed incl kiosk substation",0,"EXCLUDED — by Principal",310000,"Provisional Sum $310k"
Adjoining Party Wall / Underpinning,145000,"Fixed per structural spec",40000,"PS $40k allowance only — excludes dilapidation surveys",155000,"Fixed incl dilapidation surveys"`,
    },
    sections: [
      {
        heading: "Why the lowest tender is often the most expensive build",
        paragraphs: [
          "Bidder B's headline price looks $600k–$900k cheaper than Bidders A and C—until you read the notes column. Bidder B excluded authority headworks/substation ($320k), excluded rock excavation and contaminated spoil levies, cut party-wall underpinning to a token $40k Provisional Sum, and omitted council hoarding permits.",
          "AI shines at reading every bidder note column simultaneously and flagging **asymmetric qualifications** so the QS can build an apples-to-apples normalisation table inside Excel.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-qs-lab2",
      title: "3-Bidder Scope-Gap & Provisional Sum Hunter",
      disciplineSlug: "quantity-surveying",
      lessonSlug: "p2-qs-lab2",
      weakPrompt: "Which of Bidder A, B, or C should we award the contract to?",
      weakReason:
        "Invites AI to make a commercial award recommendation using unnormalised headline prices rather than exposing scope gaps.",
      structuredPrompt: `ROLE: Act as a Senior Commercial Quantity Surveyor auditing a 3-bidder tender return for [TENDER-38-UNITS] prior to Post-Tender Clarification (PTC) interviews.

PROJECT CONTEXT: Attached is a redacted CSV of [BIDDER-A], [BIDDER-B], and [BIDDER-C] EX GST prices and notes. Do NOT sum totals or recommend contract award—focus strictly on scope gaps, qualification asymmetries, and PS/PC traps.

TASK:
1. Scan every row across all three bidders and flag every Exclusion, Provisional Sum (PS), Prime Cost (PC), programme mismatch, or open-ended dayworks rate—specifically checking Headworks/Substation, Rock/Spoil, Party Walls/Dilapidation, Preliminaries/Permits, and Design/Contingency caps.
2. List the exact normalisation adjustments the QS must model in Excel to bring all 3 bids to an equal scope baseline.
3. Draft numbered Post-Tender Clarification Questions (PTQs) tailored to each bidder.

OUTPUT FORMAT:
- Table 1: Scope-Gap & Asymmetric Risk Matrix (Trade Item | Bidder A Position | Bidder B Position | Bidder C Position | Equalisation Adjustment Needed in Excel).
- Section 2: Numbered Post-Tender Clarification Questions grouped by [BIDDER-A], [BIDDER-B], and [BIDDER-C].
- Guardrail: Keep all normalised totals and $/sqm checks inside Excel under qualified QS sign-off.`,
      whyItWorks: [
        "Refuses to recommend an award on raw unnormalised numbers.",
        "Systematically hunts headworks, rock, party walls, hoarding permits, and token provisional sums.",
        "Outputs numbered, crisp Post-Tender Clarification questions ready to send.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Accepting understated Provisional Sums as fixed savings",
        aiFailureMode: "Notes Bidder B priced party walls at $40k without flagging that Bidders A and C priced $145k–$155k fixed, signalling a $100k+ post-award blowout.",
        humanVerificationStep: "Equalise all Provisional Sums to a common realistic QS benchmark figure across all bidders inside your Excel comparison workbook.",
      },
      {
        trapTitle: "Missing unrealistic construction duration risk",
        aiFailureMode: "Treats Bidder B's 44-week programme as an unalloyed benefit without questioning whether 8–10 weeks faster than peers is achievable.",
        humanVerificationStep: "Require a resource-loaded construction programme and crane/hoist schedule before accepting an aggressive duration.",
      },
    ],
    scenarioQuestions: [
      {
        id: "qs-l2-q1",
        prompt:
          "In the redacted 3-bidder CSV, why does Bidder B's '$0' on Authority Headworks & Substation NOT represent a $320,000 saving?",
        options: [
          {
            id: "a",
            label: "Bidder B marked it 'EXCLUDED — by Principal', meaning the developer still pays the full ~$310k–$320k directly plus coordination risk.",
          },
          { id: "b", label: "Bidder B gets free power substations from utility authorities." },
          { id: "c", label: "Headworks fees are optional on 38-unit developments." },
        ],
        correctOptionId: "a",
        explanation:
          "Excluded items must be added back at a consistent allowance in the QS equalisation table.",
      },
      {
        id: "qs-l2-q2",
        prompt:
          "How should the QS handle Bidder B's '$40,000 Provisional Sum' on Adjoining Party Wall / Underpinning when Bidders A and C submitted fixed prices of $145k and $155k?",
        options: [
          { id: "a", label: "Leave it at $40,000 because the contract says Provisional Sum." },
          {
            id: "b",
            label: "Flag it as an understated PS trap, equalise it in the Excel comparison to the market benchmark (~$150k plus dilapidation surveys), and issue a PTQ requiring a fixed price.",
          },
          { id: "c", label: "Ask AI to average $40k and $150k and award immediately." },
        ],
        correctOptionId: "b",
        explanation:
          "Understated Provisional Sums shift cost risk straight back onto the Principal after contract execution.",
      },
      {
        id: "qs-l2-q3",
        prompt:
          "Before uploading a live 3-bidder tender return to an approved AI workspace, what must you redact?",
        options: [
          { id: "a", label: "The trade names and provisional sum notes." },
          {
            id: "b",
            label: "Contractor company names, ABNs, estimator signatures, and identifiable client/project addresses.",
          },
          { id: "c", label: "The column headers." },
        ],
        correctOptionId: "b",
        explanation:
          "Anonymising bidder identities protects commercial probity and confidentiality while keeping full analytical accuracy.",
      },
    ],
  },
  {
    slug: "p2-qs-lab3",
    part: "part-2",
    disciplineSlug: "quantity-surveying",
    order: 3,
    code: "QS-L3",
    title: "Lab 3: Monthly Progress-Claim & Variation Audit Memos",
    subtitle:
      "Advanced Workflow Build — Audit Progress Claim #07 and its attached variation register for front-loading, unapproved dayworks, duplicate preliminary claims, and Security of Payment statutory deadlines.",
    durationMinutes: 45,
    level: "Advanced",
    objectives: [
      "Audit monthly progress claim narratives and variation registers against site inspection notes and contract status.",
      "Flag classic claim anomalies: claiming 100% on uncompleted trades, double-dipping site preliminaries inside variations, and unsigned variation notices.",
      "Draft a structured, neutral Payment Schedule assessment memo while verifying strict state Security of Payment Act response deadlines manually.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "qs-lab3-progress-claim-variations.csv",
      title: "Redacted Progress Claim #07 & Variation Register",
      format: "CSV",
      description:
        "Contract trade lines, claimed % complete vs. QS site-walk % observed, plus 5 claimed variations with approval status and preliminary mark-up notes.",
      redactionNote: "Contract code [HC-2026-07]; builder and superintendent anonymised.",
      preview: `item_code,description,contract_or_var_value,claimed_pct,site_observed_pct,approval_status,claim_notes
TR-04,Concrete Structure L1-L4,1850000,95,82,Contract Trade,"Claiming L4 pour + post-tension stressing; L4 slab still stripped/un-stressed on site walk"
TR-09,Windows & Glazing Supply,620000,60,15,Contract Trade,"45% claimed as off-site materials in overseas factory; NO unfixed goods deed or PPSR provided"
VAR-11,Additional Rock Excavation BH3,48500,100,100,Superintendent Approved,"Signed instruction SI-14 attached"
VAR-12,Revised Lobby Tile Layout,26400,100,50,Unapproved,"No signed variation instruction; includes 18% extra site preliminaries already paid in monthly prelims"
VAR-13,Wet Weather Crane Standing,19200,100,100,Unapproved,"Contract Cl 34.9 grants time only for inclement weather—no delay costs"`,
    },
    sections: [
      {
        heading: "Protecting cashflow AND meeting Security of Payment deadlines",
        paragraphs: [
          "Every Australian state has strict Security of Payment (SOP) legislation (e.g., 10 business days in NSW/VIC/QLD unless shorter under contract). Missing the Payment Schedule deadline by even one day can legally lock in the entire claimed sum.",
          "AI helps your QS team review 40+ trade lines and variation notes rapidly—isolating unverified off-site material claims (no Unfixed Goods Deed / PPSR security), over-claimed % complete, and contractually excluded wet-weather cost claims—so your Payment Schedule memo goes out accurately and on time.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-qs-lab3",
      title: "Progress Claim & Variation Audit Memo Builder",
      disciplineSlug: "quantity-surveying",
      lessonSlug: "p2-qs-lab3",
      weakPrompt: "Write a rejection email denying the builder's progress claim.",
      weakReason:
        "Aggressive tone breaches neutral Superintendent duties, omits itemised statutory reasons required under Security of Payment Acts, and miscalculates payable sums.",
      structuredPrompt: `ROLE: Act as a Project Quantity Surveyor assisting the Superintendent in preparing a neutral, itemised Payment Schedule Assessment Memo for Progress Claim #07 ([HC-2026-07]).

PROJECT CONTEXT: Attached is a redacted CSV comparing claimed trade percentages and variations against QS site-walk observations and contract notes. Do NOT compute final payable dollar totals in prose—leave dollar columns linked to the Excel Payment Certificate workbook.

TASK:
1. Identify every Trade Line where claimed_pct exceeds site_observed_pct or where off-site materials lack security documentation (Unfixed Goods Deed / PPSR / insurance).
2. Audit every Variation row for approval status, duplicate preliminary mark-ups, or contractual exclusions (e.g., time-only inclement weather clauses).
3. Draft calm, factual, itemised reasons for withholding/adjusting each disputed line, suitable for a formal Payment Schedule.

OUTPUT FORMAT:
- Table 1: Disputed & Adjusted Claim Lines (Item Code | Claimed Basis | Observed / Contractual Variance | Neutral Payment Schedule Reason | Required Documentary Evidence from Contractor).
- Section 2: Mandatory Superintendent Verification Box (confirm exact Security of Payment statutory business-day deadline, Excel arithmetic check, and retention/GST reconciliation).
- Guardrail: Keep tone strictly factual and non-adversarial. Qualified QS / Superintendent sign-off required before issue.`,
      whyItWorks: [
        "Catches off-site goods claimed without Unfixed Goods Deed / PPSR security.",
        "Flags duplicate preliminary mark-ups and time-only wet-weather contract clauses cleanly.",
        "Produces factual, itemised reasons that satisfy Security of Payment Payment Schedule requirements.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Allowing unverified off-site materials claims",
        aiFailureMode: "Accepts '60% Windows Supply' without noticing 45% sits in an overseas factory with no ownership title transfer or bank guarantee.",
        humanVerificationStep: "Never certify off-site unfixed materials unless contractually permitted with an executed Unfixed Goods Deed, PPSR registration, photo tagging, and insurance.",
      },
      {
        trapTitle: "AI miscounting Security of Payment business days",
        aiFailureMode: "Counts calendar days instead of state-specific statutory business days (ignoring state public holidays and industry shutdown periods).",
        humanVerificationStep: "Verify the statutory Payment Schedule deadline manually on the state SOP calendar every month.",
      },
    ],
    scenarioQuestions: [
      {
        id: "qs-l3-q1",
        prompt:
          "Why must TR-09 (Windows & Glazing: 45% claimed for goods in an overseas factory with no Unfixed Goods Deed or PPSR) be adjusted in Progress Claim #07?",
        options: [
          {
            id: "a",
            label: "Paying for unsecured off-site goods exposes the developer and lender to total loss if the builder or supplier becomes insolvent.",
          },
          { id: "b", label: "Windows can never be certified before practical completion." },
          { id: "c", label: "Because 60% is always higher than 15%." },
        ],
        correctOptionId: "a",
        explanation:
          "Strict security (title transfer, PPSR, insurance, or bank guarantee) is mandatory before certifying unfixed off-site goods.",
      },
      {
        id: "qs-l3-q2",
        prompt:
          "What are the TWO red flags on VAR-12 (Revised Lobby Tile Layout — $26,400)?",
        options: [
          {
            id: "a",
            label: "No signed Superintendent variation instruction AND it includes an 18% site-preliminaries mark-up already covered in monthly contract preliminaries (plus work is only 50% complete).",
          },
          { id: "b", label: "It is approved and 100% complete." },
          { id: "c", label: "Tiles are exempt from GST." },
        ],
        correctOptionId: "a",
        explanation:
          "Unapproved variations, duplicate preliminary charges, and over-claimed completion percentages must each be itemised clearly in the Payment Schedule.",
      },
      {
        id: "qs-l3-q3",
        prompt:
          "Why is VAR-13 (Wet Weather Crane Standing — $19,200) rejected in the draft Payment Schedule?",
        options: [
          {
            id: "a",
            label: "Contract Clause 34.9 provides an Extension of Time only for inclement weather—delay costs are contractually excluded.",
          },
          { id: "b", label: "Cranes are not affected by rain." },
          { id: "c", label: "AI automatically voids weather claims." },
        ],
        correctOptionId: "a",
        explanation:
          "Always tie variation adjustments directly to the specific contract clause and verify with the Superintendent.",
      },
    ],
  },
];
