import type { Lesson } from "@/data/types";

export const MODULE_0_LESSONS: Lesson[] = [
  {
    slug: "m0-l1-mechanics-context-windows",
    part: "module-0",
    order: 1,
    code: "M0-01",
    title: "Plain-English Mechanics & Context Windows",
    subtitle:
      "Understand why AI predicts text rather than running a calculator, how context windows hold project PDFs, and why hallucinations sound calm and persuasive.",
    durationMinutes: 8,
    level: "Foundational",
    objectives: [
      "Explain in plain English why language models predict plausible next words instead of executing spreadsheet math.",
      "Understand how a context window acts as a temporary desk holding your uploaded drawings, tables, and prompt instructions.",
      "Spot why missing context triggers confident-sounding fabrications (hallucinations).",
    ],
    showHumanSignOffNotice: false,
    sections: [
      {
        heading: "Prediction engine, not certified calculator",
        paragraphs: [
          "A modern AI assistant (large language model) is best understood as an ultra-fast, well-read drafting assistant rather than a deterministic financial or engineering calculator. When you ask it a question, it predicts the most statistically coherent continuation word by word based on patterns in its training data and the documents currently open in your conversation.",
          "That single distinction explains both why AI shines in property development and where it fails. It excels at turning messy site notes into structured tables, comparing clause wording across two planning instruments, and surfacing scope gaps across tender qualifications. It struggles when asked to run circular Residual Land Value calculations, tally 180 line items in a Bill of Quantities without code, or recall a minor council amendment from last month.",
        ],
        callout: {
          title: "Mental model for every built-environment team",
          body: "Treat AI like a sharp graduate sitting beside you with a stack of project PDFs: fast at reading, grouping, and drafting, but every number, statutory timeframe, and contractual clause still requires your qualified review.",
          tone: "info",
        },
      },
      {
        heading: "How the context window holds your project documents",
        paragraphs: [
          "Think of the context window as the size of the drafting table in front of your assistant. Everything inside the current conversation—your instructions, pasted text, uploaded redacted PDFs, CSV tables, and prior replies—sits on that table at once.",
          "When a conversation grows very long or mixes unrelated sites, important constraints from page 2 can receive less attention than the most recent message. Starting a fresh chat for each distinct property task keeps the table clean and prevents details from Site A leaking into Site B.",
        ],
        table: {
          headers: ["What sits in the context window", "Practical effect on property work"],
          rows: [
            ["System / Project instructions", "Sets your discipline role, tone, Australian English, and mandatory citation rules."],
            ["Uploaded redacted PDFs / CSVs", "Gives the model verifiable facts so it does not guess from memory."],
            ["Current task prompt", "Tells the assistant exactly what to extract, compare, or structure."],
            ["Long multi-topic chat history", "Dilutes focus—start a fresh thread when switching projects or milestones."],
          ],
        },
      },
      {
        heading: "Why hallucinations sound confident",
        paragraphs: [
          "Language models are trained to produce fluent, helpful prose. If a clause is missing from an uploaded planning control or a subcontractor omitted rock excavation from a quote, an unguided model often fills the blank with typical industry phrasing instead of admitting the fact is missing.",
          "You cut hallucination risk sharply by giving the assistant an explicit escape hatch: instruct it to write 'Not stated in supplied document' whenever a figure, date, or clause cannot be cited to an exact page or row.",
        ],
      },
    ],
    scenarioQuestions: [
      {
        id: "m0-l1-q1",
        prompt:
          "Why does an AI assistant sometimes produce an authoritative-sounding $/sqm build rate even when no cost plan was uploaded?",
        options: [
          {
            id: "a",
            label: "It pulls live confidential tender prices from local builders automatically.",
          },
          {
            id: "b",
            label: "It predicts fluent text from general training patterns to be helpful unless instructed to cite supplied sources or state 'Not stated'.",
          },
          {
            id: "c",
            label: "It runs a hidden Quantity Surveying benchmark spreadsheet on every prompt.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Without supplied source data and a 'Not stated' rule, language models fill gaps with fluent guesses drawn from broad training patterns—not live local tender rates.",
      },
      {
        id: "m0-l1-q2",
        prompt:
          "You have been using one long AI chat all week for three different development sites. What is the safest habit before starting a new council RFI tracker for Site D?",
        options: [
          {
            id: "a",
            label: "Stay in the same thread so the AI remembers your writing style.",
          },
          {
            id: "b",
            label: "Open a clean new chat (or a dedicated Site D Project) so details from Sites A–C cannot bleed into Site D's context window.",
          },
          {
            id: "c",
            label: "Ask the AI to forget the previous messages without uploading Site D's documents.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Isolating each project in its own clean thread or Project prevents cross-project contamination and keeps context attention crisp.",
      },
    ],
  },
  {
    slug: "m0-l2-everyday-modes",
    part: "module-0",
    order: 2,
    code: "M0-02",
    title: "Everyday Modes: Chat, Search, Reasoning & Uploads",
    subtitle:
      "Know when to use standard chat, live web research with citations, extended reasoning mode, or direct PDF and site-photo uploads.",
    durationMinutes: 7,
    level: "Foundational",
    objectives: [
      "Pick the right AI interaction mode for four recurring property tasks.",
      "Avoid asking offline chat memory about current legislation, council fees, or NCC amendments.",
      "Use document and photo uploads cleanly with clear extraction prompts.",
    ],
    showHumanSignOffNotice: false,
    sections: [
      {
        heading: "Matching the mode to the job",
        paragraphs: [
          "Most workplace AI tools offer four everyday modes. Many frustrations happen simply because a practitioner uses standard chat memory for a job that requires live search or a direct file upload.",
        ],
        table: {
          headers: ["AI Mode", "Best Property Use Cases", "Watch-Out"],
          rows: [
            [
              "Standard Chat",
              "Drafting client emails, structuring meeting agendas, rewriting technical notes into plain English.",
              "Never rely on chat memory for current statutory dates, stamp duty brackets, or recent NCC updates.",
            ],
            [
              "Web Research (with citations)",
              "Locating official state planning portals, council exhibition pages, or published GBCA / RICS guidance.",
              "Always click through and verify the primary official link—never copy a cited rule blindly.",
            ],
            [
              "Extended Reasoning Mode",
              "Multi-step comparison of 3 tender scopes, tracing specification clashes across disciplines, checking logic sequences.",
              "Still verify arithmetic independently in Excel or your deterministic model.",
            ],
            [
              "File & Photo Upload (PDF, CSV, Site Photos)",
              "Extracting tables from redacted reports, turning site-walk photos + notes into structured defect punch-lists.",
              "Redact confidential client/tender identifiers before upload; check low-resolution scanned drawings carefully.",
            ],
          ],
        },
      },
      {
        heading: "Working safely with site photos and scanned drawings",
        paragraphs: [
          "Vision-capable assistants can read clearly photographed defects, handwritten whiteboard notes, and clean text-based PDFs. However, they frequently misread tiny dimension strings on dense architectural PDFs or miscount grid lines on scaled plans.",
          "Use photo uploads to draft structured observations (location, trade, visible symptom, suggested inspection follow-up)—never to certify structural dimensions, slab thicknesses, or fire-separation compliance.",
        ],
      },
    ],
    scenarioQuestions: [
      {
        id: "m0-l2-q1",
        prompt:
          "You need to check whether a Victorian council recently changed its public open space contribution rate. Which mode and verification step should you use?",
        options: [
          {
            id: "a",
            label: "Use standard chat without web access because state planning schemes rarely change.",
          },
          {
            id: "b",
            label: "Use web research with citations to locate the official council planning scheme schedule, then open and verify the clause directly on the official portal.",
          },
          {
            id: "c",
            label: "Upload an old 2019 feasibility spreadsheet and ask AI to guess today's rate.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Statutory rates change. Cited web research finds the official source fast, and clicking through confirms you are reading the current published clause.",
      },
      {
        id: "m0-l2-q2",
        prompt:
          "Which task is a poor fit for uploading a blurry screenshot of a 1:100 architectural floor plan?",
        options: [
          {
            id: "a",
            label: "Brainstorming a plain-English checklist of accessibility items to verify manually in CAD/BIM.",
          },
          {
            id: "b",
            label: "Measuring exact millimetre door clear-opening widths for NCC 2025 certification.",
          },
          {
            id: "c",
            label: "Drafting a template table for a consultant handover log.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "AI vision cannot replace scaled CAD/BIM measurement. Export a clean door schedule CSV from your BIM model or measure directly in CAD.",
      },
    ],
  },
  {
    slug: "m0-l3-four-part-starter-prompt",
    part: "module-0",
    order: 3,
    code: "M0-03",
    title: "The Four-Part Starter Prompt & Follow-Up Steering",
    subtitle:
      "Replace vague one-liners with the repeatable Role + Project Context + Task + Output Format framework, then refine outputs cleanly in follow-up replies.",
    durationMinutes: 8,
    level: "Foundational",
    objectives: [
      "Write a crisp Four-Part Starter Prompt for any property task in under 60 seconds.",
      "Add source-citation and 'Not stated' guardrails so drafts remain auditable.",
      "Steer an initial AI draft in two short follow-up turns instead of starting over.",
    ],
    showHumanSignOffNotice: false,
    sections: [
      {
        heading: "The four building blocks that eliminate generic fluff",
        paragraphs: [
          "Vague prompts produce vague, bloated answers. Every effective property prompt includes four plain-English parts—plus a brief verification rule:",
        ],
        bullets: [
          "1. Role: Who is assisting? (e.g., 'Act as a senior Australian town planning assistant preparing an internal review table.')",
          "2. Project Context: What is the project type, jurisdiction, stage, and supplied source? (e.g., 'Redacted 6-storey mixed-use proposal in NSW at pre-DA stage, using only the attached LEP extract.')",
          "3. Task: What exact action should it perform? (e.g., 'Extract maximum height, FSR, active frontage, and setback controls and flag any ambiguities.')",
          "4. Output Format: How should the result be structured? (e.g., 'Return a Markdown table with columns: Control, Clause Ref, Value, Conditions, Source Page. Write Not stated if absent.')",
        ],
      },
      {
        heading: "Steering drafts in follow-up replies",
        paragraphs: [
          "You rarely need a perfect output on turn one. Treat turn one as a fast structured rough-in, then steer with short corrective replies such as: 'Trim the commentary column to 12 words max', 'Separate mandatory controls from merit guidelines', or 'List every assumption you made so I can verify each one'.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-m0-starter",
      title: "Four-Part Starter Prompt Pattern",
      disciplineSlug: "shared",
      lessonSlug: "m0-l3-four-part-starter-prompt",
      weakPrompt: "Summarise this property report for my boss.",
      weakReason:
        "No discipline role, no audience decision, no table structure, and no rule preventing AI from glossing over exclusions or inventing missing metrics.",
      structuredPrompt: `ROLE: Act as a property development analyst preparing an internal briefing note for a Development Director.

PROJECT CONTEXT: Attached is a redacted pre-acquisition consultant summary for a mid-rise residential site in Australia. Rely strictly on the supplied text.

TASK:
1. Extract the top 6 commercial, planning, and technical risks mentioned in the document.
2. Identify any missing consultant inputs needed before conditional contract exchange.

OUTPUT FORMAT:
- Return a Markdown table with columns: Risk Area | Summary (max 20 words) | Commercial Impact | Exact Source Section/Page | Owner Discipline.
- Follow with a bullet list of "Missing Information / Questions for Consultants".
- Guardrail: Do not estimate costs or invent clauses. If a detail is absent, write "Not stated in supplied document". Use Australian English.`,
      whyItWorks: [
        "Defines an explicit audience (Development Director) and concise length limit.",
        "Restricts facts strictly to the supplied text with mandatory section/page references.",
        "Assigns an owner discipline to every extracted risk for immediate handover.",
      ],
    },
    scenarioQuestions: [
      {
        id: "m0-l3-q1",
        prompt:
          "Which element is missing from the prompt: 'Act as a Quantity Surveyor. Review this attached redacted quote and flag exclusions.'?",
        options: [
          { id: "a", label: "A Role definition." },
          {
            id: "b",
            label: "Project Context and a defined Output Format (such as table columns and a 'Not stated' guardrail).",
          },
          { id: "c", label: "Polite greetings such as 'please' and 'thank you'." },
        ],
        correctOptionId: "b",
        explanation:
          "Adding project stage/scope context and an exact table format with citation rules turns a rambling paragraph into an auditable QS workpaper.",
      },
      {
        id: "m0-l3-q2",
        prompt:
          "The AI's first draft table is accurate but far too wordy for a PCG pack. What is the fastest fix?",
        options: [
          {
            id: "a",
            label: "Send a short steering reply: 'Keep all facts and citations identical, shorten each cell to 15 words max, and bold any critical-path item.'",
          },
          { id: "b", label: "Close the tool and retype the entire table manually from scratch." },
          { id: "c", label: "Ask it to add marketing adjectives so the table looks fuller." },
        ],
        correctOptionId: "a",
        explanation:
          "Iterative follow-up steering lets you tighten length, reorder columns, or split mandatory vs. optional items in seconds without losing citations.",
      },
    ],
  },
  {
    slug: "m0-l4-day-one-safety-readiness",
    part: "module-0",
    order: 4,
    code: "M0-04",
    title: "Day-One Safety Rules & Foundations Check",
    subtitle:
      "Lock in the three non-negotiable day-one habits—protect data, check math outside chat, and verify every source—before advancing to Part 1.",
    durationMinutes: 7,
    level: "Foundational",
    objectives: [
      "Apply the three day-one safety rules before every workplace AI session.",
      "Recognise which sensitive property items require redaction before upload.",
      "Complete the Foundations readiness check to move confidently into Part 1.",
    ],
    showHumanSignOffNotice: false,
    sections: [
      {
        heading: "Three non-negotiable day-one habits",
        paragraphs: [
          "You do not need to be a computer scientist to use AI safely on live property projects. Every safe practitioner builds three simple habits from day one:",
        ],
        bullets: [
          "Habit 1 — Protect Confidential Data First: Never paste personal tenant/purchaser details, off-market vendor terms, unlodged designs, or identifiable subcontractor tender prices into an unapproved consumer chat.",
          "Habit 2 — Keep Numbers in Deterministic Tools: Use spreadsheets, certified feasibility software, and CAD/BIM exports for every financial total, GST calculation, RL/level check, and structural load.",
          "Habit 3 — Verify Sources Before Sign-Off: Click every web citation, spot-check extracted PDF tables against the original pages, and apply qualified human judgement before anything goes to a council, client, bank, or site crew.",
        ],
        callout: {
          title: "Ready for the Shared Industry Core",
          body: "Once you pass the 3-question check below and mark this lesson complete, you will unlock your Foundations milestone and move directly into Part 1: Shared Industry Core & Governance Hub.",
          tone: "guardrail",
        },
      },
    ],
    scenarioQuestions: [
      {
        id: "m0-l4-q1",
        prompt:
          "A colleague offers to paste a confidential list of retail tenants' personal phone numbers and arrears balances into a free personal AI account to draft reminder letters. What should you advise?",
        options: [
          {
            id: "a",
            label: "Stop—never paste personal tenant data into an unapproved free account. Draft a generic anonymised template using placeholders like [Tenant Name] and [Arrears Amount] instead.",
          },
          { id: "b", label: "Proceed as long as you delete the chat history afterwards." },
          { id: "c", label: "Proceed if you only paste the first ten tenants." },
        ],
        correctOptionId: "a",
        explanation:
          "Using placeholders keeps personal and financial tenant data completely off external systems while still capturing the drafting time-saving.",
      },
      {
        id: "m0-l4-q2",
        prompt:
          "Which workflow correctly splits work between AI and a deterministic spreadsheet?",
        options: [
          {
            id: "a",
            label: "Use AI to extract stated trade exclusions and payment terms from three redacted quotes into a CSV table, then run all price totals and contingency formulas inside Excel.",
          },
          {
            id: "b",
            label: "Ask AI to total 95 quote line items, calculate 10% GST, and copy the single final figure straight into a bank drawdown notice.",
          },
          {
            id: "c",
            label: "Ask AI to overwrite your Excel formulas with hardcoded numbers so the file is smaller.",
          },
        ],
        correctOptionId: "a",
        explanation:
          "AI shines at structuring messy qualitative scope text; Excel handles every total, percentage, and tax calculation deterministically.",
      },
      {
        id: "m0-l4-q3",
        prompt:
          "When is an AI-generated summary of a council development consent ready to issue to the design team?",
        options: [
          { id: "a", label: "Immediately after the AI generates bullet points." },
          {
            id: "b",
            label: "Only after a qualified practitioner checks every statutory condition, timing trigger, and deferred commencement clause against the signed consent PDF.",
          },
          { id: "c", label: "After asking the AI 'Are you sure you didn't miss anything?'" },
        ],
        correctOptionId: "b",
        explanation:
          "Asking an AI if it missed anything is not verification. Statutory conditions and pre-CC timing triggers must always be verified directly against the executed consent.",
      },
    ],
  },
];

export const PART_1_LESSONS: Lesson[] = [
  {
    slug: "p1-l1-property-failure-modes",
    part: "part-1",
    order: 1,
    code: "P1-01",
    title: "Property-Specific AI Failure Modes",
    subtitle:
      "Understand why general AI invents local $/sqm build rates, conflates state planning instruments, and breaks circular Residual Land Value and GST margin-scheme math.",
    durationMinutes: 15,
    level: "Core",
    objectives: [
      "Identify the four recurring failure patterns specific to Australian property development.",
      "Explain why circular Residual Land Value (RLV) and GST margin-scheme calculations must stay inside deterministic models.",
      "Spot subtle state-to-state statutory confusion (e.g., NSW LEP/DCP vs. VIC ResCode vs. QLD Planning Act).",
    ],
    showHumanSignOffNotice: true,
    sections: [
      {
        heading: "Why property development exposes AI blind spots fast",
        paragraphs: [
          "Property development combines local statutory rules, volatile regional construction pricing, and multi-period cashflow accounting. Because general AI models absorb international articles alongside outdated Australian blogs, they regularly produce smooth, professional prose containing dangerous local errors.",
        ],
        table: {
          headers: ["Failure Mode", "What AI Commonly Outputs", "Commercial / Legal Consequence"],
          rows: [
            [
              "Invented $/sqm build rates",
              "Blends 2021 Sydney apartment benchmarks with regional townhouse queries without noting preliminaries, basements, or escalation.",
              "Can understate construction cost by $400–$900/sqm, wiping out development margin before site settlement.",
            ],
            [
              "Cross-state planning mix-ups",
              "Applies NSW SEPP Housing or FSR wording to a Victorian Neighbourhood Residential Zone (NRZ) site.",
              "Wasted redesign fees, invalid DA lodgement, or wrong statutory assessment timeframes.",
            ],
            [
              "Circular RLV & interest blind spots",
              "Treats stamp duty, acquisition legal fees, and capitalised land interest as static percentages rather than circular functions of land value.",
              "Distorts maximum bid price and misstates peak debt and Equity IRR.",
            ],
            [
              "GST margin-scheme confusion",
              "Applies 1/11th GST to gross revenue while simultaneously claiming full input credits on non-margin land acquisition.",
              "Creates six-figure tax modelling misstatements that fail bank credit and tax advisor review.",
            ],
          ],
        },
      },
      {
        heading: "Rule of thumb: separate language work from calculation work",
        paragraphs: [
          "Across all seven built-environment disciplines, divide every task into two lanes: Lane A (reading, extracting, clustering, comparing clauses, drafting structured memos) where AI accelerates you safely with citations; and Lane B (deterministic math, statutory determination, structural design, valuation certification) where dedicated software and qualified professionals retain 100% authority.",
        ],
        callout: {
          title: "Qualified human sign-off boundary",
          body: "Statutory planning timeframes, structural engineering math, $/sqm construction pricing, and formal API valuations always require qualified human sign-off—never accept AI-generated figures as market truth.",
          tone: "guardrail",
        },
      },
    ],
    redFlagAudit: [
      {
        trapTitle: "Unanchored $/sqm cost estimates",
        aiFailureMode: "Cites a neat '$3,400/sqm' rate without stating GFA vs. FECA basis, basement carparking, escalation date, or trade exclusions.",
        humanVerificationStep: "Cross-check against a current AIQS-aligned elemental cost plan or live subcontractor market feedback for that exact typology and state.",
      },
      {
        trapTitle: "Silent circularity omission in RLV",
        aiFailureMode: "Computes Residual Land Value by subtracting total costs from net revenue without iterating stamp duty and capitalised land holding interest.",
        humanVerificationStep: "Run the acquisition price back through your deterministic feasibility engine (e.g., EstateMaster, Argus, or verified Excel/Feaso model) to confirm target margin holds.",
      },
    ],
    scenarioQuestions: [
      {
        id: "p1-l1-q1",
        prompt:
          "An AI assistant calculates a quick acquisition bid for a Brisbane townhouse site and deducts a flat $150,000 for stamp duty and land holding interest while testing a $6.5M vs. $7.5M land price. What is the technical flaw?",
        options: [
          {
            id: "a",
            label: "Stamp duty and capitalised land interest vary directly with the land price—fixing them breaks the circular Residual Land Value relationship.",
          },
          { id: "b", label: "Queensland does not levy transfer duty on development land." },
          { id: "c", label: "AI should have increased the GST rate to 15% instead." },
        ],
        correctOptionId: "a",
        explanation:
          "Transfer duty and capitalised interest on acquisition debt scale with purchase price. RLV must be solved deterministically with full circular dependencies.",
      },
      {
        id: "p1-l1-q2",
        prompt:
          "You ask an AI assistant about setback rules for a Melbourne infill site and it quotes 'Floor Space Ratio (FSR) under the LEP'. What failure mode just occurred?",
        options: [
          { id: "a", label: "Acceptable interstate standardisation." },
          {
            id: "b",
            label: "Cross-jurisdiction statutory confusion—FSR and LEP are NSW planning terms, not Victorian Planning Provisions (ResCode / Clause 55) controls.",
          },
          { id: "c", label: "An NCC Volume One fire-rating rule." },
        ],
        correctOptionId: "b",
        explanation:
          "Australian planning controls differ sharply by state. Always upload or link the exact local planning scheme for the site's jurisdiction.",
      },
      {
        id: "p1-l1-q3",
        prompt:
          "Which task safely belongs in Lane A (AI-assisted with source citations) rather than Lane B (deterministic/statutory sign-off)?",
        options: [
          { id: "a", label: "Certifying a post-tensioned transfer slab depth." },
          {
            id: "b",
            label: "Extracting every mention of GST treatment, sunset dates, and settlement conditions from a redacted Heads of Agreement into an assumptions checklist with clause numbers.",
          },
          { id: "c", label: "Issuing a formal API mortgage security valuation figure." },
        ],
        correctOptionId: "b",
        explanation:
          "Extracting clause-cited terms into a checklist accelerates review while leaving tax advice, structural certification, and formal valuation to qualified specialists.",
      },
    ],
  },
  {
    slug: "p1-l2-confidentiality-ip-redaction",
    part: "part-1",
    order: 2,
    code: "P1-02",
    title: "Confidentiality, IP & Redaction Hygiene",
    subtitle:
      "Protect off-market vendor terms, unlodged architectural schemes, subcontractor tender pricing, and tenant personal data under the March 2026 RICS AI standard.",
    durationMinutes: 15,
    level: "Core",
    objectives: [
      "Apply a 3-tier traffic-light data classification before uploading any property file to an AI tool.",
      "Perform clean, fast redaction of commercial and personal identifiers without destroying analytical usefulness.",
      "Recognise intellectual property and confidentiality boundaries across consultants, vendors, and clients.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "part1-redaction-hygiene-checklist.md",
      title: "Property Redaction & Data Hygiene Checklist",
      format: "Markdown",
      description:
        "A one-page pre-upload redaction checklist covering vendor terms, unlodged designs, tender pricing, and tenant/purchaser PII.",
      redactionNote: "Safe template file—contains zero real client, vendor, or project data.",
      preview: `# Property AI Pre-Upload Redaction Checklist (RICS-Aligned)

## Tier 1 — Public / Low Sensitivity (OK in approved AI workspaces)
- Published LEP / Planning Scheme clauses and council DCP PDFs
- Published NCC 2025 / Green Star Buildings v1.1 guidance
- Anonymised training datasets and redacted sample tables

## Tier 2 — Commercial-in-Confidence (Approved Zero-Training Enterprise Workspace + Redaction)
- Replace street address & Lot/DP with [SITE-ALPHA]
- Replace vendor / developer entity names with [VENDOR-A] / [CLIENT-CO]
- Replace subcontractor company names with [BIDDER-A], [BIDDER-B], [BIDDER-C]
- Strip off-market reserve prices, personal guarantor names, and direct email/phone headers

## Tier 3 — Strictly Prohibited Without Written Legal & Client Approval
- Unredacted tenant/buyer PII (passports, tax file numbers, bank details, medical/access records)
- Legally privileged dispute correspondence and without-prejudice settlement offers
- Unlodged proprietary architectural IP subject to strict NDA restrictions`,
    },
    sections: [
      {
        heading: "Why redaction hygiene is an everyday built-environment duty",
        paragraphs: [
          "Property transactions routinely run under tight Non-Disclosure Agreements, competitive tender probity rules, and privacy obligations under the Australian Privacy Act. Under the mandatory March 2026 RICS Responsible Use of AI standard, practitioners remain personally accountable for client confidentiality, data governance, and third-party intellectual property whenever AI enters a workflow.",
          "The good news: 95% of analytical AI tasks—comparing scope gaps across three tenders, clustering 60 public exhibition submissions, or auditing a feasibility template—do NOT need real company names, street addresses, or personal identities to work brilliantly.",
        ],
        table: {
          headers: ["Sensitive Item", "Safe Redaction Replacement", "Why It Matters"],
          rows: [
            ["Site address / Lot & DP", "[SITE-A, Inner Middle-Ring VIC]", "Prevents leaking off-market acquisition targets."],
            ["Vendor / JV partner names", "[VENDOR-ENTITY] / [JV-PARTNER]", "Preserves NDA compliance and negotiation leverage."],
            ["Subcontractor bidder names", "[BIDDER-A], [BIDDER-B], [BIDDER-C]", "Protects tender probity and commercial pricing confidentiality."],
            ["Tenant / buyer personal details", "[TENANT-04], [LOT-12-BUYER]", "Prevents Privacy Act breaches and identity exposure."],
            ["Unlodged design drawings", "Export anonymised room/door CSV schedules", "Protects architect copyright and unannounced massing IP."],
          ],
        },
      },
      {
        heading: "Enterprise workspace vs. consumer chat",
        paragraphs: [
          "Always verify your organisation's approved AI tier before uploading even redacted commercial files. Approved business/enterprise workspaces guarantee zero model training on your prompts and files; free consumer accounts frequently retain prompts for training unless configured otherwise.",
        ],
        callout: {
          title: "Never paste unredacted sensitive data into any web form",
          body: "This rule applies inside this Academy's Written Reliability Decision log too: always use anonymised references such as 'Mid-Rise Site Alpha — Tender Stage' instead of real client names, off-market bid terms, or live subcontractor rates.",
          tone: "warning",
        },
      },
    ],
    scenarioQuestions: [
      {
        id: "p1-l2-q1",
        prompt:
          "You want AI to compare scope exclusions across three electrical subcontractors on a live $18M build. What is the safest way to prepare the files?",
        options: [
          {
            id: "a",
            label: "Replace bidder company names, ABN/contact blocks, and the client's project name with [BIDDER-A/B/C] and [PROJECT-X], then upload inside your firm's approved zero-training enterprise workspace.",
          },
          { id: "b", label: "Upload the original signed PDFs to a free personal account because tender quotes are public." },
          { id: "c", label: "Share Bidder A's rates with Bidder B directly instead of using AI." },
        ],
        correctOptionId: "a",
        explanation:
          "Anonymising bidder identities and project metadata protects tender probity while letting AI isolate every missing scope item accurately.",
      },
      {
        id: "p1-l2-q2",
        prompt:
          "Why does exporting a redacted BIM room/door schedule CSV often beat uploading full unlodged architectural PDFs?",
        options: [
          {
            id: "a",
            label: "CSVs strip client titleblocks and proprietary plan geometry while giving AI clean, exact numeric columns to inspect without OCR errors.",
          },
          { id: "b", label: "AI tools cannot open PDF files." },
          { id: "c", label: "CSV files automatically certify NCC compliance." },
        ],
        correctOptionId: "a",
        explanation:
          "Clean CSV exports simultaneously improve confidentiality, protect design IP, and eliminate visual OCR reading errors.",
      },
      {
        id: "p1-l2-q3",
        prompt:
          "Under the March 2026 RICS Responsible Use of AI standard, who remains responsible if an AI tool leaks confidential client information?",
        options: [
          { id: "a", label: "Only the software vendor." },
          { id: "b", label: "The regulated practitioner and firm using the tool." },
          { id: "c", label: "Nobody, provided the prompt included a disclaimer." },
        ],
        correctOptionId: "b",
        explanation:
          "Professional accountability cannot be outsourced to an AI vendor. Practitioners and firms own confidentiality and governance controls.",
      },
    ],
  },
  {
    slug: "p1-l3-reusable-ai-projects-artifacts",
    part: "part-1",
    order: 3,
    code: "P1-03",
    title: "Reusable AI Projects & Structured Artifacts",
    subtitle:
      "Stop retyping prompts from scratch—build persistent Claude-101-style AI Projects pinned with firm templates, discipline checklists, and strict citation rules.",
    durationMinutes: 15,
    level: "Core",
    objectives: [
      "Design a persistent discipline Project with standing instructions and reusable reference checklists.",
      "Write citation rules that force every extracted statement back to a source page, clause, or row ID.",
      "Output clean Markdown tables and CSV artifacts ready to paste into Excel, Word, or project trackers.",
    ],
    showHumanSignOffNotice: true,
    sections: [
      {
        heading: "From ad-hoc chats to repeatable Project workspaces",
        paragraphs: [
          "Beginners start every session with a blank chat window and retype context repeatedly. Experienced property practitioners build dedicated **Projects**—persistent workspaces pre-loaded with three permanent assets:",
        ],
        bullets: [
          "Standing Project Instructions: Your firm's Australian English style, discipline role, mandatory 'cite exact page/clause or write Not Stated' rule, and a closing human sign-off footer.",
          "Reference Templates & Checklists: Redacted firm memo headers, standard scope-gap checklists (e.g., headworks, rock, party walls, provisional sums), or council RFI tracking columns.",
          "Output Artifact Standard: Consistent Markdown tables or clean CSV blocks that drop directly into Excel, Word, or Procore/Aconex without manual reformatting.",
        ],
      },
      {
        heading: "The non-negotiable 'Cite or Abstain' instruction",
        paragraphs: [
          "The single highest-leverage line you can pin inside every property AI Project is: 'Every factual figure, date, measurement, or contractual obligation must include an inline citation [Doc Name, p. X / Clause Y / Row Z]. If the supplied documents do not state the value, write NOT STATED—never estimate or extrapolate from general knowledge.'",
          "When you review the resulting artifact, your eye immediately jumps to verified citations and cleanly flagged gaps instead of hunting through dense paragraphs for hidden guesses.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-p1-project-instructions",
      title: "Reusable Property AI Project Standing Instructions",
      disciplineSlug: "shared",
      lessonSlug: "p1-l3-reusable-ai-projects-artifacts",
      weakPrompt: "You are a helpful real estate assistant. Answer my questions concisely.",
      weakReason:
        "Fails to enforce Australian terminology, source-only citations, uncertainty flagging, or deterministic math boundaries.",
      structuredPrompt: `STANDING PROJECT INSTRUCTIONS — AUSTRALIAN PROPERTY PRACTICE WORKSPACE

1. ROLE & LANGUAGE: Assist as a meticulous built-environment project analyst using Australian English (e.g., programme, metre, strata, GST, NCC, DA).
2. SOURCE DISCIPLINE: Rely strictly on documents uploaded in this chat or pinned in this Project. Never invent $/sqm rates, council deadlines, planning clauses, or tender inclusions from memory.
3. MANDATORY CITATIONS: Attach [Source File, p. X / Clause Y / Row Z] to every extracted metric, condition, or exclusion. If absent, write "NOT STATED IN SUPPLIED SOURCE".
4. CALCULATION BOUNDARY: Do not perform multi-step financial modelling, RLV, GST margin-scheme, or structural load calculations in prose. Output structured tables or CSVs ready for Excel verification.
5. OUTPUT STYLE: Lead with a concise executive summary (max 5 bullets), followed by a clean Markdown table, followed by an "Items Requiring Qualified Human Verification" list.
6. SIGN-OFF FOOTER: End every substantive output with: "Draft working analysis only — requires qualified professional review and sign-off prior to external issue."`,
      whyItWorks: [
        "Enforces uniform citation discipline across every single thread created inside the Project.",
        "Prevents prose-math drift by requiring Excel-ready structured tables instead of mental arithmetic.",
        "Embeds a visible verification checklist and sign-off footer into every draft automatically.",
      ],
    },
    scenarioQuestions: [
      {
        id: "p1-l3-q1",
        prompt:
          "What belongs permanently inside a firm's reusable AI Project knowledge base vs. inside an individual temporary chat?",
        options: [
          {
            id: "a",
            label: "Pin anonymised firm templates, checklists, and citation rules permanently in the Project; upload redacted single-site documents only inside that site's dedicated chat.",
          },
          {
            id: "b",
            label: "Pin every client's confidential contract permanently in one shared Project so every future chat mixes them together.",
          },
          { id: "c", label: "Leave Project instructions blank so the AI stays creative." },
        ],
        correctOptionId: "a",
        explanation:
          "Keep reusable templates and standards at the Project level, and isolate site-specific redacted documents to dedicated threads so projects never bleed together.",
      },
      {
        id: "p1-l3-q2",
        prompt:
          "Why is requiring an explicit 'NOT STATED IN SUPPLIED SOURCE' marker so valuable during peer review?",
        options: [
          { id: "a", label: "It makes reports longer." },
          {
            id: "b",
            label: "It turns silent AI guesses into explicit RFI questions for consultants or tenderers.",
          },
          { id: "c", label: "It waives professional indemnity obligations." },
        ],
        correctOptionId: "b",
        explanation:
          "Explicit gaps immediately become your RFI list—saving hours and preventing hidden assumptions from slipping into board packs.",
      },
      {
        id: "p1-l3-q3",
        prompt:
          "What output format makes transferring AI-extracted data into Excel or a project register fastest and least error-prone?",
        options: [
          { id: "a", label: "Long narrative paragraphs with embedded numbers." },
          { id: "b", label: "Clean Markdown tables or fenced CSV blocks with explicit column headers and citation columns." },
          { id: "c", label: "Image screenshots of chat text." },
        ],
        correctOptionId: "b",
        explanation:
          "Structured tables and CSV blocks import cleanly into spreadsheets and keep every value paired with its source reference.",
      },
    ],
  },
  {
    slug: "p1-l4-written-reliability-decisions",
    part: "part-1",
    order: 4,
    code: "P1-04",
    title: "Written Reliability Decisions & Dip-Sampling",
    subtitle:
      "Operationalise the March 2026 RICS Responsible Use of AI standard with a 2-minute Written Reliability Decision log and risk-weighted dip-sampling.",
    durationMinutes: 15,
    level: "Core",
    objectives: [
      "Know when a concise Written Reliability Decision is required under RICS AI governance.",
      "Run risk-weighted dip-sampling on bulk AI extractions without re-doing 100% of the clerical reading manually.",
      "Document human sign-off boundaries clearly using your Personal Reliability Register.",
    ],
    showHumanSignOffNotice: true,
    sections: [
      {
        heading: "What a Written Reliability Decision looks like in practice",
        paragraphs: [
          "The mandatory March 2026 RICS Responsible Use of AI professional standard expects practitioners to assess and record whether an AI output is reliable enough for the purpose whenever AI materially informs professional advice, valuations, cost reports, or statutory submissions.",
          "This does not mean writing a ten-page essay. A strong **Written Reliability Decision** takes two minutes and records five concrete facts in your project file (and in your Personal Reliability Register in the AI Toolkit):",
        ],
        bullets: [
          "1. Redacted Project / Task Reference (never personal or confidential identifiers)",
          "2. Approved AI Tool & Scope of Use (what AI drafted vs. what remained manual/deterministic)",
          "3. Dip-Sampling & Independent Verification Checks Performed (exact sample rate and high-risk items verified 100%)",
          "4. Known Limitations & Exclusions (e.g., 'Scanned Appendix D drawings checked manually in CAD')",
          "5. Qualified Human Sign-Off Decision (Approved with edits / Rejected / Pending specialist review)",
        ],
      },
      {
        heading: "Risk-weighted dip-sampling: check smart, not blindly",
        paragraphs: [
          "When AI extracts 80 exhibition submissions or 120 trade quote lines, checking 100% of low-risk administrative text defeats the productivity gain—but checking 0% is negligent. Risk-weighted dip-sampling strikes the professional balance:",
        ],
        table: {
          headers: ["Risk Tier in Output", "Verification Depth", "Property Examples"],
          rows: [
            [
              "High-Consequence Items",
              "100% independent verification against source document or deterministic software.",
              "Statutory deadlines, RLV/GST totals, provisional sums, structural clearances, lease rent-review ratchets.",
            ],
            [
              "Medium-Risk Bulk Extractions",
              "15%–25% random dip-sample across beginning, middle, and end of the source file.",
              "Clustering resident exhibition submissions, categorising site defect punch-list rows, FF&E finish codes.",
            ],
            [
              "If Dip-Sample Finds >1 Material Error",
              "Escalate immediately to 100% manual audit or re-run with a cleaner source export (e.g., CSV instead of scanned PDF).",
              "Any missed tender exclusion, misread OCR digit, or wrong clause citation.",
            ],
          ],
        },
        callout: {
          title: "Confidentiality reminder for Reliability Logs",
          body: "Never paste unredacted client names, personal tenant data, off-market acquisition bids, or identifiable subcontractor tender pricing into your Written Reliability Decision log.",
          tone: "warning",
        },
      },
    ],
    scenarioQuestions: [
      {
        id: "p1-l4-q1",
        prompt:
          "You used AI to cluster 90 anonymised public exhibition submissions into 7 themes. During a 20% dip-sample, you discover AI missed two critical agency objections buried on page 44. What is the correct RICS-aligned response?",
        options: [
          { id: "a", label: "Keep the summary anyway because 88 out of 90 is pretty close." },
          {
            id: "b",
            label: "Escalate verification: audit all statutory agency submissions 100%, split the PDF into smaller chunks or structured CSV rows, and note the remediation in your Written Reliability Decision.",
          },
          { id: "c", label: "Delete the Written Reliability Decision so the error is not recorded." },
        ],
        correctOptionId: "b",
        explanation:
          "Statutory agency submissions are high-consequence items requiring 100% verification—and finding errors during dip-sampling triggers immediate escalation and documentation.",
      },
      {
        id: "p1-l4-q2",
        prompt:
          "Which five details make a concise Written Reliability Decision audit-ready?",
        options: [
          {
            id: "a",
            label: "Redacted task reference, approved tool & scope used, dip-sample/verification checks performed, known limitations, and qualified human sign-off decision.",
          },
          { id: "b", label: "Only the AI vendor's marketing brochure and invoice." },
          { id: "c", label: "A full unredacted copy of the client's bank statements and vendor NDA." },
        ],
        correctOptionId: "a",
        explanation:
          "A concise 5-part reliability log demonstrates professional judgement and auditable verification without creating red-tape or exposing confidential client data.",
      },
      {
        id: "p1-l4-q3",
        prompt:
          "When reviewing an AI-assisted feasibility pack, which line items require 100% deterministic verification rather than a 15% dip-sample?",
        options: [
          { id: "a", label: "Spelling in the executive cover letter." },
          {
            id: "b",
            label: "RLV calculation, GST margin-scheme tax treatment, peak debt, and $/sqm construction benchmarks.",
          },
          { id: "c", label: "Formatting of bullet indentation." },
        ],
        correctOptionId: "b",
        explanation:
          "High-consequence financial and statutory figures always require 100% deterministic verification and qualified human sign-off.",
      },
    ],
  },
];
