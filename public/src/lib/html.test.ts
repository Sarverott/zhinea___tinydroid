import { expect, test } from "bun:test";
import { link, ready } from "./html";

const w = {
  file: "docs/usage.md",
  pages: new Map([["docs/building.md", "/tinydroid/building/"]]),
  pictures: new Map([["assets/banner.svg", "/tinydroid/banner.svg"]]),
  repository: "https://github.com/zhinea/tinydroid",
};

test("links lead to pages here, or to GitHub", () => {
  expect(link("building.md#windows", w)).toBe("/tinydroid/building/#windows");
  expect(link("../LICENSE", w)).toBe("https://github.com/zhinea/tinydroid/blob/main/LICENSE");
  expect(link("releases/", w)).toBe("https://github.com/zhinea/tinydroid/tree/main/docs/releases/");
  expect(link("#adb", w)).toBe("#adb");
  expect(link("https://f-droid.org", w)).toBe("https://f-droid.org");
  expect(link("mailto:a@example.org", w)).toBe("mailto:a@example.org");
});
test("only pictures of the repository are shown", () => {
  expect(ready('<p><img src="../assets/banner.svg" alt="x"></p>', w)).toBe('<p><img src="/tinydroid/banner.svg" alt="x"></p>');
  expect(ready('<p><a href="LICENSE"><img src="https://img.shields.io/x" alt="y"></a></p>', w)).toBe("");
});
test("a warning is a box", () => {
  expect(ready("<blockquote>\n<p>[!WARNING]\nCareful</p>\n</blockquote>", w)).toBe('<div class="message is-warning"><div class="message-body"><p>Careful</p>\n</div></div>');
});
