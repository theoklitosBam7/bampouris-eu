import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

import { isSafeRouteSegment } from "@/utils/route-segments";

const difficultySchema = z.enum(["Advanced", "Beginner", "Intermediate"]);
const lessonStatusSchema = z.enum(["planned", "published"]);
const courseReferenceKindSchema = z.enum([
  "glossary",
  "further-reading",
  "phrasebook",
]);
const routeSegmentSchema = z.string().refine(isSafeRouteSegment, {
  message:
    "Use a lower-case route segment with letters, numbers, and single hyphens. Reserved route segments are not allowed.",
});

const sourceLinkSchema = z.object({
  href: z
    .url()
    .refine(
      (href) => ["http:", "https:"].includes(new URL(href).protocol),
      "Learner-facing links must use HTTP or HTTPS.",
    ),
  label: z.string(),
});

const sourceDocumentSchema = z
  .string()
  .min(1)
  .refine((document) => {
    const normalizedDocument = document.replaceAll("\\", "/");
    const segments = normalizedDocument.split("/");

    return (
      !normalizedDocument.startsWith("/") &&
      !/^[A-Za-z]:\//.test(normalizedDocument) &&
      !segments.includes("..") &&
      !segments.some((segment) =>
        /^(?:notes(?:\.md)?|learning-records?)$/i.test(segment),
      )
    );
  }, "Authoring source documents must be relative public-source paths, not private records or absolute paths.");

const sourceTraceabilitySchema = z.object({
  course: z.string(),
  document: sourceDocumentSchema,
  importedAt: z.coerce.date(),
});

// A planned lesson has no lesson file yet, so its course entry carries the summary.
const plannedLessonEntrySchema = z.object({
  description: z.string(),
  difficulty: difficultySchema,
  durationMinutes: z.number().int().positive(),
  lessonNumber: z.number().int().positive(),
  section: z.string().optional(),
  slug: routeSegmentSchema,
  status: z.literal("planned"),
  title: z.string(),
  topics: z.array(z.string()).min(1),
});

// A published lesson's summary comes from its lesson file. Strict, so a copied field fails the build.
const publishedLessonEntrySchema = z.strictObject({
  lessonNumber: z.number().int().positive(),
  section: z.string().optional(),
  slug: routeSegmentSchema,
  status: z.literal("published"),
});

const lessonEntrySchema = z.discriminatedUnion("status", [
  plannedLessonEntrySchema,
  publishedLessonEntrySchema,
]);

// Strict, because the site calculates the duration of a published lesson.
const lessonMetadataSchema = z.strictObject({
  aiAssistanceDisclosure: z.string(),
  comparison: reference("comparisons").optional(),
  course: routeSegmentSchema,
  description: z.string(),
  difficulty: difficultySchema,
  lessonNumber: z.number().int().positive(),
  slug: routeSegmentSchema,
  objectives: z.array(z.string()).min(1),
  prerequisites: z.array(z.string()),
  publicationDate: z.coerce.date(),
  learnerSources: z.array(sourceLinkSchema).min(1),
  // Only for content adapted from a source outside this repository
  authoringSource: sourceTraceabilitySchema.optional(),
  status: lessonStatusSchema,
  title: z.string(),
  topics: z.array(z.string()).min(1),
  updatedDate: z.coerce.date(),
});

const courseSchema = z.object({
  aiAssistanceDisclosure: z.string(),
  description: z.string(),
  difficulty: difficultySchema,
  featuredComparison: reference("comparisons").optional(),
  objectives: z.array(z.string()).min(1),
  plannedLessons: z.array(lessonEntrySchema).min(1),
  prerequisites: z.array(z.string()),
  publicationDate: z.coerce.date(),
  slug: routeSegmentSchema,
  // Only for content adapted from a source outside this repository
  authoringSource: sourceTraceabilitySchema.optional(),
  learnerSources: z.array(sourceLinkSchema).min(1),
  title: z.string(),
  topics: z.array(z.string()).min(1),
  updatedDate: z.coerce.date(),
});

const courseReferenceSchema = z.object({
  course: routeSegmentSchema,
  description: z.string(),
  eyebrow: z.string(),
  kind: courseReferenceKindSchema,
  title: z.string(),
});

// One note for each line of Blood that is not blank, in the same order.
const comparisonNoteSchema = z.object({
  text: z.string(),
  title: z.string(),
  // Empty when TypeScript has no counterpart.
  typescriptLines: z.array(z.number().int().positive()),
});

const comparisonExampleSchema = z.object({
  blood: z.string(),
  cases: z
    .array(
      z.object({ code: z.string(), label: z.string(), result: z.string() }),
    )
    .optional(),
  text: z.string(),
  title: z.string(),
  typescript: z.string().optional(),
});

// The programs live in programs/<course>/. src/utils/comparisons.ts reads them.
const comparisonSchema = z.strictObject({
  // A file in blood/, without its extension, such as guide/buy
  blood: z.string(),
  examples: z.array(comparisonExampleSchema),
  mistake: z.strictObject({
    caught: z.enum(["blood", "both", "neither", "typescript"]),
    // The name of the files in mistakes/
    program: z.string(),
    title: z.string(),
    typescriptOutput: z.string(),
    why: z.string(),
  }),
  notes: z.array(comparisonNoteSchema).min(1),
  question: z.object({
    answer: z.number().int().nonnegative(),
    explain: z.string(),
    options: z.array(z.string()).min(2),
    question: z.string(),
  }),
  realProgram: z
    .object({
      blood: z.string(),
      sources: z.array(sourceLinkSchema).min(1),
      text: z.string(),
      typescript: z.string(),
    })
    .optional(),
  // The slug of another lesson in the same course
  related: routeSegmentSchema.optional(),
  // A file in typescript/, without its extension
  typescript: z.string(),
  video: z.object({ href: z.url(), time: z.string() }).optional(),
});

const blog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/blog" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      heroImage: image().optional(),
      relatedLessons: z
        .array(
          z.object({
            course: routeSegmentSchema,
            slug: routeSegmentSchema,
          }),
        )
        .optional(),
      tags: z.array(z.string()).optional(),
    }),
});

const courses = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/courses" }),
  schema: courseSchema,
});

const lessons = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.{md,mdx}",
    base: "./src/content/lessons",
    generateId: ({ entry }) => entry,
  }),
  schema: lessonMetadataSchema,
});

const courseReferences = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.{md,mdx}",
    base: "./src/content/course-references",
  }),
  schema: courseReferenceSchema,
});

const comparisons = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/comparisons" }),
  schema: comparisonSchema,
});

export const collections = {
  blog,
  comparisons,
  courseReferences,
  courses,
  lessons,
};
