import { z } from "zod";
import type { DisciplineSlug } from "@/data/types";

export const VALID_DISCIPLINE_SLUGS: readonly DisciplineSlug[] = [
  "town-planning",
  "architecture-interiors",
  "engineering-esd",
  "quantity-surveying",
  "acquisitions-feasibility",
  "construction-site",
  "marketing-leasing-asset",
] as const;

const disciplineEnum = z.enum([
  "town-planning",
  "architecture-interiors",
  "engineering-esd",
  "quantity-surveying",
  "acquisitions-feasibility",
  "construction-site",
  "marketing-leasing-asset",
]);

function hasMeaningfulText(value: string): boolean {
  return /[a-zA-Z0-9]/.test(value);
}

const trimmedMeaningfulString = (fieldLabel: string, min: number, max: number) =>
  z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length >= min, {
      message: `${fieldLabel} must be at least ${min} character${min === 1 ? "" : "s"}.`,
    })
    .refine((v) => v.length <= max, {
      message: `${fieldLabel} must be ${max} characters or fewer.`,
    })
    .refine((v) => hasMeaningfulText(v), {
      message: `${fieldLabel} must include readable letters or numbers.`,
    });

export const registerSchema = z.object({
  fullName: trimmedMeaningfulString("Full name", 2, 100),
  email: z
    .string()
    .transform((v) => v.trim().toLowerCase())
    .refine((v) => v.length > 0, { message: "Please enter your email address." })
    .refine((v) => v.length <= 160, { message: "Email address must be 160 characters or fewer." })
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
      message: "Please enter a valid email address (for example, name@company.com.au).",
    }),
  password: z
    .string()
    .refine((v) => v.length >= 8, {
      message: "Password must be at least 8 characters long.",
    })
    .refine((v) => v.length <= 128, {
      message: "Password must be 128 characters or fewer.",
    })
    .refine((v) => v.trim().length >= 8, {
      message: "Password cannot be spaces only.",
    }),
  primaryDiscipline: disciplineEnum,
});

export const loginSchema = z.object({
  email: z
    .string()
    .transform((v) => v.trim().toLowerCase())
    .refine((v) => v.length > 0, { message: "Please enter your email address." })
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
      message: "Please enter a valid email address.",
    }),
  password: z
    .string()
    .refine((v) => v.length > 0, { message: "Please enter your password." })
    .refine((v) => v.length <= 128, { message: "Password is too long." }),
});

export const authExchangeSchema = z.object({
  handoffCode: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length >= 32 && v.length <= 128, {
      message: "Invalid or incomplete handoff code.",
    })
    .refine((v) => !/\s/.test(v), {
      message: "Invalid or incomplete handoff code.",
    }),
});

export const profileUpdateSchema = z.object({
  primaryDiscipline: disciplineEnum.optional(),
  fullName: trimmedMeaningfulString("Full name", 2, 100).optional(),
});

export const clientRequestIdSchema = z
  .string()
  .transform((v) => v.trim())
  .refine((v) => v.length >= 8 && v.length <= 120, {
    message: "Missing request token. Please refresh and try again.",
  });

export const diagnosticSubmitSchema = z.object({
  answers: z.record(z.string(), z.string().min(1)),
  clientRequestId: clientRequestIdSchema,
});

export const lessonCompleteSchema = z.object({
  lessonSlug: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length >= 2 && v.length <= 120, {
      message: "Invalid lesson identifier.",
    }),
  disciplineSlug: disciplineEnum.optional(),
  clientRequestId: clientRequestIdSchema,
});

export const quizSubmitSchema = z.object({
  assessmentSlug: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length >= 2 && v.length <= 120, {
      message: "Invalid assessment identifier.",
    }),
  answers: z.record(z.string(), z.string().min(1)),
  clientRequestId: clientRequestIdSchema,
});

export const capstoneSubmitSchema = z.object({
  disciplineSlug: disciplineEnum,
  selectedTrapIds: z
    .array(z.string().min(1))
    .refine((arr) => arr.length === 3, {
      message: "Please select exactly 3 statements that you believe are planted traps.",
    }),
  reflectionSummary: trimmedMeaningfulString("Handover & redaction reflection", 15, 1000),
  clientRequestId: clientRequestIdSchema,
});

export const reliabilityLogSchema = z.object({
  projectReference: trimmedMeaningfulString("Redacted project or task reference", 3, 120),
  disciplineSlug: disciplineEnum,
  aiToolUsed: trimmedMeaningfulString("Approved AI tool used", 2, 100),
  taskSummary: trimmedMeaningfulString("How AI assisted the task", 15, 1200),
  dipSampleChecks: trimmedMeaningfulString("Dip-sampling & verification checks completed", 15, 1200),
  humanSignOffNotes: trimmedMeaningfulString("Qualified human sign-off decision & limitations", 10, 1200),
  confidenceRating: z.enum(["low", "moderate", "high"]),
  clientRequestId: clientRequestIdSchema,
});

export const issueCertificateSchema = z.object({
  badgeTier: z.enum(["practitioner", "practice_champion"]),
  disciplineSlug: disciplineEnum,
  clientRequestId: clientRequestIdSchema,
});

export const syncPayloadSchema = z.object({
  primaryDiscipline: disciplineEnum.optional(),
  syncDiscipline: z.boolean().optional(),
  diagnostic: diagnosticSubmitSchema.nullable().optional(),
  completedLessons: z.array(lessonCompleteSchema).max(60).optional(),
  quizzes: z.array(quizSubmitSchema).max(60).optional(),
  capstones: z.array(capstoneSubmitSchema).max(14).optional(),
  reliabilityLogs: z.array(reliabilityLogSchema).max(100).optional(),
  certificates: z.array(issueCertificateSchema).max(20).optional(),
});

export function formatZodErrors(error: z.ZodError): {
  message: string;
  fieldErrors: Record<string, string>;
} {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  const firstMessage = error.issues[0]?.message ?? "Please check the highlighted fields and try again.";
  return { message: firstMessage, fieldErrors };
}
