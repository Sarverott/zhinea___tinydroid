import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { raw, setup } from "./lib/setup";

const pages = defineCollection({
  loader: {
    name: "raw-markdown",
    load: async ({ store, renderMarkdown, generateDigest }) => {
      const all = await Promise.all(
        setup.pages.map(async (page) => {
          const url = raw(page.file);
          const answer = await fetch(url, { signal: AbortSignal.timeout(30_000) });
          if (!answer.ok) throw new Error(`${url}: ${answer.status}. Is the file named rightly in setup-page.yaml?`);
          const body = await answer.text();
          return { id: page.path || "index", data: page, body, digest: generateDigest(body), rendered: await renderMarkdown(body) };
        }),
      );
      store.clear();
      for (const entry of all) store.set(entry);
    },
  },
  schema: z.object({ path: z.string(), file: z.string(), title: z.string(), group: z.string().optional() }),
});

export const collections = { pages };
