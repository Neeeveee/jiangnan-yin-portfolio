const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
for (const page of ["project-five.html", "project-pets.html", "project-sanitation.html", "project-four.html", "project-earmura.html"]) {
  test(`${page}: contents and primary navigation remain separate`, () => {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    assert.match(html, /<header[^>]*data-site-nav/);
    // The reading grid must load separately after the shared project stylesheet.
    const commonStyle = html.search(/styles\.css(?:\?[^" ]*)?"/);
    const railStyle = html.search(/case-navigation\.css(?:\?[^" ]*)?"/);
    assert.ok(commonStyle >= 0 && railStyle > commonStyle, "missing or misordered reading grid stylesheet");

    const nav = html.match(/<nav[^>]*id="case-study-navigation"[^>]*>[\s\S]*?<\/nav>/);
    assert.ok(nav);
    assert.match(nav[0], /class="[^"]*case-study-nav"/);
    assert.match(html, /aria-controls="case-study-navigation"/);
    for (const [, id] of nav[0].matchAll(/href="#([^"]+)"/g)) {
      assert.ok(html.includes(`id="${id}"`), `missing section ${id}`);
    }
  });
}

test("the standalone rail stylesheet reserves a real desktop column", () => {
  const css = fs.readFileSync(path.join(root, "case-navigation.css"), "utf8");
  assert.match(css, /--case-rail-width:\s*clamp\(176px, 15\.5vw, 224px\)/);
  assert.match(css, /font-size:\s*15px/);
  assert.match(css, /margin-left:\s*var\(--case-content-start\)/);
  assert.match(css, /width:\s*var\(--case-content-width\)/);
});
