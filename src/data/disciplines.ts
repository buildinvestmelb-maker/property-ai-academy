import type { DisciplineInfo, DisciplineSlug } from "@/data/types";

export const DISCIPLINES: DisciplineInfo[] = [
  {
    slug: "town-planning",
    name: "Town Planning & Urban Design",
    shortName: "Town Planning",
    code: "TRK-01",
    summary:
      "Extract zoning, FSR, height, and setback clauses cleanly, cluster public exhibition submissions without losing resident nuance, and assemble DA merit statements and council RFI trackers.",
    audience: "Statutory & strategic planners, urban designers, approvals managers",
    standardsRef: "PIA PlanTech principles & local government AI procurement guidance",
    progressionLine: "Clause extraction → Submission clustering → DA merit & council RFI workflow",
    capstoneTitle: "Mixed-Use Precinct DA & RFI Audit",
  },
  {
    slug: "architecture-interiors",
    name: "Architecture & Interior Design",
    shortName: "Architecture & Interiors",
    code: "TRK-02",
    summary:
      "Interrogate client briefs and net-to-gross efficiency, cross-check room and door schedules against NCC 2025 accessibility, daylight, and acoustic rules, and automate FF&E and BIM CSV checks.",
    audience: "Architects, interior designers, architectural technicians, BIM leads",
    standardsRef: "NCC 2025 compliance controls & Architects' Council of Europe AI practice guidance",
    progressionLine: "Brief & area audit → NCC schedule cross-check → FF&E & BIM CSV automation",
    capstoneTitle: "Mid-Rise Residential Schedule & NCC Audit",
  },
  {
    slug: "engineering-esd",
    name: "Civil, Structural, MEP & ESD Engineering",
    shortName: "Engineering & ESD",
    code: "TRK-03",
    summary:
      "Pull structured borehole, flood, and traffic tables from technical appendices, triage multi-discipline specification clashes early, and assemble Green Star Buildings v1.1 credit evidence and upfront carbon summaries.",
    audience: "Civil, structural, mechanical, electrical, hydraulic, and ESD engineers",
    standardsRef: "GBCA Green Star Buildings v1.1 & chartered engineering verification rules",
    progressionLine: "Technical table extraction → Spec clash triage → Green Star & carbon evidence",
    capstoneTitle: "Geotech, MEP Clash & Green Star Evidence Audit",
  },
  {
    slug: "quantity-surveying",
    name: "Quantity Surveying & Cost Estimating",
    shortName: "Quantity Surveying",
    code: "TRK-04",
    summary:
      "Normalise messy subcontractor quote PDFs into comparable trade tables, hunt scope gaps across 3-bidder tenders (headworks, rock, party walls, provisional sums), and draft monthly progress-claim and variation audit memos.",
    audience: "Quantity surveyors, cost planners, estimators, commercial managers",
    standardsRef: "AIQS professional practice & RICS Responsible Use of AI cost verification rules",
    progressionLine: "Quote normalisation → 3-bidder scope-gap hunt → Progress-claim & variation audit",
    capstoneTitle: "Trade Tender & Progress Claim Variation Audit",
  },
  {
    slug: "acquisitions-feasibility",
    name: "Acquisitions, Feasibility & Finance",
    shortName: "Acquisitions & Feasibility",
    code: "TRK-05",
    summary:
      "Build cited assumptions registers from Information Memoranda and settled comparables, audit RLV feasibility sheets for double-counted land costs and margin denominators, and prepare stressed IC and lender debt packs.",
    audience: "Development managers, acquisitions analysts, valuers, property finance specialists",
    standardsRef: "API Valuation Protocols & Australian development feasibility accounting conventions",
    progressionLine: "Cited IM & comps register → RLV formula & GST audit → Stressed IC & debt pack",
    capstoneTitle: "Residual Land Value & Lender Stress Pack Audit",
  },
  {
    slug: "construction-site",
    name: "Construction & Site Management",
    shortName: "Construction & Site",
    code: "TRK-06",
    summary:
      "Turn raw site-walk notes into structured trade defect punch-lists, review subcontractor SWMS and 3-week lookahead bottlenecks, and build factual Extension of Time (EOT) chronologies and PCG reports.",
    audience: "Site managers, project managers, contracts administrators, construction directors",
    standardsRef: "RICS Construction AI practice & Australian WHS / contract administration records",
    progressionLine: "Site-walk defect lists → SWMS & lookahead review → Factual EOT & PCG reporting",
    capstoneTitle: "SWMS Compliance & Extension of Time Chronology Audit",
  },
  {
    slug: "marketing-leasing-asset",
    name: "Marketing, Leasing & Asset Management",
    shortName: "Leasing & Asset Mgmt",
    code: "TRK-07",
    summary:
      "Abstract commercial leases and Heads of Agreement accurately, compare tenant fit-out cost and timeline options, and triage portfolio HVAC/energy anomalies into 10-year capital maintenance plans.",
    audience: "Leasing executives, asset managers, facilities managers, project marketers",
    standardsRef: "Commercial leasing administration standards & portfolio energy management practice",
    progressionLine: "Lease & HOA abstraction → Fit-out & incentive matrix → HVAC triage & 10-year capex",
    capstoneTitle: "Commercial Lease Abstraction & Portfolio Capex Audit",
  },
];

export const DISCIPLINE_MAP: Record<DisciplineSlug, DisciplineInfo> = DISCIPLINES.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<DisciplineSlug, DisciplineInfo>
);

export function getDisciplineInfo(slug: DisciplineSlug): DisciplineInfo {
  return DISCIPLINE_MAP[slug] ?? DISCIPLINES[0];
}
