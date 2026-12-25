/* 根据 assets/data.js 重新生成 rss.xml
 * 用法：node scripts/gen-rss.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "assets/data.js"), "utf8"), ctx);
const { SITE, POSTS } = ctx.window;

const x = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
}[c]));
const base = (SITE.siteUrl || "").replace(/\/$/, "");

const items = POSTS.slice()
  .sort((a, b) => b.date.localeCompare(a.date))
  .map((p) => {
    const link = `${base}/#/post/${encodeURIComponent(p.slug)}`;
    const d = new Date(p.date + "T00:00:00+08:00");
    return `    <item>
      <title>${x(p.title)}</title>
      <link>${x(link)}</link>
      <guid isPermaLink="true">${x(link)}</guid>
      <pubDate>${d.toUTCString()}</pubDate>
      <description>${x(p.excerpt)}</description>
${(p.tags || []).map((t) => `      <category>${x(t)}</category>`).join("\n")}
    </item>`;
  }).join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${x(SITE.siteTitle)}</title>
    <link>${x(base)}</link>
    <description>${x(SITE.description)}</description>
    <language>${x(SITE.lang)}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;

fs.writeFileSync(path.join(root, "rss.xml"), xml, "utf8");
console.log(`已生成 rss.xml，共 ${POSTS.length} 篇文章`);
