import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { getLearnerProgressSummary } from "@/lib/progress";
import { getDisciplineInfo } from "@/data/disciplines";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { issueCertificateSchema } from "@/lib/validation";
import type { CertificateRecord, DisciplineSlug } from "@/data/types";

export const dynamic = "force-dynamic";

interface CertificateRow {
  id: string;
  certificate_code: string;
  learner_name: string;
  discipline_slug: DisciplineSlug;
  discipline_label: string;
  badge_tier: "practitioner" | "practice_champion";
  cpd_hours: string | number;
  pathway_label: string;
  issued_at: string;
}

function mapCertificate(row: CertificateRow): CertificateRecord {
  return {
    id: row.id,
    certificateCode: row.certificate_code,
    learnerName: row.learner_name,
    disciplineSlug: row.discipline_slug,
    disciplineLabel: row.discipline_label,
    badgeTier: row.badge_tier,
    cpdHours: Number(row.cpd_hours),
    pathwayLabel: row.pathway_label,
    issuedAt: new Date(row.issued_at).toISOString(),
  };
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to view your CPD certificates.", 401);
    }

    const summary = await getLearnerProgressSummary(user);
    return NextResponse.json({
      certificates: summary.certificates,
      eligibility: summary.eligibility,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to issue a CPD certificate.", 401);
    }

    const body = await parseJsonBody(request);
    const parsed = issueCertificateSchema.parse(body);

    const summary = await getLearnerProgressSummary(user, parsed.disciplineSlug);

    if (parsed.badgeTier === "practitioner" && !summary.eligibility.practitionerEligible) {
      return jsonError(
        "Your CPD Practitioner Certificate is still locked. Complete the remaining milestones first.",
        403,
        { missingRequirements: summary.eligibility.practitionerMissing }
      );
    }

    if (
      parsed.badgeTier === "practice_champion" &&
      !summary.eligibility.practiceChampionEligible
    ) {
      return jsonError(
        "Your Practice Champion Badge is still locked. Complete all Practitioner steps and all 3 Part 4 modules first.",
        403,
        { missingRequirements: summary.eligibility.practiceChampionMissing }
      );
    }

    const discipline = getDisciplineInfo(parsed.disciplineSlug);
    const fastTracked = summary.diagnostic?.recommendedPathway === "level_2";
    const cpdHours =
      parsed.badgeTier === "practice_champion"
        ? fastTracked
          ? 5.5
          : 6.0
        : fastTracked
          ? 4.0
          : 4.5;

    const pathwayLabel =
      parsed.badgeTier === "practice_champion"
        ? "Level 3 Practice Champion"
        : fastTracked
          ? "Level 2 Fast-Track Practitioner"
          : "Level 1 Foundations & Practitioner";

    const certId = crypto.randomUUID();
    const randomSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    const tierCode = parsed.badgeTier === "practice_champion" ? "CHM" : "PRC";
    const certificateCode = `PAA-${discipline.code}-${tierCode}-${randomSuffix}`;

    const insertRes = await dbQuery<CertificateRow>(
      `INSERT INTO certificates (
         id, certificate_code, user_id, learner_name, discipline_slug,
         discipline_label, badge_tier, cpd_hours, pathway_label
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (user_id, badge_tier, discipline_slug) DO NOTHING
       RETURNING id, certificate_code, learner_name, discipline_slug, discipline_label, badge_tier, cpd_hours, pathway_label, issued_at`,
      [
        certId,
        certificateCode,
        user.id,
        user.fullName,
        parsed.disciplineSlug,
        discipline.name,
        parsed.badgeTier,
        cpdHours,
        pathwayLabel,
      ]
    );

    if (insertRes.rows.length > 0) {
      return NextResponse.json(
        {
          certificate: mapCertificate(insertRes.rows[0]),
          deduplicated: false,
        },
        { status: 201 }
      );
    }

    // Already issued — return the existing certificate idempotently
    const existingRes = await dbQuery<CertificateRow>(
      `SELECT id, certificate_code, learner_name, discipline_slug, discipline_label, badge_tier, cpd_hours, pathway_label, issued_at
       FROM certificates
       WHERE user_id = $1 AND badge_tier = $2 AND discipline_slug = $3
       LIMIT 1`,
      [user.id, parsed.badgeTier, parsed.disciplineSlug]
    );

    return NextResponse.json({
      certificate: existingRes.rows[0] ? mapCertificate(existingRes.rows[0]) : null,
      deduplicated: true,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
