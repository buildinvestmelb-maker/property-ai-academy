import type { Lesson } from "@/data/types";

export const SPECIALIST_TRACKS_PART_2: Lesson[] = [
  // =========================================================================
  // TRACK 5: ACQUISITIONS, FEASIBILITY & FINANCE (3 Labs · 135 min)
  // =========================================================================
  {
    slug: "p2-acquisitions-lab1",
    part: "part-2",
    disciplineSlug: "acquisitions-feasibility",
    order: 1,
    code: "AQ-L1",
    title: "Lab 1: Cited Assumptions Registers from IMs & Settled Comparables",
    subtitle:
      "Foundational Extraction — Strip vendor hype out of an off-market Information Memorandum (IM) and extract a strictly cited assumptions register anchored to settled comparables.",
    durationMinutes: 45,
    level: "Foundational",
    objectives: [
      "Separate verified facts (settled sale prices, zoning, site area) from unverified agent marketing claims (asking rates, optimistic presale velocity).",
      "Produce an Excel-ready cited assumptions register with exact page/table provenance for every input.",
      "Protect off-market vendor confidentiality and keep formal API valuations strictly under qualified valuer sign-off.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "acquisitions-lab1-im-settled-comps.md",
      title: "Redacted Information Memorandum & Settled Comparables Extract",
      format: "Markdown",
      description:
        "Anonymised IM excerpt for a 2,140 sqm infill residential site showing agent target end-values alongside 5 comparable sales (3 settled, 2 asking-only listings).",
      redactionNote: "Site & vendor anonymised to [SITE-GAMMA] and [VENDOR-G]; agent names removed.",
      preview: `# Information Memorandum Extract — [SITE-GAMMA, Middle-Ring Metro]
- Site Area: 2,140 sqm (Surveyed Title — p. 4) | Existing Use: Single-storey warehouse on periodic holding lease ($145,000 p.a. net, 6-month demolition clause — p. 6).
- Agent Indicative Scheme (NOT DA Approved — p. 9): 48 apartments, 3,840 sqm NSA, agent target average sale rate "$13,800/sqm NSA".
- Comparable Sales Appendix (p. 14):
  * Comp 1 (240m north): Settled Jan 2026 | 2-bed 78 sqm | $965,000 ($12,372/sqm) | Brand-new completed stock
  * Comp 2 (410m east): Settled Feb 2026 | 2-bed 82 sqm | $1,010,000 ($12,317/sqm) | Off-the-plan 2024 launch
  * Comp 3 (180m south): ASKING ONLY (Unsold 110 days) | 2-bed 80 sqm | $1,120,000 ($14,000/sqm) | Penthouse-grade finish
  * Comp 4 (520m west): Settled Dec 2025 | 1-bed 54 sqm | $655,000 ($12,130/sqm) | Standard specification
  * Comp 5 (300m east): ASKING ONLY (Launch brochure) | 3-bed 110 sqm | $1,540,000 ($14,000/sqm) | Unverified incentives`,
    },
    sections: [
      {
        heading: "Separating settled market evidence from agent brochure optimism",
        paragraphs: [
          "Vendor Information Memoranda routinely blend settled historical transactions with inflated unsold asking prices to justify an aggressive headline `$/sqm` revenue rate. Notice in the Site Gamma extract how the agent's '$13,800/sqm' target leans on two unsold asking listings ($14,000/sqm) while all three actual settled sales sit between $12,130 and $12,372/sqm.",
          "AI helps acquisitions teams build an auditable **Cited Assumptions Register** in minutes—explicitly splitting Verified Settled Evidence from Unverified Agent Claims before a single figure touches your feasibility model.",
        ],
        callout: {
          title: "API Valuation Protocols guardrail",
          body: "AI cannot perform or substitute for a formal API valuation, independent market rent assessment, or certified feasibility opinion. All revenue rates, comparable adjustments, and land bids require qualified valuer and acquisition lead sign-off.",
          tone: "guardrail",
        },
      },
    ],
    promptComparison: {
      id: "prompt-aq-lab1",
      title: "IM & Settled Comparables Cited Assumptions Extractor",
      disciplineSlug: "acquisitions-feasibility",
      lessonSlug: "p2-acquisitions-lab1",
      weakPrompt: "What is this site worth and what $/sqm should we use in our feasibility?",
      weakReason:
        "Asks AI to invent a land valuation and pick an arbitrary revenue rate without isolating unsold asking listings or missing cost items.",
      structuredPrompt: `ROLE: Act as a Senior Property Acquisitions Analyst building an Investment Committee (IC) Cited Assumptions Register for [SITE-GAMMA].

PROJECT CONTEXT: Attached is a redacted IM and Comparable Sales extract. Rely strictly on supplied figures—do NOT compute averages, RLV, or formal valuations in prose.

TASK:
1. Build a Verified Facts vs. Agent Claims table (Site Area, Title, Holding Income, Demolition Clause, Planning Status, Indicative Scheme).
2. Split the Comparable Sales Appendix into TWO separate tables: (A) Verified Settled Transactions ONLY and (B) Asking / Unsold Listings (flagged as non-settled evidence).
3. List every material acquisition assumption missing from the IM (e.g., GST margin-scheme eligibility, contamination/asbestos on existing warehouse, authority contributions, presale hurdle).

OUTPUT FORMAT:
- Table 1: Cited IM Assumptions Register (Assumption | Stated Value | Source Page | Evidence Class: Verified Fact vs Agent Marketing Claim | Due Diligence Action).
- Table 2A: Settled Comparables CSV-ready table.
- Table 2B: Asking-Only Listings (excluded from base revenue until verified).
- Section 3: Top 6 Missing Feasibility Inputs to Verify Before Bidding.
- Guardrail: Explicitly note that all revenue adoption and land valuation require qualified acquisitions/API valuer sign-off.`,
      whyItWorks: [
        "Exposes the $1,450/sqm gap between unsold asking listings and actual settled comparables.",
        "Flags the existing warehouse demolition/contamination risk and unapproved DA status immediately.",
        "Generates an exact due-diligence checklist ready for the feasibility workbook.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Blending asking listings with settled sales",
        aiFailureMode: "Averages Comps 1–5 together into '$12,964/sqm' without filtering out Comp 3 (unsold 110 days) and Comp 5 (launch brochure).",
        humanVerificationStep: "Filter comparable sets strictly to verified settled transactions (CoreLogic/RP Data/Valuer General records) and adjust for incentives and floor level.",
      },
      {
        trapTitle: "Treating an agent indicative yield as DA-approved",
        aiFailureMode: "Builds the feasibility base case assuming 48 apartments are assured, ignoring planning height/setback risk.",
        humanVerificationStep: "Commission an independent town planning yield check before locking in land bid assumptions.",
      },
    ],
    scenarioQuestions: [
      {
        id: "aq-l1-q1",
        prompt:
          "Why must Comp 3 and Comp 5 be separated from Comps 1, 2, and 4 before adopting a base revenue $/sqm in your feasibility model?",
        options: [
          {
            id: "a",
            label: "Comps 3 and 5 are unverified asking prices (one unsold for 110 days) rather than settled market transactions, inflating apparent market rates by ~$1,500/sqm.",
          },
          { id: "b", label: "Because 3-bedroom apartments are never comparable." },
          { id: "c", label: "Because settled sales are less reliable than launch brochures." },
        ],
        correctOptionId: "a",
        explanation:
          "Under API Valuation Protocols and disciplined underwriting, settled transactions carry primary evidentiary weight—asking prices only indicate upper resistance.",
      },
      {
        id: "aq-l1-q2",
        prompt:
          "What critical feasibility risk is buried in the 'Existing Use: Single-storey warehouse' line of the Site Gamma IM?",
        options: [
          {
            id: "a",
            label: "Potential legacy industrial soil contamination, asbestos demolition costs, and GST margin-scheme eligibility verification on prior commercial supply.",
          },
          { id: "b", label: "Warehouses automatically qualify for 100% government grants." },
          { id: "c", label: "A 6-month demolition clause prevents any development." },
        ],
        correctOptionId: "a",
        explanation:
          "Industrial infill sites routinely carry environmental remediation, asbestos removal, and specific GST tax structuring requirements.",
      },
      {
        id: "aq-l1-q3",
        prompt:
          "Before uploading a live off-market Information Memorandum to an approved AI workspace, what must be redacted?",
        options: [
          { id: "a", label: "The settled sale dates and square metre sizes." },
          {
            id: "b",
            label: "Real street address, vendor entity name, off-market bid price expectations, and broker contact details.",
          },
          { id: "c", label: "The planning zone name." },
        ],
        correctOptionId: "b",
        explanation:
          "Redacting site and vendor identifiers protects confidentiality agreements while preserving every analytical input.",
      },
    ],
  },
  {
    slug: "p2-acquisitions-lab2",
    part: "part-2",
    disciplineSlug: "acquisitions-feasibility",
    order: 2,
    code: "AQ-L2",
    title: "Lab 2: Auditing RLV Sheets for Double-Counted Costs & Margin Denominators",
    subtitle:
      "Intermediate Cross-Checking — Inspect an exported feasibility summary CSV to uncover double-counted acquisition costs, GST margin-scheme errors, and misleading Development Margin denominators.",
    durationMinutes: 45,
    level: "Intermediate",
    objectives: [
      "Spot structural accounting bugs inside feasibility summaries: double-counted stamp duty/interest, GST basis mismatches, and MDC vs. Gross Realisation margin denominators.",
      "Distinguish Development Margin on Cost (Profit / TDC) from Profit on Gross Realisation (Profit / GRV) cleanly.",
      "Document formula fixes for execution inside your deterministic feasibility engine—never recomputing RLV in chat.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "acquisitions-lab2-rlv-feasibility-audit.csv",
      title: "Redacted Feasibility Summary & Formula Audit Extract",
      format: "CSV",
      description:
        "Line-by-line exported feasibility summary for a 36-townhouse development containing planted accounting, GST, and margin-denominator logic errors.",
      redactionNote: "Project code [FEASO-TH36]; no live deal or entity names.",
      preview: `line_id,category,amount_aud,formula_or_basis_note
L01,Gross Realisation (Incl GST),39600000,"36 townhouses @ $1,100,000 incl GST"
L02,Less GST Payable (Margin Scheme),-3600000,"Calculated as 1/11th of FULL Gross Realisation ($39.6M) while land ($9.2M) was acquired under Margin Scheme"
L03,Land Purchase Price,9200000,"Contract price under Margin Scheme (no input credit)"
L04,Stamp Duty & Acquisition Costs,585000,"Included here AND ALSO bundled inside L09 Contingency & Statutory Fees ($1,420,000)"
L08,Construction Cost (Ex GST),19800000,"QS Concept Plan Rev B"
L10,Interest & Line Fees,1940000,"Fixed plug figure — NOT linked to Land Price when running RLV Goal Seek"
L12,Headline Development Margin %,22.4%,"Formula note: Net Profit divided by Construction Cost ONLY (not Total Development Cost)"`,
    },
    sections: [
      {
        heading: "Using AI as a ruthless feasibility logic reviewer—not a calculator",
        paragraphs: [
          "The most dangerous errors in property feasibility spreadsheets are rarely typos—they are **conceptual formula bugs**: calculating GST on full Gross Realisation instead of the margin over land purchase price, counting stamp duty twice, hardcoding financing interest during an RLV Goal Seek, or inflating 'Development Margin %' by dividing profit by Construction Cost alone instead of Total Development Cost (TDC).",
          "Exporting your feasibility summary with a `formula_or_basis_note` column lets AI audit every accounting convention in 30 seconds, giving your analyst a clear list of cell formulas to fix deterministically inside Excel or EstateMaster.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-aq-lab2",
      title: "Feasibility Accounting & RLV Logic Audit Prompt",
      disciplineSlug: "acquisitions-feasibility",
      lessonSlug: "p2-acquisitions-lab2",
      weakPrompt: "Recalculate the correct net profit and RLV from this feasibility CSV.",
      weakReason:
        "Forces AI into unreliable mental cashflow math instead of isolating exact formula bugs for deterministic correction in Excel.",
      structuredPrompt: `ROLE: Act as a Commercial Development Finance Auditor conducting a pre-IC Feasibility Formula & Accounting Convention Audit for [FEASO-TH36].

PROJECT CONTEXT: Attached is a redacted CSV showing line amounts and the spreadsheet formula/basis notes. Do NOT recalculate final profit, GST dollars, or RLV in prose—audit the accounting logic and formula structure ONLY.

TASK:
Inspect every row and identify every structural error across five checks:
1. GST & Tax Basis: Check whether GST payable aligns with Margin Scheme rules vs. full 1/11th revenue treatment (flag for licensed tax advisor confirmation).
2. Double-Counting: Identify any cost item appearing in two separate lines.
3. RLV Circularity: Flag any land-dependent cost (stamp duty, land holding interest, land tax) that is hardcoded instead of linked dynamically.
4. Margin Denominator Integrity: Verify whether Development Margin % uses Total Development Cost (TDC) vs. an inflated partial denominator.
5. Missing Standard Cost Lines: Flag omissions such as selling commissions, marketing, council infrastructure levies, or escalation.

OUTPUT FORMAT:
- Markdown Table: Line ID | Logic / Formula Bug Identified | Direction of Distortion (Overstates or Understates Profit/RLV) | Exact Deterministic Fix Required in Feasibility Software | Sign-Off Owner (Analyst / QS / Tax Advisor).
- Guardrail: Explicitly state that all corrected totals, tax modelling, and RLV outputs must be calculated in deterministic software and signed off by qualified finance and tax professionals.`,
      whyItWorks: [
        "Catches all four planted logic errors (full 1/11th GST under Margin Scheme, double-counted stamp duty, unlinked interest plug, and Construction-only margin denominator).",
        "Explicitly states the direction of distortion so the Investment Committee understands the commercial impact.",
        "Keeps every final dollar recalculation strictly inside audited feasibility software.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Inflated Development Margin using wrong denominator",
        aiFailureMode: "Quotes '22.4% Development Margin' straight into an IC memo without noticing the sheet divided profit by Construction Cost ($19.8M) instead of Total Development Cost (~$32M+).",
        humanVerificationStep: "Always verify Development Margin on Cost = Net Profit / Total Development Cost (TDC, excluding GST recoverable) inside the feasibility workbook.",
      },
      {
        trapTitle: "AI giving formal ATO GST advice",
        aiFailureMode: "Declares definitively that a land parcel qualifies for the GST Margin Scheme without checking prior vendor tax history.",
        humanVerificationStep: "Confirm GST Margin Scheme eligibility strictly with a qualified property tax advisor and solicitor prior to contract execution.",
      },
    ],
    scenarioQuestions: [
      {
        id: "aq-l2-q1",
        prompt:
          "Line L12 reports a 22.4% Development Margin calculated as 'Net Profit divided by Construction Cost ONLY'. Why is this a severe IC reporting red flag?",
        options: [
          {
            id: "a",
            label: "Standard Australian Development Margin on Cost (MDC) divides Net Profit by Total Development Cost (land, statutory, construction, consultants, selling, finance)—using construction cost alone dramatically overstates the true return.",
          },
          { id: "b", label: "Because 22.4% is always too low for any bank." },
          { id: "c", label: "Because construction cost should never be included in TDC." },
        ],
        correctOptionId: "a",
        explanation:
          "Omitting land, statutory fees, consultants, and finance from the denominator artificially inflates margin by 5–10+ percentage points.",
      },
      {
        id: "aq-l2-q2",
        prompt:
          "Why does Line L10 ('Interest & Line Fees — Fixed plug figure NOT linked to Land Price') break an RLV Goal Seek?",
        options: [
          {
            id: "a",
            label: "Because higher or lower land bids directly change peak debt and capitalised holding interest; a fixed plug freezes finance costs and produces an inaccurate maximum land bid.",
          },
          { id: "b", label: "Because banks do not charge interest on land." },
          { id: "c", label: "Because interest is paid out of GST." },
        ],
        correctOptionId: "a",
        explanation:
          "True RLV requires dynamic links between land price, stamp duty, debt drawdowns, and capitalised interest.",
      },
      {
        id: "aq-l2-q3",
        prompt:
          "Line L02 calculates GST Payable as 1/11th of full Gross Realisation ($39.6M) even though the sheet assumes the GST Margin Scheme on a $9.2M land acquisition. What should the auditor flag?",
        options: [
          {
            id: "a",
            label: "A tax-modelling inconsistency—under the Margin Scheme (subject to formal tax advisor confirmation), GST is generally 1/11th of the margin (Sale Price minus qualifying Land Purchase Price), not 1/11th of gross revenue.",
          },
          { id: "b", label: "GST should be removed completely from residential development." },
          { id: "c", label: "Ask AI to file the BAS return automatically." },
        ],
        correctOptionId: "a",
        explanation:
          "Flag the inconsistency immediately and confirm actual GST eligibility and treatment with a qualified Australian tax advisor.",
      },
    ],
  },
  {
    slug: "p2-acquisitions-lab3",
    part: "part-2",
    disciplineSlug: "acquisitions-feasibility",
    order: 3,
    code: "AQ-L3",
    title: "Lab 3: Stressed Investment Committee & Lender Debt Packs",
    subtitle:
      "Advanced Workflow Build — Transform deterministic Base vs. Downside sensitivity tables exported from your feasibility engine into a crisp, zero-fluff Investment Committee and lender credit memo.",
    durationMinutes: 45,
    level: "Advanced",
    objectives: [
      "Translate deterministic sensitivity outputs (+10% build cost, +100 bps interest rate, 3-month settlement delay, -5% sales) into an executive IC risk narrative without changing a single number.",
      "Highlight exact senior-lender covenant breaches (LVR, LTC, presale cover, minimum dev margin) clearly.",
      "Produce concrete capital-stack mitigations (fixed-price D&C, presale release timing, equity buffer) for board decision.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "acquisitions-lab3-ic-lender-stress-pack.csv",
      title: "Redacted Deterministic IC Sensitivity & Lender Covenant Matrix",
      format: "CSV",
      description:
        "Pre-calculated Base Case and 5 stressed scenarios exported from a deterministic feasibility model showing Dev Margin %, Equity IRR %, Peak Debt, LVR %, LTC %, and Lender Covenant status.",
      redactionNote: "Project [IC-DEAL-09] and Senior Bank covenant terms anonymised.",
      preview: `scenario,dev_margin_pct,equity_irr_pct,peak_debt_aud,lvr_pct_grv,ltc_pct_tdc,presale_debt_cover_pct,covenant_status
Base Case,19.4,24.8,24800000,63.5,76.0,108,Pass
Build Cost +8%,14.1,17.2,26450000,67.7,78.4,101,Watch - LVR > 65% Cap
Sales Revenue -5%,13.8,16.5,25100000,67.6,76.9,96,BREACH - LVR > 65% & Presales < 100%
Interest Rate +150bps,17.9,22.1,25350000,64.9,76.8,105,Pass - Thin Headroom
Settlement Delay +3 Months,17.6,19.8,25500000,65.3,77.1,105,BREACH - LVR > 65% Cap
Combined Downside (+5% Cost / -3% Sales),12.4,14.3,26100000,68.9,78.9,98,BREACH - Multiple Covenants`,
    },
    sections: [
      {
        heading: "How senior lenders read a downside pack",
        paragraphs: [
          "Banks and credit committees rarely reject a deal on the Base Case—they test how quickly LVR, LTC, presale debt cover, and equity buffer break under modest construction escalation or sales softening. Because every figure in the CSV was already produced by your deterministic feasibility model, AI's role here is **exact fidelity narrative synthesis**: structuring a scannable IC & Lender Credit Brief that quotes every number verbatim, surfaces every covenant breach clearly, and outlines practical de-risking levers.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-aq-lab3",
      title: "Deterministic IC & Lender Stress Memo Builder",
      disciplineSlug: "acquisitions-feasibility",
      lessonSlug: "p2-acquisitions-lab3",
      weakPrompt: "Write a persuasive pitch deck memo convincing our bank to fund this deal.",
      weakReason:
        "Encourages promotional hype that hides LVR and presale covenant breaches, undermining lender trust and IC governance.",
      structuredPrompt: `ROLE: Act as a Development Finance Director preparing an objective, zero-fluff Investment Committee & Senior Lender Credit Summary for [IC-DEAL-09].

PROJECT CONTEXT: Attached is a deterministic sensitivity CSV exported directly from our feasibility model. Senior lender covenants are: Max LVR 65.0% of GRV (Ex GST), Max LTC 78.0% of TDC, Min Presale Debt Cover 100%, Target Dev Margin >= 18.0%.

TASK:
1. Reproduce every stressed metric verbatim—do NOT recalculate, round differently, or alter any number from the CSV.
2. Identify the exact single-variable and combined scenarios that breach lender covenants or target equity margin.
3. Map each breach to concrete commercial mitigations (e.g., additional upfront developer equity buffer to restore <=65% LVR, fixed-price D&C head contract, higher Stage 1 presale hurdle before first debt drawdown).
4. Include a concise "Conditions Precedent & Open Credit Risks" list.

OUTPUT FORMAT:
- Section 1: Executive Credit Verdict (max 4 crisp bullets, plain English, zero sales hype).
- Section 2: Verbatim Covenant Stress Summary Table.
- Section 3: Breach-to-Mitigation Matrix (Breach Scenario | Broken Covenant | Exact CSV Metric | Commercial Mitigation Lever | Responsible Lead).
- Guardrail: Note clearly that outputs are pre-feasibility modelling commentary—not licensed financial advice or formal lender credit approval.`,
      whyItWorks: [
        "Enforces verbatim reproduction of deterministic feasibility metrics with zero AI re-math.",
        "Highlights the exact 65% LVR and 100% Presale Cover breakpoints transparently.",
        "Translates credit breaches into actionable deal-structuring levers before submitting to bank credit.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "AI silently softening or rounding away covenant breaches",
        aiFailureMode: "Describes '65.3% LVR' as 'broadly in line with the 65% limit' instead of flagging a technical covenant breach.",
        humanVerificationStep: "Treat any value above a lender covenant cap as a formal breach requiring either extra equity contribution or lower facility limit.",
      },
      {
        trapTitle: "Transposed digits between CSV and Word memo",
        aiFailureMode: "Swaps '14.1%' and '17.2%' between Dev Margin and Equity IRR while narrating the downside case.",
        humanVerificationStep: "100% number-to-table check comparing every digit in the drafted memo against the deterministic feasibility export.",
      },
    ],
    scenarioQuestions: [
      {
        id: "aq-l3-q1",
        prompt:
          "In the deterministic stress CSV, which covenant breaks first across three separate downside scenarios (+8% Build Cost, -5% Sales, +3 Month Settlement Delay)?",
        options: [
          {
            id: "a",
            label: "The 65.0% LVR cap breaks in all three scenarios (67.7%, 67.6%, and 65.3%), signalling tight starting debt headroom (63.5% base LVR).",
          },
          { id: "b", label: "No covenants break in any scenario." },
          { id: "c", label: "Only interest rates affect LVR." },
        ],
        correctOptionId: "a",
        explanation:
          "Starting at 63.5% LVR leaves only 1.5% headroom—a modest delay or cost overrun immediately forces extra equity injection.",
      },
      {
        id: "aq-l3-q2",
        prompt:
          "Why does the prompt explicitly ban 'persuasive pitch' language in a senior lender credit summary?",
        options: [
          {
            id: "a",
            label: "Credit committees scrutinise downside resilience and transparency; hiding or glossing over covenant breaches delays credit approval and damages sponsor credibility.",
          },
          { id: "b", label: "Banks only read spreadsheets and never read text." },
          { id: "c", label: "Because credit packs are legally required to be under 50 words." },
        ],
        correctOptionId: "a",
        explanation:
          "Direct, transparent risk mitigation builds institutional trust far faster than promotional copy.",
      },
      {
        id: "aq-l3-q3",
        prompt:
          "What disclaimer belongs on every IC and Lender pack prepared with AI narrative assistance?",
        options: [
          {
            id: "a",
            label: "A clear notice that figures are commercial pre-feasibility modelling outputs verified in deterministic software—not licensed financial advice, formal bank credit approval, or formal API valuation.",
          },
          { id: "b", label: "A guarantee that build costs cannot rise more than 5%." },
          { id: "c", label: "No disclaimer is needed once the CSV is attached." },
        ],
        correctOptionId: "a",
        explanation:
          "Clear advisory provenance and human sign-off boundaries are core RICS and commercial governance standards.",
      },
    ],
  },

  // =========================================================================
  // TRACK 6: CONSTRUCTION & SITE MANAGEMENT (3 Labs · 135 min)
  // =========================================================================
  {
    slug: "p2-construction-lab1",
    part: "part-2",
    disciplineSlug: "construction-site",
    order: 1,
    code: "CS-L1",
    title: "Lab 1: Converting Site-Walk Notes into Trade Defect Punch-Lists",
    subtitle:
      "Foundational Extraction — Turn rough, voice-dictated site-walk notes into an organised, trade-allocated QA defect punch-list with Hold-Point, WHS, and NCC photo-verification priorities.",
    durationMinutes: 45,
    level: "Foundational",
    objectives: [
      "Structure raw voice-to-text site notes into clean trade-by-trade defect registers ready for Procore, Aconex, or HammerTech import.",
      "Separate urgent Hold-Point / waterproofing / fire-stopping defects (which must stop subsequent lining trades) from cosmetic finishing snags.",
      "Ensure every technical remediation method is verified by the qualified Site Manager, Foreman, or Engineer.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "construction-lab1-site-walk-notes.md",
      title: "Redacted Level 3 & Level 4 Site-Walk Voice Notes",
      format: "Markdown",
      description:
        "Messy raw site-walk dictation covering bathroom waterproofing membrane tears, unsealed fire collars in riser shaft, loose balcony balustrade fixings, plasterboard scuffs, and joinery alignment.",
      redactionNote: "Project anonymised as [BUILD-EAST-L3L4]; zero worker personal names.",
      preview: `# Raw Site-Walk Dictation — [BUILD-EAST-L3L4] — 19 Mar 2026
- Apt 302 main ensuite: waterproofer membrane torn near floor waste puddle flange, tiler scheduled tomorrow morning — HOLD TILING until patched & flood-tested!
- L3 corridor electrical riser shaft: 3 x 100mm PVC hydraulic pipes penetrating fire-rated slab have NO fire collars installed yet; plasterer already framing ceiling grid nearby.
- Apt 305 balcony: glass balustrade spigot bolts #2 and #3 spinning loose in hob — immediate fall-edge exclusion zone taped off, structural/balustrade subbie must inspect before scaffold drops.
- Apt 401 living room: minor plasterboard scuff on east wall near skirting, painter touch-up needed before handover.
- Apt 404 kitchen: island benchtop overhang chipped 4mm on north-west corner; joiner to assess repair vs replacement.`,
    },
    sections: [
      {
        heading: "Stopping hidden defects before follow-on trades cover them up",
        paragraphs: [
          "Site Managers lose hours every evening translating voice notes and notebook scribbles into formal trade notices. Worse, when defects sit in an unsorted list, a cosmetic paint scuff looks identical to an unsealed fire collar or torn waterproofing membrane about to be buried under tiles tomorrow morning.",
          "AI converts raw dictation into a prioritised, CSV-importable trade punch-list in 20 seconds—flagging **Stop-Follow-On Hold Points** and **WHS Fall-Edge Risks** right at the top.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-cs-lab1",
      title: "Site-Walk Notes to Prioritised Trade Punch-List",
      disciplineSlug: "construction-site",
      lessonSlug: "p2-construction-lab1",
      weakPrompt: "Make a neat bullet list of these site defects.",
      weakReason:
        "Fails to assign responsible trades, hides critical waterproofing/fire-collar hold points beside paint scuffs, and cannot import into site QA software.",
      structuredPrompt: `ROLE: Act as a Construction QA & Site Administration Assistant structuring raw site-walk notes into an actionable Trade Defect Register for [BUILD-EAST-L3L4].

PROJECT CONTEXT: Attached are raw site-walk notes dated 19 Mar 2026. Rely strictly on observed facts—never invent repair specifications, torque values, or compliance sign-offs.

TASK:
1. Convert every observation into a structured defect row with exact Location, Responsible Trade, Defect Category (WHS Critical / Statutory Hold-Point / Quality Cosmetic), Immediate Hold Action on Follow-On Trades, and Required Verification Proof (e.g., flood test cert, fire collar certification, engineer sign-off).
2. Sort highest-severity WHS and Hold-Point blockers FIRST so tomorrow's pre-start meeting hits them immediately.

OUTPUT FORMAT:
- Clean CSV block: defect_id,location,responsible_trade,priority_tier,observed_issue,follow_on_trade_hold,verification_required.
- Follow with a 4-bullet "7:00am Pre-Start Callout" for the Site Manager.
- Guardrail: All structural, waterproofing, and passive fire remediation methods require qualified trade/engineer inspection and formal QA sign-off on site.`,
      whyItWorks: [
        "Escalates the loose balustrade bolts (WHS fall risk), torn membrane (Hold Tiling), and missing fire collars (Hold Ceiling Lining) to Priority 1.",
        "Exports straight into a CSV ready for Procore/HammerTech/Excel.",
        "Never fabricates engineering repair specs—calls for verified manufacturer/engineer inspection.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "AI inventing passive fire or structural repair instructions",
        aiFailureMode: "Suggests 'squirt generic fire mastic around the 100mm PVC pipe' instead of requiring a tested, certified AS 1530.4 fire collar system.",
        humanVerificationStep: "Require tested fire-stopping systems installed by a certified passive-fire installer with tagged photographic register.",
      },
      {
        trapTitle: "Dropping follow-on trade holds",
        aiFailureMode: "Logs 'patch torn membrane' without warning that the tiler is booked for tomorrow morning.",
        humanVerificationStep: "Always tie waterproofing and passive-fire defects explicitly to a physical Hold-Point blocking the next trade.",
      },
    ],
    scenarioQuestions: [
      {
        id: "cs-l1-q1",
        prompt:
          "Which three items from the Level 3–4 walk must be flagged as immediate WHS or Statutory Hold-Points before tomorrow's trades start work?",
        options: [
          {
            id: "a",
            label: "Apt 305 loose balustrade bolts (WHS fall risk), Apt 302 torn waterproofing membrane (hold tiler), and L3 riser missing fire collars (hold plasterer ceiling close-up).",
          },
          { id: "b", label: "Apt 401 plasterboard scuff and Apt 404 benchtop chip only." },
          { id: "c", label: "Only the painting items." },
        ],
        correctOptionId: "a",
        explanation:
          "WHS fall hazards and concealed statutory elements (waterproofing + passive fire) must halt follow-on trades immediately.",
      },
      {
        id: "cs-l1-q2",
        prompt:
          "If AI suggests a DIY chemical anchor epoxy fix for the spinning balustrade spigot bolts in Apt 305, what should the Site Manager do?",
        options: [
          { id: "a", label: "Follow the AI's chemical anchor suggestion to save time." },
          {
            id: "b",
            label: "Reject AI repair advice—maintain the exclusion zone and require a formal written remediation specification and sign-off from the structural engineer and balustrade installer.",
          },
          { id: "c", label: "Drop the scaffold anyway and fix it after handover." },
        ],
        correctOptionId: "b",
        explanation:
          "Balustrades are life-safety fall barriers; remediation requires qualified structural engineering sign-off.",
      },
      {
        id: "cs-l1-q3",
        prompt:
          "What personal information should be omitted when dictating or uploading site defect notes?",
        options: [
          { id: "a", label: "Apartment numbers and trade names." },
          {
            id: "b",
            label: "Individual worker names, mobile numbers, subcontractor home addresses, and private purchaser details.",
          },
          { id: "c", label: "Dates of observation." },
        ],
        correctOptionId: "b",
        explanation:
          "Use trade roles (e.g., 'Waterproofing Subcontractor') rather than personal worker identifiers.",
      },
    ],
  },
  {
    slug: "p2-construction-lab2",
    part: "part-2",
    disciplineSlug: "construction-site",
    order: 2,
    code: "CS-L2",
    title: "Lab 2: Reviewing Subcontractor SWMS & 3-Week Lookahead Bottlenecks",
    subtitle:
      "Intermediate Cross-Checking — Pre-screen high-risk Safe Work Method Statements (SWMS) for generic copy-paste gaps and detect trade-stacking, crane, and hoist bottlenecks in a 3-week lookahead CSV.",
    durationMinutes: 45,
    level: "Intermediate",
    objectives: [
      "Spot missing site-specific controls inside subcontractor SWMS checklists before high-risk works commence.",
      "Detect simultaneous work-zone clashes, crane-hook overload, and unsafe trade-stacking (overhead works above live crews) in a 3-week lookahead schedule.",
      "Keep statutory WHS approval strictly with the qualified Site Manager and HSE Advisor.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "construction-lab2-swms-lookahead.csv",
      title: "Redacted SWMS Review & 3-Week Lookahead Schedule",
      format: "CSV",
      description:
        "12 scheduled work packages across Weeks 1–3 showing work zone, high-risk construction work (HRCW) type, SWMS status, crane/hoist demand, and overlap notes.",
      redactionNote: "All subcontractors anonymised to [SUB-FORMWORK], [SUB-GLAZING], [SUB-MEP], etc.",
      preview: `week_day,work_zone,trade,activity,hrcw_flag,swms_note,plant_demand
W1-Mon,L5 Deck & Perimeter,SUB-FORMWORK,Strip L4 perimeter screens & crane fly tables,Yes - Fall >2m & Crane,"Generic 2023 SWMS attached; site emergency rescue plan blank; wrong suburb listed",Tower Crane 6 hrs
W1-Mon,L2-L3 East Facade (Directly Below L5),SUB-GLAZING,Install balcony glass panels from mast climber,Yes - Fall >2m,"SWMS current; exclusion zone below NOT coordinated with L5 overhead crane lift",Hoist + Mast Climber
W1-Wed,Ground Loading Bay,SUB-CONCRETE,L5 Concrete Pour 165m3 (22 agi trucks),Yes - Mobile Plant,"Traffic Control Plan expired last Friday; pump setup blocks fire hydrant access",Concrete Pump + Crane 4 hrs
W1-Wed,Ground Loading Bay,SUB-LIFTS,Deliver 4x lift motor crates (semi-trailer),Yes - Powered Mobile Plant,"Booked 08:00–11:00 directly overlapping concrete pour trucks",Tower Crane 3 hrs`,
    },
    sections: [
      {
        heading: "Catching fatal simultaneous-operations (SIMOPS) clashes on paper",
        paragraphs: [
          "Some of the highest-consequence site incidents happen when two perfectly normal work packages overlap in the same vertical drop zone or loading bay—such as flying formwork tables off Level 5 directly above glazing installers working on Level 2–3, or booking a semi-trailer lift delivery into the exact same loading bay as a 22-truck concrete pour.",
          "AI acts as an extra pair of eyes during Thursday's 3-Week Lookahead coordination meeting—flagging generic/outdated SWMS submissions, expired Traffic Control Plans, and SIMOPS drop-zone clashes so your Site Manager and HSE Advisor fix them before Monday morning.",
        ],
        callout: {
          title: "WHS statutory accountability",
          body: "AI pre-screening never approves a SWMS or authorises High-Risk Construction Work. Every SWMS, lift plan, and exclusion zone must be reviewed, verified, and signed off on site by a qualified Site Manager and WHS/HSE Advisor.",
          tone: "guardrail",
        },
      },
    ],
    promptComparison: {
      id: "prompt-cs-lab2",
      title: "SWMS Completeness & 3-Week SIMOPS Lookahead Auditor",
      disciplineSlug: "construction-site",
      lessonSlug: "p2-construction-lab2",
      weakPrompt: "Check this construction schedule and tell me if it looks safe.",
      weakReason:
        "Invites a dangerous 'looks generally fine' reassurance instead of isolating specific SIMOPS drop zones, expired permits, and generic SWMS blockers.",
      structuredPrompt: `ROLE: Act as a Construction HSE & Site Planning Coordinator running a pre-start SWMS & 3-Week Lookahead Conflict Audit.

PROJECT CONTEXT: Attached is a redacted 3-week lookahead and SWMS status CSV. Rely strictly on supplied entries. NEVER declare any work package "safe to proceed".

TASK:
1. Flag every SWMS / Permit Blocker (outdated SWMS, blank emergency rescue plan, wrong site details, expired Traffic Control Plan, blocked emergency access).
2. Identify every SIMOPS (Simultaneous Operations) Spatial Clash—especially overhead crane/formwork lifts directly above live work zones and loading-bay vehicle/crane double-bookings.
3. Propose practical re-sequencing options for the Site Manager's Friday subcontractor coordination meeting.

OUTPUT FORMAT:
- Table 1: Mandatory Pre-Start Hold / WHS Blockers (Day | Trade | Work Zone | Missing/Non-Compliant Item | Action Required Before Work Permit Issue).
- Table 2: SIMOPS & Plant Bottleneck Register (Day | Clashing Trades | Clash Type: Overhead Drop Zone / Loading Bay / Crane Overload | Suggested Re-Sequence Option).
- Guardrail: Explicitly state that all WHS/SWMS approvals and lift plans require qualified Site Manager & HSE Advisor sign-off.`,
      whyItWorks: [
        "Immediately isolates the L5 overhead formwork drop-zone clash above L2–L3 glazing.",
        "Catches the generic 2023 SWMS with blank rescue plan and expired Traffic Control Plan blocking a fire hydrant.",
        "Surfaces the Wednesday loading bay collision between 22 concrete agi trucks and lift semi-trailer deliveries.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Rubber-stamping a generic 'wrong suburb' SWMS",
        aiFailureMode: "Notes 'SWMS attached' without highlighting that it is a 2023 generic copy-paste with a blank emergency rescue plan.",
        humanVerificationStep: "Reject any SWMS lacking site-specific hazards, current rescue plan, worker consultation sign-on, and accurate site location.",
      },
      {
        trapTitle: "Missing crane-hour saturation",
        aiFailureMode: "Reads crane hours row by row without noticing Wednesday bookings exceed safe shift capacity or conflict with pour wind/slump windows.",
        humanVerificationStep: "Reconcile crane-hook hours and rigging schedules deterministically in your weekly crane booking sheet.",
      },
    ],
    scenarioQuestions: [
      {
        id: "cs-l2-q1",
        prompt:
          "On W1-Mon, why can SUB-FORMWORK (L5 crane table stripping) and SUB-GLAZING (L2–L3 East Facade mast climber directly below) NOT run concurrently as scheduled?",
        options: [
          {
            id: "a",
            label: "Flying formwork overhead directly above live facade workers creates a catastrophic dropped-object SIMOPS hazard; plus SUB-FORMWORK's SWMS is generic/outdated with a blank rescue plan.",
          },
          { id: "b", label: "Because glass panels cannot be installed on Mondays." },
          { id: "c", label: "Because mast climbers do not require a SWMS." },
        ],
        correctOptionId: "a",
        explanation:
          "Both the overhead dropped-object SIMOPS clash AND the non-compliant SWMS require a hard hold and re-sequencing.",
      },
      {
        id: "cs-l2-q2",
        prompt:
          "What TWO safety/logistics blockers hit W1-Wed at the Ground Loading Bay?",
        options: [
          {
            id: "a",
            label: "SUB-CONCRETE has an expired Traffic Control Plan AND blocks fire hydrant access, while SUB-LIFTS booked a semi-trailer delivery directly into the 22-truck concrete pour window.",
          },
          { id: "b", label: "Only the crane is booked for 1 hour too long." },
          { id: "c", label: "Neither trade requires loading bay access." },
        ],
        correctOptionId: "a",
        explanation:
          "Blocking emergency fire hydrants, operating on an expired TCP, and double-booking loading bays during major pours must all be resolved before pour day.",
      },
      {
        id: "cs-l2-q3",
        prompt:
          "Who holds legal authority to approve a High-Risk Construction Work SWMS on site?",
        options: [
          { id: "a", label: "The AI lookahead audit tool." },
          { id: "b", label: "The qualified Site Manager / Principal Contractor HSE representative after physical review and worker consultation." },
          { id: "c", label: "The delivery truck driver." },
        ],
        correctOptionId: "b",
        explanation:
          "WHS statutory duties rest strictly with qualified human PCBU/site leadership—never software.",
      },
    ],
  },
  {
    slug: "p2-construction-lab3",
    part: "part-2",
    disciplineSlug: "construction-site",
    order: 3,
    code: "CS-L3",
    title: "Lab 3: Factual Extension of Time (EOT) Chronologies & PCG Reports",
    subtitle:
      "Advanced Workflow Build — Assemble a neutral, evidence-cited Extension of Time (EOT) chronology from dated site diaries and rain/RFI logs, separating critical-path delays from concurrent subcontractor delays.",
    durationMinutes: 45,
    level: "Advanced",
    objectives: [
      "Build a date-stamped factual EOT chronology citing exact site diary entries, Bureau of Meteorology (BoM) rain data, and RFI response dates.",
      "Flag concurrent contractor-caused delays honestly so Project Control Group (PCG) reports remain commercially credible and contract-compliant.",
      "Verify all contractual notice time-bars (e.g., 10-day / 14-day AS4000 / AS4902 clauses) manually with the Contracts Administrator.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "construction-lab3-eot-site-diary.csv",
      title: "Redacted Site Diary, Rain & RFI Chronology Log (EOT-04)",
      format: "CSV",
      description:
        "14-day dated site log capturing critical-path L4 transfer beam RFI delay, heavy rain wind-off days, concurrent steel fabrication delivery delay, and formal notice dates.",
      redactionNote: "Contract code [AS4902-SITE-K]; staff initials replaced with roles.",
      preview: `date,diary_ref,weather_mm,critical_path_activity,event_record,cause_party,formal_notice_ref
2026-03-02,SD-061,0,"L4 Transfer Slab Reinforcement","RFI-042 lodged re missing rebar congestion detail at Grid C4; steel fixing paused in Zone A",Principal/Consultant,RFI-042
2026-03-03,SD-062,0,"L4 Transfer Slab Reinforcement","Awaiting RFI-042 response; NOTE: Reinforcing steel cage batch #3 from builder's supplier ALSO 2 days late arriving on site",Concurrent (Consultant + Builder),None
2026-03-04,SD-063,46,"L4 Transfer Slab Reinforcement","46mm rain (BoM Station); wind gusts 58km/h — crane stood down full day; site closed 10:30am",Inclement Weather,WD-09
2026-03-06,SD-065,0,"L4 Transfer Slab Reinforcement","Structural Engineer issued RFI-042 Rev 1 at 16:10; steel fixing resumed full speed 2026-03-09",Principal/Consultant,SI-19`,
    },
    sections: [
      {
        heading: "Why factual chronologies win disputes and protect PCG trust",
        paragraphs: [
          "Poor EOT claims read like emotional arguments; strong EOT assessments and PCG updates read like court-grade timelines. Every date ties to a verifiable source (`SD-061`, `RFI-042`, `BoM gauge`, `SI-19`), and **concurrent builder delays** (like steel batch #3 arriving late on 3 March while waiting on RFI-042) are transparently disclosed so entitlement assessment under the contract's concurrency clause is clean and defensible.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-cs-lab3",
      title: "Factual EOT Chronology & PCG Executive Summary Builder",
      disciplineSlug: "construction-site",
      lessonSlug: "p2-construction-lab3",
      weakPrompt: "Write an EOT claim asking the client for 10 extra days and delay costs.",
      weakReason:
        "Fabricates a 10-day entitlement, hides concurrent contractor steel delivery delays, and claims delay costs on weather days without checking the contract.",
      structuredPrompt: `ROLE: Act as a Senior Contracts Administrator assembling a strictly factual Extension of Time (EOT-04) Chronology and PCG Programme Update for [AS4902-SITE-K].

PROJECT CONTEXT: Attached is a redacted Site Diary, Weather, and RFI CSV. Rely strictly on recorded dates and diary references. Do NOT assert a final legal EOT day count or dollar delay-cost entitlement—leave contractual determination to the Superintendent and Contracts Manager.

TASK:
1. Build a day-by-day Factual Chronology citing exact Diary Ref, Weather, Critical-Path Activity Affected, Event, Cause Category, and Notice Reference.
2. Explicitly isolate Concurrent Delay days (where both a Principal/Consultant event AND a Contractor supply/resource issue occurred simultaneously).
3. Draft a concise, neutral 5-bullet PCG Programme Update suitable for the client and lender QS.
4. List mandatory contract administration checks (time-bar notice compliance, critical-path Primavera/MS Project impact proof, inclement weather time-only clause check).

OUTPUT FORMAT:
- Table 1: Date-Stamped Factual Chronology.
- Section 2: Concurrency & Entitlement Verification Flags (for Contracts Manager / Superintendent review).
- Section 3: Neutral PCG Summary (max 120 words).
- Guardrail: All EOT assessments, critical-path day counts, and contractual notices require qualified Contracts Manager / Superintendent sign-off.`,
      whyItWorks: [
        "Cites every single diary ref (SD-061 to SD-065), RFI, and weather notice cleanly.",
        "Highlights the 2026-03-03 concurrent steel delivery delay transparently instead of burying it.",
        "Separates factual timeline assembly from legal entitlement and Primavera critical-path calculation.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Omitting concurrent contractor delays from an EOT narrative",
        aiFailureMode: "Blames all delay days solely on RFI-042 while deleting the diary note that builder's steel batch #3 arrived 2 days late.",
        humanVerificationStep: "Always cross-check raw site diaries for concurrent contractor resource/procurement delays and assess strictly under the contract's concurrency clause.",
      },
      {
        trapTitle: "Missing strict contractual EOT time-bar deadlines",
        aiFailureMode: "Ignores whether initial notice of delay was served within the contract's strict 5/10/14-day time-bar window.",
        humanVerificationStep: "Verify exact notice dates and service method directly against the executed contract conditions.",
      },
    ],
    scenarioQuestions: [
      {
        id: "cs-l3-q1",
        prompt:
          "On 2026-03-03 (SD-062), RFI-042 was outstanding AND the builder's reinforcing steel batch #3 arrived late. Why must a credible EOT chronology flag this explicitly?",
        options: [
          {
            id: "a",
            label: "It represents a concurrent delay event that directly affects contractual EOT and delay-cost entitlement under Australian standard forms (AS4000 / AS4902).",
          },
          { id: "b", label: "Because steel deliveries never appear in site diaries." },
          { id: "c", label: "To double the number of claimed days." },
        ],
        correctOptionId: "a",
        explanation:
          "Transparent disclosure of concurrency protects contractual integrity and speeds Superintendent determination.",
      },
      {
        id: "cs-l3-q2",
        prompt:
          "Why should critical-path EOT day counts be proven in scheduling software (MS Project / Primavera P6) rather than estimated by AI in chat?",
        options: [
          {
            id: "a",
            label: "Only a logic-linked critical-path programme demonstrates whether an event actually delayed the Date for Practical Completion vs. consuming available float.",
          },
          { id: "b", label: "Because AI cannot read dates." },
          { id: "c", label: "Because site diaries do not matter if you have a schedule." },
        ],
        correctOptionId: "a",
        explanation:
          "Diary facts + deterministic critical-path schedule logic together form a defensible EOT assessment.",
      },
      {
        id: "cs-l3-q3",
        prompt:
          "What tone makes a PCG monthly report most effective for developers, equity partners, and bank QS monitors?",
        options: [
          { id: "a", label: "Blame-heavy and adversarial." },
          {
            id: "b",
            label: "Factual, date-cited, transparent about risks and recovery actions, and free of unverified legal conclusions.",
          },
          { id: "c", label: "Vague and optimistic, leaving out negative delays." },
        ],
        correctOptionId: "b",
        explanation:
          "Calm, evidence-backed PCG reporting builds lender confidence and prevents late surprises.",
      },
    ],
  },

  // =========================================================================
  // TRACK 7: MARKETING, LEASING & ASSET MANAGEMENT (3 Labs · 135 min)
  // =========================================================================
  {
    slug: "p2-leasing-lab1",
    part: "part-2",
    disciplineSlug: "marketing-leasing-asset",
    order: 1,
    code: "LA-L1",
    title: "Lab 1: Abstracting Commercial Leases & Heads of Agreement",
    subtitle:
      "Foundational Extraction — Abstract a redacted commercial office/retail Heads of Agreement into an auditable lease register isolating rent-review ratchets, outgoings caps, make-good obligations, and option notice windows.",
    durationMinutes: 45,
    level: "Foundational",
    objectives: [
      "Extract core commercial lease clauses (net face rent, rent-free/fit-out incentives, outgoings recovery, rent review formula, bank guarantee, make-good, option notice dates) with exact clause citations.",
      "Spot retail-lease statutory traps (such as prohibited ratchet clauses under Australian state Retail Leases Acts).",
      "Keep all net effective rent and NPV calculations strictly inside Excel under qualified asset/valuation sign-off.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "leasing-lab1-commercial-lease-hoa.md",
      title: "Redacted Commercial & Retail Heads of Agreement (Suite G02)",
      format: "Markdown",
      description:
        "Redacted 5+5 year ground-floor commercial/retail HOA covering face rent, incentive clawback, outgoings cap, CPI/market review wording, make-good, and option exercise window.",
      redactionNote: "Tenant & landlord anonymised to [TENANT-DELTA] and [LANDLORD-HOLDCO]; address [ASSET-04].",
      preview: `# Redacted Heads of Agreement — [ASSET-04, Suite G02 — 320 sqm NLA]
- Cl. 3 Term & Option: 5 years commencing 1 Jul 2026 + one 5-year option. Option notice must be served strictly no earlier than 9 months and no later than 6 months prior to expiry.
- Cl. 5 Rent: $620/sqm net face rent p.a. + GST. Annual fixed 3.75% increases Years 2–5. Market review at Option Year 6 "subject to a hard ratchet — rent cannot decrease below Year 5 passing rent".
- Cl. 6 Incentive: 24% gross incentive taken as 50% rent-free abatement (months 1–7) and 50% cash fit-out contribution paid upon Occupation Certificate; full pro-rata clawback on early termination/assignment.
- Cl. 8 Outgoings: Tenant pays proportional share (4.8%) of building outgoings EXCEPT land tax recovery is excluded where prohibited by state Retail Leases legislation; management fee capped at 3.0% of gross rent.
- Cl. 12 Make-Good: Tenant to strip out fit-out to base-building warm shell at expiry, OR Landlord may elect cash payout equal to agreed quote.`,
    },
    sections: [
      {
        heading: "Catching quiet lease traps before solicitors draw the deed",
        paragraphs: [
          "Commercial lease administration failures rarely come from the headline rent—they come from a missed 6-month option window, an unenforceable ratchet clause inside a retail lease governed by state Retail Leases legislation, or an unrecovered land-tax exclusion that erodes Net Operating Income (NOI) for a decade.",
          "AI abstracts long HOAs and leases into clean clause-cited abstraction registers in under a minute, letting leasing executives and property lawyers concentrate on commercial risk and statutory compliance.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-la-lab1",
      title: "Commercial Lease & HOA Clause-Cited Abstractor",
      disciplineSlug: "marketing-leasing-asset",
      lessonSlug: "p2-leasing-lab1",
      weakPrompt: "Summarise this lease and calculate the net effective rent.",
      weakReason:
        "Performs unreliable NPV/effective-rent math in prose and misses statutory Retail Leases Act traps like ratchet clauses and land tax exclusions.",
      structuredPrompt: `ROLE: Act as a Commercial Asset Management & Leasing Analyst preparing a Clause-Cited Lease Abstraction Sheet for [ASSET-04, Suite G02].

PROJECT CONTEXT: Attached is a redacted Heads of Agreement (HOA). Copy every stated metric verbatim with exact Clause Ref—do NOT calculate annual dollars, NPV, or Net Effective Rent in prose (leave financial formulas to the Excel Valuation/Asset sheet).

TASK:
1. Extract all critical commercial terms into a structured Abstraction Table: Premises/NLA, Term, Commencement, Option Notice Window (exact open/close window), Face Rent & GST basis, Annual Reviews, Option Market Review, Incentive Structure & Clawback, Outgoings Recovery & Caps, Security/Bank Guarantee, Make-Good.
2. Flag every Legal / Commercial Red Flag requiring solicitor or valuer review—specifically checking: Retail Leases Act ratchet prohibitions, land tax recovery exclusions, missing Bank Guarantee dollar/month spec, and make-good ambiguity.

OUTPUT FORMAT:
- Table 1: Clause-Cited Lease Abstraction Sheet (Field | Verbatim Stated Term | Clause Ref | Missing/Ambiguous Detail).
- Table 2: Solicitor & Asset Manager Review Flags (Flag | Clause Ref | Risk to NOI or Enforceability | Specialist to Confirm).
- Guardrail: All net effective rent calculations, formal API rental valuations, and lease enforceability require qualified human sign-off.`,
      whyItWorks: [
        "Spots the hard ratchet clause in Cl. 5 which may be void if the premises fall under state Retail Leases legislation.",
        "Flags the completely missing Bank Guarantee / Security Deposit clause ('NOT STATED IN HOA').",
        "Preserves exact option notice boundaries (9 months to 6 months before expiry) for diary automation.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Missing unenforceable Retail Lease ratchet clauses",
        aiFailureMode: "Copies 'hard ratchet — rent cannot decrease' as guaranteed downside protection without flagging state Retail Leases Act restrictions.",
        humanVerificationStep: "Have a qualified commercial property lawyer verify whether the tenancy is captured by state Retail Leases legislation before relying on ratchet or land-tax clauses.",
      },
      {
        trapTitle: "Overlooking missing Bank Guarantee / Security clause",
        aiFailureMode: "Fails to notice the HOA never stated the Bank Guarantee amount (e.g., 3 or 6 months gross rent + GST) or release timing.",
        humanVerificationStep: "Run every HOA against a mandatory checklist (Security, Permitted Use, Assignment, Insurance, Demolition/Relocation) before signature.",
      },
    ],
    scenarioQuestions: [
      {
        id: "la-l1-q1",
        prompt:
          "Which critical landlord protection is completely missing from the redacted Suite G02 HOA extract?",
        options: [
          {
            id: "a",
            label: "Security / Bank Guarantee terms (months of gross rent + GST, no-expiry requirement, and landlord call triggers) are not stated anywhere in the extract.",
          },
          { id: "b", label: "The suite's NLA square metres." },
          { id: "c", label: "The annual percentage rent increase." },
        ],
        correctOptionId: "a",
        explanation:
          "Explicitly checking against a fixed abstraction checklist immediately exposes missing Bank Guarantee and personal guarantee terms.",
      },
      {
        id: "la-l1-q2",
        prompt:
          "Why must Clause 5's 'hard ratchet — rent cannot decrease below Year 5 passing rent' be flagged for solicitor review on a ground-floor retail/commercial suite?",
        options: [
          {
            id: "a",
            label: "Across most Australian states, Retail Leases Acts render downward-preventing ratchet clauses void if the tenancy qualifies as a retail lease.",
          },
          { id: "b", label: "Because market reviews can never occur at Year 6." },
          { id: "c", label: "Because 3.75% fixed increases are prohibited." },
        ],
        correctOptionId: "a",
        explanation:
          "Assuming an invalid ratchet holds can overstate long-term valuation cashflows and trigger lease disputes.",
      },
      {
        id: "la-l1-q3",
        prompt:
          "Where should Net Effective Rent (NER) and incentive NPV comparisons be computed?",
        options: [
          { id: "a", label: "In AI chat prose." },
          {
            id: "b",
            label: "Inside your deterministic Excel / asset-management DCF model verified by the Asset Manager or API Valuer.",
          },
          { id: "c", label: "Estimated roughly from the gross face rent." },
        ],
        correctOptionId: "b",
        explanation:
          "Discount rates, abatement timing, and capex cashflows belong strictly in audited spreadsheets.",
      },
    ],
  },
  {
    slug: "p2-leasing-lab2",
    part: "part-2",
    disciplineSlug: "marketing-leasing-asset",
    order: 2,
    code: "LA-L2",
    title: "Lab 2: Comparing Tenant Fit-Out Cost & Timeline Options",
    subtitle:
      "Intermediate Cross-Checking — Structure a clean decision matrix comparing three tenant fit-out and leasing structures (Warm Shell + Cash Incentive vs. Turnkey Landlord Fit-Out vs. Spec Suite) while flagging downtime, capex payback, and valuation impacts.",
    durationMinutes: 45,
    level: "Intermediate",
    objectives: [
      "Compare competing tenant fit-out proposals across downtime, upfront landlord capex, lease-expiry alignment, and re-leasability.",
      "Spot subtle commercial risks like bespoke tenant finishes with zero residual value or poorly defined turnkey cost-overrun caps.",
      "Keep all NPV, IRR, and effective-rent arithmetic anchored strictly to pre-calculated Excel inputs.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "leasing-lab2-tenant-fitout-options.csv",
      title: "Redacted Tenant Fit-Out & Incentive Option Comparison (Level 4 — 550 sqm)",
      format: "CSV",
      description:
        "Three competing deal structures with deterministic Excel-computed NPV and Net Effective Rent figures alongside scope, downtime, capex cap, and residual reuse notes.",
      redactionNote: "Prospective tenant anonymised as [PROSPECT-MEDTECH]; building code [ASSET-07].",
      preview: `option_id,structure_name,lease_term_yrs,downtime_months,landlord_capex_aud,excel_ner_per_sqm,excel_5yr_npv_aud,scope_and_risk_notes
OPT-A,Warm Shell + Cash Contribution,5,5,245000,488,1185000,"Tenant manages own fit-out; landlord pays capped $245k upon OC; tenant assumes build cost overrun risk"
OPT-B,Landlord Turnkey Bespoke Fit-Out,5,4,395000,462,1104000,"Landlord delivers custom lab/medical partitions; NO contractor fixed-price cap agreed yet; bespoke layout hard to re-lease"
OPT-C,Pre-Built Spec Suite (Modest Tweaks),5,1.5,285000,518,1298000,"3.5 months faster rent commencement; generic front-of-house + boardroom reusable for next tenant; fixed builder quote received"`,
    },
    sections: [
      {
        heading: "Seeing beyond headline face rent to true asset value",
        paragraphs: [
          "Leasing teams often debate fit-out proposals emotionally—one broker loves turnkey speed while the facilities manager worries about builder cost overruns and bespoke partitioning that becomes a demolition liability in Year 5. Pairing your deterministic Excel NPV table with an AI risk-comparison prompt gives the Asset Committee a crisp one-page commercial decision memo in minutes.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-la-lab2",
      title: "Tenant Fit-Out & Capex Option Decision Matrix",
      disciplineSlug: "marketing-leasing-asset",
      lessonSlug: "p2-leasing-lab2",
      weakPrompt: "Tell me which fit-out option is best for our building.",
      weakReason:
        "Picks an option without systematically contrasting capex overrun exposure, downtime drag, residual suite re-leasability, and valuation cap-rate impact.",
      structuredPrompt: `ROLE: Act as a Senior Commercial Asset Manager preparing a Lease Approval Committee comparison paper for [ASSET-07, Level 4 — 550 sqm].

PROJECT CONTEXT: Attached is a redacted CSV containing three leasing/fit-out options with deterministic Excel-calculated Net Effective Rent (NER) and 5-Year NPV values. Copy every dollar and metric verbatim—do NOT recalculate NPV or NER in prose.

TASK:
1. Build a side-by-side Commercial & Risk Comparison Table covering: Lease Term, Downtime, Upfront Capex, Verbatim Excel NER & 5-Yr NPV, Cost-Overrun Risk Bearer, and Year-5 Re-Leasability.
2. Highlight the exact hidden commercial traps in OPT-B (uncapped turnkey delivery + bespoke partitions).
3. Draft 4 concise Committee Negotiation Conditions (e.g., hard cap on landlord turnkey contribution, fixed-price D&C contract prior to signing, make-good protection).

OUTPUT FORMAT:
- Table 1: Side-by-Side Option Matrix (verbatim Excel figures preserved).
- Section 2: Key Risk Trade-Offs (Downtime vs. Capex Risk vs. Residual Fit-Out Value).
- Section 3: Recommended Negotiation Safeguards for Leasing Executive & Solicitor.
- Guardrail: All valuation impacts and final lease approvals require qualified Asset Manager / API Valuer sign-off.`,
      whyItWorks: [
        "Preserves verbatim deterministic Excel NER ($488 / $462 / $518) and 5-Year NPV outputs.",
        "Spotlights OPT-B's uncapped landlord turnkey cost-overrun exposure and bespoke re-leasing drag.",
        "Translates OPT-C's 3.5-month downtime reduction and reusable layout into clear committee terms.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "Ignoring uncapped landlord turnkey delivery risk",
        aiFailureMode: "Treats OPT-B's '$395,000' as a fixed number even though the notes warn 'NO contractor fixed-price cap agreed yet'.",
        humanVerificationStep: "Never execute a landlord turnkey commitment without either a hard dollar cap in the Agreement for Lease or a binding fixed-price D&C builder quote.",
      },
      {
        trapTitle: "Forgetting base-building services upgrade costs",
        aiFailureMode: "Overlooks that bespoke medical/lab tenants frequently need upgraded supplementary HVAC, extra power, or hydraulic risers outside the fit-out budget.",
        humanVerificationStep: "Confirm base-building MEP capacity with the building's facilities/MEP engineer before quoting turnkey scope.",
      },
    ],
    scenarioQuestions: [
      {
        id: "la-l2-q1",
        prompt:
          "Why does OPT-C (Spec Suite) outperform OPT-A on deterministic 5-Year NPV ($1,298,000 vs $1,185,000) despite $40,000 higher upfront landlord capex?",
        options: [
          {
            id: "a",
            label: "Cutting leasing downtime from 5 months to 1.5 months brings rent cashflow forward by 3.5 months AND preserves reusable finishes for the next lease cycle.",
          },
          { id: "b", label: "Because OPT-C has a 10-year lease term." },
          { id: "c", label: "Because downtime does not affect NPV." },
        ],
        correctOptionId: "a",
        explanation:
          "Reducing void downtime and building reusable spec assets frequently beats slower tenant-managed cash-incentive deals.",
      },
      {
        id: "la-l2-q2",
        prompt:
          "What are the TWO biggest commercial risks hidden in OPT-B (Landlord Turnkey Bespoke Fit-Out)?",
        options: [
          {
            id: "a",
            label: "No fixed-price contractor cap (leaving the landlord exposed to cost overruns) AND bespoke medical/lab partitions that are costly to demolish or re-lease at Year 5.",
          },
          { id: "b", label: "Its downtime is too short." },
          { id: "c", label: "The tenant pays for everything." },
        ],
        correctOptionId: "a",
        explanation:
          "Open-ended turnkey delivery risk and low residual reuse value are classic asset-management value destroyers.",
      },
      {
        id: "la-l2-q3",
        prompt:
          "Who should verify the final capex cost estimate and valuation capitalisation impact before the Lease Approval Committee signs off?",
        options: [
          { id: "a", label: "The AI assistant." },
          {
            id: "b",
            label: "Qualified Quantity Surveyor / Project Manager (capex) and Asset Manager / API Valuer (valuation & effective rent).",
          },
          { id: "c", label: "The graphic designer who made the leasing brochure." },
        ],
        correctOptionId: "b",
        explanation:
          "Commercial lease capex and valuation impacts always require qualified human sign-off.",
      },
    ],
  },
  {
    slug: "p2-leasing-lab3",
    part: "part-2",
    disciplineSlug: "marketing-leasing-asset",
    order: 3,
    code: "LA-L3",
    title: "Lab 3: Portfolio HVAC/Energy Anomaly Triage & 10-Year Capex Maintenance Plans",
    subtitle:
      "Advanced Workflow Build — Triage 12-month Building Management System (BMS) HVAC energy anomalies and plant lifecycle logs into a prioritised NABERS tuning list and 10-year capital maintenance plan.",
    durationMinutes: 45,
    level: "Advanced",
    objectives: [
      "Identify after-hours HVAC energy drift, simultaneous heating/cooling faults, and NABERS Energy rating risks from redacted BMS CSV exports.",
      "Prioritise 10-year mechanical, lift, and facade capital replacements by failure criticality, lead time, and tenant disruption.",
      "Keep all energy kWh/NABERS rating calculations and lifecycle cost budgets strictly inside verified engineering/Excel tools.",
    ],
    showHumanSignOffNotice: true,
    sampleArtefact: {
      filename: "leasing-lab3-hvac-capex-plan.csv",
      title: "Redacted BMS Energy Anomaly & 10-Year Plant Lifecycle Register",
      format: "CSV",
      description:
        "Portfolio asset register combining monthly HVAC kWh variance flags, chiller/boiler condition ratings, lift controller obsolescence, and facade sealant lifecycle dates across Years 1–10.",
      redactionNote: "Building anonymised as [OFFICE-TOWER-12]; BMS contractor names removed.",
      preview: `asset_code,system,age_yrs,condition_grade,anomaly_or_fault_note,est_replace_year,budget_aud_ex_gst,nabers_or_tenant_impact
CH-01,Water-Cooled Chiller #1,18,D - Poor,"Night-time baseload jumped +38% in Q3; chilled water valve actuator stuck 40% open 24/7; R-134a refrigerant phase-down",Year 2,420000,"High — threatens 5.0-Star NABERS Energy & summer cooling resilience"
AHU-04,Level 4 Air Handling Unit,14,C - Fair,"Running 05:00–22:00 daily despite tenant hours 07:30–18:30; CO2 economy damper disconnected",Year 5,115000,"High — immediate low-cost BMS tuning win"
LF-01-03,Passenger Lift Controllers (x3),21,D - Poor,"OEM parts discontinued; 4 entrapments in 12 months; 26-week controller lead time",Year 1,540000,"Critical — tenant retention & WHS risk"
FAC-02,Curtain Wall Silicone & Seals,19,C - Fair,"Minor water ingress Level 9 south mullion during east-coast lows; rope-access reseal due",Year 3,185000,"Moderate — prevents interior make-good damage"`,
    },
    sections: [
      {
        heading: "Separating zero-capex BMS tuning wins from urgent plant replacements",
        paragraphs: [
          "Commercial asset managers inherit thick engineering condition reports alongside noisy BMS energy exports. In practice, two completely different actions sit side by side: **immediate low-cost operational tuning** (fixing AHU-04's 05:00–22:00 schedule override and stuck chilled-water valve actuator to rescue a NABERS Energy rating this quarter) and **long-lead capital replacements** (ordering obsolete lift controllers with a 26-week lead time before peak tenant renewal season).",
          "In Lab 3, you use AI to triage the redacted asset register into a crisp Board Capex & Energy Action Roadmap—while leaving formal NABERS assessments and replacement cost plans to accredited assessors and mechanical engineers.",
        ],
      },
    ],
    promptComparison: {
      id: "prompt-la-lab3",
      title: "BMS Energy Anomaly & 10-Year Capex Roadmap Builder",
      disciplineSlug: "marketing-leasing-asset",
      lessonSlug: "p2-leasing-lab3",
      weakPrompt: "Summarise this maintenance spreadsheet and predict our new NABERS star rating.",
      weakReason:
        "Invites a fabricated NABERS star rating prediction and fails to split immediate BMS tuning fixes from critical long-lead capital works.",
      structuredPrompt: `ROLE: Act as a Commercial Portfolio Asset & Facilities Manager preparing an Annual Energy Triage & 10-Year Capex Plan Brief for [OFFICE-TOWER-12].

PROJECT CONTEXT: Attached is a redacted BMS anomaly and lifecycle plant CSV. Copy all budget figures, ages, and lead times verbatim—do NOT sum 10-year totals in prose or predict an official NABERS star rating.

TASK:
1. Split actions into TWO clear tracks:
   - Track A: Immediate Operational / BMS Tuning Fixes (0–90 days) to stop energy waste and protect NABERS performance.
   - Track B: Multi-Year Capital Replacement Sequence (Years 1–10) ranked by WHS/tenant criticality and procurement lead time.
2. Flag every operational/capex risk tied to refrigerant phase-down, discontinued OEM parts, or 20+ week lead times.
3. Draft 4 concise engineering/contractor verification instructions (e.g., BMS controls audit, mechanical lifecycle sign-off, lift modernisation tender).

OUTPUT FORMAT:
- Table 1: 0–90 Day BMS & Energy Quick-Win Register (Asset Code | Observed Fault | Immediate Contractor Verification | Expected Operational Benefit).
- Table 2: Prioritised 10-Year Capex Sequence (Priority | Target Year | Asset | Condition Grade | Verbatim Budget EX GST | Lead Time / Risk Driver).
- Guardrail: Explicitly note that official NABERS ratings require an Accredited NABERS Assessor and all capex budgets require qualified mechanical/QS verification in Excel.`,
      whyItWorks: [
        "Immediately distinguishes low-cost BMS tuning (AHU-04 schedule + stuck valve actuator) from $540k urgent lift modernisation.",
        "Highlights the 26-week lift lead time and 4 entrapments as Year-1 WHS/retention Priority 1.",
        "Refuses to guess official NABERS stars and keeps 10-year capex summation strictly inside Excel.",
      ],
    },
    redFlagAudit: [
      {
        trapTitle: "AI predicting exact NABERS star jumps from a single BMS note",
        aiFailureMode: "Claims 'fixing AHU-04 will boost the building from 4.5 to 5.5 Stars NABERS' without 12-month metered utility data, occupancy hours, or climate normalisation.",
        humanVerificationStep: "Engage an Accredited NABERS Assessor to model actual utility intervals and issue formal certification.",
      },
      {
        trapTitle: "Ignoring equipment procurement lead times in Year-1 capex",
        aiFailureMode: "Schedules lift controller replacement in Q4 without noting a 26-week overseas manufacturing lead time requires procurement approval now.",
        humanVerificationStep: "Back-solve every major plant tender date from verified supplier lead times plus tenant out-of-hours shutdown windows.",
      },
    ],
    scenarioQuestions: [
      {
        id: "la-l3-q1",
        prompt:
          "Which asset in the redacted CSV represents an immediate Year-1 WHS and tenant-retention priority with a 26-week procurement lead time?",
        options: [
          {
            id: "a",
            label: "LF-01-03 (Passenger Lift Controllers — 21 years old, discontinued OEM parts, 4 entrapments in 12 months, 26-week lead time).",
          },
          { id: "b", label: "FAC-02 (Curtain wall reseal due Year 3)." },
          { id: "c", label: "AHU-04 (Air handling unit due Year 5)." },
        ],
        correctOptionId: "a",
        explanation:
          "Repeated entrapments plus discontinued parts and a 6-month lead time make lift modernisation an urgent Year-1 board approval item.",
      },
      {
        id: "la-l3-q2",
        prompt:
          "What two immediate low-cost operational faults are inflating energy usage right now in [OFFICE-TOWER-12]?",
        options: [
          {
            id: "a",
            label: "CH-01 chilled-water valve actuator stuck 40% open 24/7 (+38% night baseload) AND AHU-04 running 05:00–22:00 outside tenant hours with disconnected CO2 economy damper.",
          },
          { id: "b", label: "Facade silicone ageing on Level 9." },
          { id: "c", label: "Replacing lift controllers in Year 1." },
        ],
        correctOptionId: "a",
        explanation:
          "BMS schedule drift and stuck valve actuators routinely waste 15%–35% of base-building HVAC electricity and can be fixed in weeks.",
      },
      {
        id: "la-l3-q3",
        prompt:
          "Why must AI never be used to declare an official NABERS Energy rating improvement?",
        options: [
          {
            id: "a",
            label: "Formal NABERS ratings require 12 months of audited utility bills, verified NLA/hours, and deterministic calculation by an Accredited NABERS Assessor.",
          },
          { id: "b", label: "Because HVAC systems do not affect NABERS ratings." },
          { id: "c", label: "Because NABERS applies only to residential houses." },
        ],
        correctOptionId: "a",
        explanation:
          "Keep AI focused on anomaly triage and contractor task lists; leave certified ratings to accredited professionals.",
      },
    ],
  },
];
