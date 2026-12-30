// Markdown that was written for GitHub, made ready for the website: links between the files lead to the pages here, and to GitHub if a file has no page.
import { posix } from "node:path";

type Where = {
  /** the file that the text comes from, seen from the top of the repository */
  file: string;
  /** file -> address of its page */
  pages: Map<string, string>;
  /** file -> address of a picture */
  pictures: Map<string, string>;
  /** where files without a page are shown */
  repository: string;
};

const outside = (link: string) => /^[a-z][a-z0-9+.-]*:|^\/\//i.test(link);

export function link(to: string, w: Where): string {
  if (outside(to) || to.startsWith("#")) return to;
  const [path = "", anchor] = to.split("#");
  const file = posix.normalize(posix.join(posix.dirname(w.file), path));
  const page = w.pages.get(file);
  return (page ?? `${w.repository}/${path.endsWith("/") ? "tree" : "blob"}/main/${file}`) + (anchor ? `#${anchor}` : "");
}

export function ready(html: string, w: Where): string {
  return (
    html
      // pictures from other sites (badges) would tell those who reads this page
      .replace(/<img\b[^>]*?\bsrc="([^"]*)"[^>]*>/g, (all, src: string) => {
        const own = outside(src) ? undefined : w.pictures.get(posix.normalize(posix.join(posix.dirname(w.file), src)));
        return own ? all.replace(`src="${src}"`, `src="${own}"`) : "";
      })
      .replace(/<a\b[^>]*>\s*<\/a>/g, "")
      .replace(/<p\b[^>]*>\s*<\/p>/g, "")
      .replace(/(<a\b[^>]*?\bhref=")([^"]*)"/g, (_, before: string, to: string) => `${before}${link(to, w)}"`)
      // > [!WARNING]
      .replace(/<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*([\s\S]*?)<\/blockquote>/g, (_, kind: string, text: string) => {
        const color = { NOTE: "info", TIP: "success", IMPORTANT: "link", WARNING: "warning", CAUTION: "danger" }[kind];
        return `<div class="message is-${color}"><div class="message-body"><p>${text}</div></div>`;
      })
      .replace(/<table>/g, '<div class="table-container"><table class="table">')
      .replace(/<\/table>/g, "</table></div>")
  );
}
