// What setup-page.yaml says, checked, so that a mistake in it ends the build and names the place
import { readFileSync } from "node:fs";
import { z } from "astro/zod";
import { parse } from "yaml";

const page = z.strictObject({
  path: z.string().regex(/^[a-z0-9/-]*$/),
  file: z.string().endsWith(".md"),
  title: z.string(),
  group: z.string().optional(),
});
const shape = z.strictObject({
  source: z.strictObject({ repository: z.string().regex(/^[\w.-]+\/[\w.-]+$/), ref: z.string() }),
  title: z.string(),
  description: z.string(),
  buttons: z.array(z.strictObject({ text: z.string(), link: z.url() })),
  footer: z.string(),
  pages: z.array(page).refine((all) => new Set(all.map((p) => p.path)).size === all.length, "two pages have the same path"),
});

export const setup = shape.parse(parse(readFileSync("setup-page.yaml", "utf8")));
export type Page = z.infer<typeof page>;

/** Where the files come from: a pull request is built with its own */
export const source = {
  repository: process.env.SOURCE_REPOSITORY || setup.source.repository,
  ref: process.env.SOURCE_REF || setup.source.ref,
};
export const raw = (file: string) => `https://raw.githubusercontent.com/${source.repository}/${source.ref}/${file}`;
