import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-response";
import type { DisciplineSlug } from "@/data/types";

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

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to view your private CPD certificate.", 401);
    }

    const { id } = await context.params;
    const result = await dbQuery<CertificateRow>(
      `SELECT id, certificate_code, learner_name, discipline_slug, discipline_label, badge_tier, cpd_hours, pathway_label, issued_at
       FROM certificates
       WHERE id = $1 AND user_id = $2
       LIMIT 1`,
      [id, user.id]
    );

    const row = result.rows[0];
    if (!row) {
      return jsonError("We could not find that certificate in your account.", 404);
    }

    return NextResponse.json({
      certificate: {
        id: row.id,
        certificateCode: row.certificate_code,
        learnerName: row.learner_name,
        disciplineSlug: row.discipline_slug,
        disciplineLabel: row.discipline_label,
        badgeTier: row.badge_tier,
        cpdHours: Number(row.cpd_hours),
        pathwayLabel: row.pathway_label,
        issuedAt: new Date(row.issued_at).toISOString(),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
