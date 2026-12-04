import { z } from "zod";

export const createSubmissionSchema = z.object({
  rawText: z
    .string()
    .trim()
    .min(2, "शब्द या गाली का नाम कम से कम 2 अक्षर का होना चाहिए")
    .max(80, "शब्द 80 अक्षरों से कम रखें"),
  transliteration: z.string().trim().max(80).optional(),
  meaning: z.string().trim().max(240).optional(),
  usageContext: z.string().trim().max(240).optional(),
  languageSlug: z.string().default("hindi"),
  categorySlug: z.string().default("humorous-slang"),
  stateSlug: z.string().min(1, "राज्य चुनें"),
  citySlug: z.string().min(1, "शहर चुनें"),
});

export type CreateSubmissionInput = z.infer<typeof createSubmissionSchema>;

export const castVoteSchema = z.object({
  termId: z.string().min(1),
  regionSlug: z.string().min(1).default("all"),
  voteType: z.enum(["UPVOTE", "DOWNVOTE", "CONFIRM_REGION"]).default("UPVOTE"),
});

export type CastVoteInput = z.infer<typeof castVoteSchema>;

export const leaderboardQuerySchema = z.object({
  track: z.enum(["most-voted", "most-submitted", "rising"]).default("most-voted"),
  state: z.string().default("all"),
  city: z.string().default("all"),
  language: z.string().default("all"),
  q: z.string().trim().default(""),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(700).default(60),
});
