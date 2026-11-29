import { z } from "zod";
import { CATEGORIES, DIFFICULTIES, STATUSES } from "../../config/taxonomy.ts";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isCalendarDate = (value: string): boolean => {
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
};

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "use the YYYY-MM-DD format")
  .refine(isCalendarDate, "not a real calendar date");

const httpsUrl = z.url({ protocol: /^https$/, error: "must be an https URL" });

const baseShape = {
  title: z.string().min(4).max(110),
  slug: z.string().regex(SLUG, "use lower-case words separated by hyphens"),
  description: z.string().min(30).max(240),
  publishedAt: isoDate,
  updatedAt: isoDate.optional(),
  author: z.string().min(2),
  category: z.enum(CATEGORIES),
  tags: z.array(z.string().regex(SLUG)).min(1).max(8),
  status: z.enum(STATUSES),
  difficulty: z.enum(DIFFICULTIES),
  featured: z.boolean().default(false),
  demonstration: z.boolean(),
  draft: z.boolean().default(false),
  cover: z
    .string()
    .regex(/^\/images\/[\w./-]+$/, "must be a path under /images/")
    .optional(),
  coverAlt: z.string().min(8).optional(),
  technologies: z.array(z.string().min(1)).default([]),
  repositoryUrl: httpsUrl.optional(),
  references: z
    .array(z.strictObject({ title: z.string().min(4), url: httpsUrl }))
    .default([]),
  related: z.array(z.string().regex(/^[a-z]+\/[a-z0-9-]+$/)).default([]),
  readingMinutes: z.int().positive().optional(),
};

const projectShape = {
  problem: z.string().min(30),
  architecture: z.string().min(30),
  objectives: z.array(z.string().min(8)).min(1),
};

type Dated = {
  publishedAt: string;
  updatedAt?: string | undefined;
  cover?: string | undefined;
  coverAlt?: string | undefined;
};

function crossChecks(value: Dated, context: z.RefinementCtx): void {
  if (value.updatedAt && value.updatedAt < value.publishedAt) {
    context.addIssue({
      code: "custom",
      path: ["updatedAt"],
      message: "cannot be earlier than publishedAt",
    });
  }
  if (value.cover && !value.coverAlt) {
    context.addIssue({
      code: "custom",
      path: ["coverAlt"],
      message: "is required when a cover is set",
    });
  }
}

export const documentSchema = z.strictObject(baseShape).superRefine(crossChecks);

export const projectSchema = z
  .strictObject({ ...baseShape, ...projectShape })
  .superRefine(crossChecks);

export type BaseFrontmatter = z.infer<typeof documentSchema>;
export type ProjectFields = {
  [Key in keyof typeof projectShape]: z.infer<(typeof projectShape)[Key]>;
};
