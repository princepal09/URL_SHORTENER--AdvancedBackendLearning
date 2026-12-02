import { z } from "zod";

export const linkSchema = z.object({
  originalUrl: z
    .string()
    .trim()
    .pipe(
      z.url({
        protocol: /^https?$/,
        error: "Enter a complete http:// or https:// URL.",
      }),
    ),
});

export type LinkInput = z.infer<typeof linkSchema>;
