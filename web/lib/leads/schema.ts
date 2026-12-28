import { z } from "zod";

const oneLine = (max: number) => z.string().trim().max(max).regex(/^[^\r\n]*$/);

export const leadSchema = z.object({
  type: z.enum(["project", "question"]),
  name: oneLine(120).min(1),
  email: z.string().trim().max(254).pipe(z.email()),
  company: oneLine(160).transform((value) => value || null),
  message: z.string().trim().min(1).max(5000),
  language: z.enum(["en", "hu"]),
});

export type NewLead = z.infer<typeof leadSchema>;

/** The hidden field that only spam programs fill in. */
export const TRAP_FIELD = "website";
