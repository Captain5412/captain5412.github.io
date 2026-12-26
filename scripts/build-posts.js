/* ============================================================
 * 扫描 posts 下的 md、works 下的 md 与 novels 子文件夹中的章节 md，自动生成：
 *   posts/index.json  / assets/posts-index.js  / assets/posts-content.js
 *   works/index.json  / assets/works-index.js  / assets/works-content.js
 *   novels/index.json / assets/novels-index.js / assets/novels-content.js
 *   rss.xml
 *
 * 用法：node scripts/build-posts.js
 * GitHub Actions 会在每次推送 Markdown 后自动执行本脚本
 * ============================================================ */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const COVERS = ["mint", "amber", "indigo", "rose", "slate", "sky"];

function parseScalar(raw) {
  const s = String(raw == null ? "" : raw).trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    const inner = s.slice(1, -1);
    if (s.startsWith('"')) {
      try { return JSON.parse(s); } catch (_) { return inner; }
    }
    return inner.replace(/''/g, "'");
  }
  return s;
}

function parseFrontMatter(raw) {
  const text = raw.replace(/^\uFEFF/, "");
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text.trim() };
  const data = {};
  let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const listItem = line.match(/^\s*-\s+(.*)$/);
    if (listItem && key) {
      if (!Array.isArray(data[key])) data[key] = [];
      data[key].push(parseScalar(listItem[1]));
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    key = kv[1].toLowerCase();
    const val = kv[2].trim();
    if (!val) {
      data[key] = [];
    } else if (val.startsWith("[") && val.endsWith("]")) {
      data[key] = val.slice(1, -1).split(",").map(parseScalar).filter(Boolean);
    } else {
      data[key] = parseScalar(val);
    }
  }
  return { data, body: m[2].trim() };
}

function readingMinutes(md) {
  const plain = String(md || "").replace(/```[\s\S]*?```/g, "").replace(/[#*`>\[\]\-|]/g, "");
  return Math.max(1, Math.round(plain.length / 320));
}

function toTags(v) {
  return Array.isArray(v) ? v : (v ? [v] : []);
}

function scanMarkdown(dirName, kind) {
  const dir = path.join(root, dirName);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const files = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".md")).sort();
  const index = [];
  const contents = {};

  files.forEach((file, i) => {
    const full = path.join(dir, file);
    const raw = fs.readFileSync(full, "utf8");
    const { data, body } = parseFrontMatter(raw);
    contents[file] = body;
    const stat = fs.statSync(full);
    const baseName = file.replace(/\.md$/i, "");
    const common = {
      slug: String(data.slug || baseName).trim(),
      title: String(data.title || baseName),
      cover: COVERS.includes(data.cover) ? data.cover : COVERS[i % COVERS.length],
      tags: toTags(data.tags),
      file
    };
    if (kind === "work") {
      index.push({
        ...common,
        role: String(data.role || "作品"),
        type: data.type === "texture" ? "texture" : "game",
        image: String(data.image || ""),
        order: Number.isFinite(Number(data.order)) ? Number(data.order) : 999,
        date: data.date ? String(data.date).slice(0, 10) : "",
        minutes: readingMinutes(body)
      });
    } else {
      index.push({
        ...common,
        date: String(data.date || stat.mtime.toISOString().slice(0, 10)).slice(0, 10),
        excerpt: String(data.excerpt || body.replace(/[#*`>\[\]\n]/g, " ").trim().slice(0, 90)),
        minutes: readingMinutes(body)
      });
    }
  });

  if (kind === "post") {
    index.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  } else {
    // 作品按 order 升序展示，缺省按文件名排序
    index.sort((a, b) => a.order - b.order || a.file.localeCompare(b.file, "zh-CN"));
  }
  return { index, contents };
}

function scanNovels() {
  const dir = path.join(root, "novels");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const folders = fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
  const index = [];
  const contents = {};

  folders.forEach((folder, i) => {
    const folderPath = path.join(dir, folder.name);
    const metaPath = path.join(folderPath, "_meta.md");
    const meta = fs.existsSync(metaPath)
      ? parseFrontMatter(fs.readFileSync(metaPath, "utf8"))
      : { data: {}, body: "" };
    const metaFile = `${folder.name}/_meta.md`;
    if (meta.body) contents[metaFile] = meta.body;

    const files = fs.readdirSync(folderPath)
      .filter((f) => f.toLowerCase().endsWith(".md") && !f.startsWith("_"))
      .sort((a, b) => a.localeCompare(b, "zh-CN"));

    const chapters = files.map((file, ci) => {
      const full = path.join(folderPath, file);
      const { data, body } = parseFrontMatter(fs.readFileSync(full, "utf8"));
      const stat = fs.statSync(full);
      const key = `${folder.name}/${file}`;
      const baseName = file.replace(/\.md$/i, "");
      contents[key] = body;
      return {
        slug: String(data.slug || baseName).trim(),
        title: String(data.title || baseName.replace(/^\d+[-_.\s]*/, "")),
        date: data.date ? String(data.date).slice(0, 10) : stat.mtime.toISOString().slice(0, 10),
        file: key,
        minutes: readingMinutes(body),
        words: body.replace(/\s/g, "").length,
        order: Number.isFinite(Number(data.order)) ? Number(data.order) : ci + 1
      };
    }).sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug, "zh-CN"));

    const firstLine = (chapters[0] ? chapters[0].title : "");
    index.push({
      slug: String(meta.data.slug || folder.name).trim(),
      title: String(meta.data.title || folder.name),
      summary: String(meta.data.summary || meta.data.excerpt || (chapters[0] ? `共 ${chapters.length} 章，从「${firstLine}」开始。` : "暂无章节")),
      status: String(meta.data.status || "连载中"),
      cover: COVERS.includes(meta.data.cover) ? meta.data.cover : COVERS[i % COVERS.length],
      image: String(meta.data.image || ""),
      tags: toTags(meta.data.tags),
      order: Number.isFinite(Number(meta.data.order)) ? Number(meta.data.order) : 999,
      metaFile: meta.body ? metaFile : "",
      chapters
    });
  });

  index.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug, "zh-CN"));
  return { index, contents };
}

function writeBundle(dirName, kind, index, contents, outName) {
  const out = outName || `${kind}s`;
  const varIndex = kind === "work" ? "WORK_INDEX" : (kind === "novel" ? "NOVEL_INDEX" : "POST_INDEX");
  const varContent = kind === "work" ? "WORK_CONTENT" : (kind === "novel" ? "NOVEL_CONTENT" : "POST_CONTENT");
  fs.writeFileSync(path.join(root, dirName, "index.json"), JSON.stringify(index, null, 2) + "\n", "utf8");
  fs.writeFileSync(
    path.join(root, "assets", `${out}-index.js`),
    `/* 由 scripts/build-posts.js 自动生成，请勿手动编辑 */\nwindow.${varIndex} = ` + JSON.stringify(index, null, 2) + ";\n",
    "utf8"
  );
  fs.writeFileSync(
    path.join(root, "assets", `${out}-content.js`),
    `/* 由 scripts/build-posts.js 自动生成，请勿手动编辑 */\nwindow.${varContent} = ` + JSON.stringify(contents, null, 2) + ";\n",
    "utf8"
  );
}

function xmlEscape(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  }[c]));
}

function main() {
  const posts = scanMarkdown("posts", "post");
  const works = scanMarkdown("works", "work");
  const novels = scanNovels();
  writeBundle("posts", "post", posts.index, posts.contents);
  writeBundle("works", "work", works.index, works.contents);
  writeBundle("novels", "novel", novels.index, novels.contents, "novels");

  // rss.xml：仅订阅文章
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, "assets/data.js"), "utf8"), ctx);
  const SITE = ctx.window.SITE || {};
  const base = (SITE.siteUrl || "").replace(/\/$/, "");
  const items = posts.index.map((p) => {
    const link = `${base}/#/post/${encodeURIComponent(p.slug)}`;
    const d = new Date(p.date + "T00:00:00+08:00");
    return `    <item>
      <title>${xmlEscape(p.title)}</title>
      <link>${xmlEscape(link)}</link>
      <guid isPermaLink="true">${xmlEscape(link)}</guid>
      <pubDate>${d.toUTCString()}</pubDate>
      <description>${xmlEscape(p.excerpt)}</description>
${p.tags.map((t) => `      <category>${xmlEscape(t)}</category>`).join("\n")}
    </item>`;
  }).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${xmlEscape(SITE.siteTitle)}</title>
    <link>${xmlEscape(base)}</link>
    <description>${xmlEscape(SITE.description)}</description>
    <language>${xmlEscape(SITE.lang || "zh-CN")}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  fs.writeFileSync(path.join(root, "rss.xml"), xml, "utf8");

  const chapterCount = novels.index.reduce((n, b) => n + b.chapters.length, 0);
  console.log(`已扫描 ${posts.index.length} 篇文章 + ${works.index.length} 件作品 + ${novels.index.length} 本小说（${chapterCount} 章），索引、正文包与 RSS 已更新。`);
}

main();
