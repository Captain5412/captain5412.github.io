/* ============================================================
 * 博客交互逻辑 —— 原生 JavaScript，无外部依赖
 * ============================================================ */
(function () {
  "use strict";

  const SITE = window.SITE || {};
  // 文章、作品与小说索引由 scripts/build-posts.js 从 Markdown 文件夹自动生成
  const POSTS = Array.isArray(window.POST_INDEX) ? window.POST_INDEX.slice() : (window.POSTS || []).slice();
  const WORKS = Array.isArray(window.WORK_INDEX) ? window.WORK_INDEX.slice() : [];
  const NOVELS = Array.isArray(window.NOVEL_INDEX) ? window.NOVEL_INDEX.slice() : [];
  const bodyCache = new Map();
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const state = { tag: "全部", query: "", sort: "new", currentPost: null, postToken: 0 };
  let toastTimer = null;

  /* ---------------- 工具 ---------------- */
  function icon(name, cls = "") {
    return `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  }
  function formatDate(str) {
    const d = new Date(str + "T00:00:00");
    if (isNaN(d)) return str;
    return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;
  }
  function readingMinutes(md) {
    const plain = String(md || "").replace(/```[\s\S]*?```/g, "").replace(/[#*`>\[\]\-|]/g, "");
    return Math.max(1, Math.round(plain.length / 320));
  }
  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* ---------------- 站点基础信息 ---------------- */
  function initSite() {
    document.title = SITE.siteTitle || "个人博客";
    document.documentElement.lang = SITE.lang || "zh-CN";
    const meta = $('meta[name="description"]');
    if (meta && SITE.description) meta.content = SITE.description;
    const ogTitle = $('meta[property="og:title"]');
    if (ogTitle && SITE.siteTitle) ogTitle.content = SITE.siteTitle;
    const ogDesc = $('meta[property="og:description"]');
    if (ogDesc && SITE.tagline) ogDesc.content = SITE.tagline;

    const mark = SITE.name ? SITE.name.trim().charAt(0) : "星";
    $("#brandMark").textContent = mark;
    $("#footerMark").textContent = mark;
    $("#aboutName").textContent = SITE.name || "星零大队长";
    $("#aboutEnglish").textContent = SITE.englishName || "";
    $("#brandName").textContent = SITE.name || "星零大队长";
    $("#footerName").textContent = SITE.name || "星零大队长";
    $("#heroName").textContent = SITE.shortName || SITE.name || "星零大队长";
    $("#heroStatus").textContent = SITE.status || "持续创作中";
    $("#heroRole").textContent = SITE.role || "";
    $("#heroTagline").textContent = SITE.tagline || "";
    $("#heroIntro").textContent = SITE.heroIntro || "";
    $("#heroEnglish").textContent = SITE.englishName || "";
    $("#heroAliases").textContent = (SITE.aliases || []).join(" / ");
    $("#footerYear").textContent = new Date().getFullYear();

    if (SITE.github) $("#headerGithub").href = SITE.github;
    const statusLink = $("#heroStatusLink");
    if (statusLink) {
      if (SITE.studio) statusLink.href = SITE.studio;
      else statusLink.removeAttribute("href");
    }

    const years = Math.max(1, new Date().getFullYear() - (Number(SITE.since) || new Date().getFullYear()) + 1);
    $("#statPosts").textContent = POSTS.length;
    $("#statWorks").textContent = WORKS.length;
    $("#statProjects").textContent = (SITE.projects || []).length;
    $("#statYears").textContent = years;

    // 作品与纹理包（来自 works/*.md）
    const games = WORKS.filter((w) => w.type !== "texture");
    const textures = WORKS.filter((w) => w.type === "texture");
    $("#worksCountBadge").textContent = `共 ${WORKS.length} 项`;
    const workUrl = (w) => `#/work/${encodeURIComponent(w.slug)}`;
    $("#gameWorksGrid").innerHTML = games.map((w, i) => `
      <a class="work-card reveal" href="${workUrl(w)}" aria-label="查看作品：${esc(w.title)}">
        ${w.image ? `<img class="work-thumb" src="${esc(w.image)}" alt="">` : `<span class="work-index">${String(i + 1).padStart(2, "0")}</span>`}
        <div class="work-info">
          <h4 class="work-name">${esc(w.title)}</h4>
          <span class="work-role">${esc(w.role)}</span>
        </div>
      </a>`).join("");
    $("#textureWorksGrid").innerHTML = textures.map((w) => `
      <a class="texture-card reveal" href="${workUrl(w)}" aria-label="查看纹理包：${esc(w.title)}">
        ${w.image ? `<img class="work-thumb" src="${esc(w.image)}" alt="">` : `<span class="texture-icon" aria-hidden="true">▦</span>`}
        <div>
          <strong>${esc(w.title)}</strong>
          <small>${esc(w.role)}</small>
        </div>
      </a>`).join("");

    // 小说（来自 novels/<小说>/ 文件夹）
    $("#novelsCountBadge").textContent = `共 ${NOVELS.length} 本`;
    $("#novelGrid").innerHTML = NOVELS.map((n) => {
      const words = (n.chapters || []).reduce((s, c) => s + (c.words || 0), 0);
      return `<a class="novel-card reveal" href="#/novel/${encodeURIComponent(n.slug)}" aria-label="查看小说：${esc(n.title)}">
        <div class="novel-cover cover-${esc(n.cover || "indigo")}">
          ${n.image ? `<img class="novel-cover-img" src="${esc(n.image)}" alt="">` : `<span class="novel-cover-mark">${esc((n.title || "小").charAt(0))}</span>`}
          <span class="novel-status">${esc(n.status || "连载中")}</span>
        </div>
        <div class="novel-body">
          <h3>${esc(n.title)}</h3>
          <p>${esc(n.summary || "")}</p>
          <div class="novel-foot">
            <span>${(n.chapters || []).length} 章 · 约 ${words} 字</span>
            <span class="novel-enter">查看目录 ${icon("arrow")}</span>
          </div>
        </div>
      </a>`;
    }).join("") || `<div class="empty-state"><p>还没有小说。在 novels/ 下新建文件夹并放入 .md 章节，就会自动出现在这里。</p></div>`;

    // 关于我
    $("#aboutIntro").innerHTML = (SITE.about?.intro || []).map((p) => `<p>${esc(p)}</p>`).join("");
    $("#skillList").innerHTML = (SITE.about?.skills || []).map((s) => `<span>${esc(s)}</span>`).join("");
    $("#timeline").innerHTML = (SITE.about?.timeline || []).map((t) => `
      <div class="timeline-item">
        <span class="timeline-year">${esc(t.year)}</span>
        <h3>${esc(t.title)}</h3>
        <p>${esc(t.desc)}</p>
      </div>`).join("");

    // 项目
    $("#projectGrid").innerHTML = (SITE.projects || []).map((p) => {
      const accent = ["mint", "amber", "indigo"].includes(p.accent) ? p.accent : "mint";
      return `<div class="project-card reveal">
        <div class="project-icon ${accent}">${p.logo ? `<img class="ctn-logo project-logo" src="${esc(p.logo)}" alt="" width="28" height="28">` : esc((p.name || "P").charAt(0))}</div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="project-foot">
          <div class="project-tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          ${p.url ? `<a class="project-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">查看 ${icon("arrow")}</a>` : ""}
        </div>
      </div>`;
    }).join("");

    // 联系与友情链接
    const socials = SITE.socials || [];
    const bilibili = SITE.bilibili || (socials.find((s) => s.icon === "bilibili") || {}).url;
    $("#contactActions").innerHTML = `
      ${bilibili ? `<a class="btn btn-primary" href="${esc(bilibili)}" target="_blank" rel="noopener noreferrer">${icon("bilibili")} 哔哩哔哩</a>` : ""}
      ${SITE.studio ? `<a class="btn btn-ghost" href="${esc(SITE.studio)}" target="_blank" rel="noopener noreferrer">${SITE.studioLogo ? `<img class="ctn-logo btn-logo" src="${esc(SITE.studioLogo)}" alt="" width="17" height="17">` : icon("studio")} 星屹工作室</a>` : ""}
      ${SITE.email ? `<a class="btn btn-ghost" href="mailto:${esc(SITE.email)}">${icon("mail")} 给我写信</a>` : ""}
      ${SITE.github ? `<a class="btn btn-ghost" href="${esc(SITE.github)}" target="_blank" rel="noopener noreferrer">${icon("github")} GitHub</a>` : ""}
      ${socials.some((s) => s.icon === "rss") ? `<a class="btn btn-ghost" href="rss.xml">${icon("rss")} RSS 订阅</a>` : ""}
    `;
    $("#friendLinks").innerHTML = (SITE.friendLinks || []).map((l) => `
      <a class="friend-link" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">
        ${l.logo ? `<img class="ctn-logo friend-logo" src="${esc(l.logo)}" alt="" width="18" height="18">` : ""}
        <span><strong>${esc(l.name)}</strong><small>${esc(l.desc || "")}</small></span>
      </a>`).join("");

    $("#footerSocials").innerHTML = socials.map((s) => `
      <a class="footer-social" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.label)}" aria-label="${esc(s.label)}">${s.logo ? `<img class="ctn-logo footer-social-logo" src="${esc(s.logo)}" alt="" width="18" height="18">` : icon(s.icon || "arrow")}</a>
    `).join("");
  }

  /* ---------------- 主题 ---------------- */
  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem("blog-theme"); } catch (_) {}
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = saved || (prefersDark ? "dark" : "light");
    $("#themeBtn").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("blog-theme", next); } catch (_) {}
      showToast(next === "dark" ? "已切换到深色模式" : "已切换到浅色模式");
    });
  }

  /* ---------------- 文章列表 ---------------- */
  function renderTags() {
    const tags = ["全部", ...new Set(POSTS.flatMap((p) => p.tags || []))];
    $("#tagFilter").innerHTML = tags.map((t) => `
      <button class="tag-chip ${state.tag === t ? "active" : ""}" type="button" data-tag="${esc(t)}">${esc(t)}</button>
    `).join("");
  }
  async function loadBody(kind, item) {
    const key = kind + ":" + item.file;
    if (bodyCache.has(key)) return bodyCache.get(key);
    if (typeof item.content === "string") {
      bodyCache.set(key, item.content);
      return item.content;
    }
    const packed = kind === "work" ? window.WORK_CONTENT : (kind === "novel" ? window.NOVEL_CONTENT : window.POST_CONTENT);
    const ready = packed && packed[item.file];
    if (typeof ready === "string") {
      bodyCache.set(key, ready);
      return ready;
    }
    const dir = kind === "work" ? "works" : (kind === "novel" ? "novels" : "posts");
    const res = await fetch(`${dir}/${encodeURIComponent(item.file)}`);
    if (!res.ok) throw new Error(`内容加载失败（${res.status}）：${item.file}`);
    const md = await res.text();
    bodyCache.set(key, md);
    return md;
  }
  // 首次输入搜索时按需加载文章正文，支持全文检索
  let bodiesLoaded = false;
  async function ensureAllBodies() {
    if (bodiesLoaded) return;
    bodiesLoaded = true;
    await Promise.all(POSTS.map((p) => loadBody("post", p).catch(() => "")));
  }

  function filteredPosts() {
    const q = state.query.trim().toLowerCase();
    return POSTS.filter((p) => {
      if (state.tag !== "全部" && !(p.tags || []).includes(state.tag)) return false;
      if (!q) return true;
      return [p.title, p.excerpt, bodyCache.get("post:" + p.file) || p.content || "", (p.tags || []).join(" ")]
        .join(" ").toLowerCase().includes(q);
    }).sort((a, b) => state.sort === "old"
      ? a.date.localeCompare(b.date)
      : b.date.localeCompare(a.date));
  }
  function renderPosts() {
    const list = filteredPosts();
    $("#postCountBadge").textContent = `共 ${list.length} 篇`;
    $("#emptyState").hidden = list.length > 0;
    $("#postGrid").innerHTML = list.map((p, i) => {
      const cover = ["mint", "amber", "indigo", "rose", "slate", "sky"].includes(p.cover)
        ? p.cover : ["mint", "amber", "indigo", "rose", "slate", "sky"][i % 6];
      return `<article class="post-card reveal">
        <a href="#/post/${encodeURIComponent(p.slug)}" aria-label="阅读：${esc(p.title)}">
          <div class="post-cover-art cover-${cover}"><span class="cover-num">${String(i + 1).padStart(2, "0")}</span></div>
        </a>
        <div class="post-card-body">
          <div class="post-card-meta">
            <time datetime="${esc(p.date)}">${formatDate(p.date)}</time>
            <span class="sep">·</span><span>约 ${p.minutes || readingMinutes(p.content || "")} 分钟</span>
          </div>
          <h3><a href="#/post/${encodeURIComponent(p.slug)}">${esc(p.title)}</a></h3>
          <p>${esc(p.excerpt)}</p>
          <div class="post-card-tags">${(p.tags || []).map((t) => `<span class="mini-tag">${esc(t)}</span>`).join("")}</div>
          <a class="read-more" href="#/post/${encodeURIComponent(p.slug)}">阅读全文 ${icon("arrow")}</a>
        </div>
      </article>`;
    }).join("");
    observeReveals();
  }

  function initFilters() {
    renderTags();
    renderPosts();
    $("#tagFilter").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tag]");
      if (!btn) return;
      state.tag = btn.dataset.tag;
      renderTags();
      renderPosts();
    });
    $("#searchInput").addEventListener("input", (e) => {
      state.query = e.target.value;
      renderPosts();
      if (state.query.trim()) ensureAllBodies().then(renderPosts);
    });
    $("#sortSelect").addEventListener("change", (e) => { state.sort = e.target.value; renderPosts(); });
    $("#resetFilters").addEventListener("click", () => {
      state.tag = "全部"; state.query = ""; state.sort = "new";
      $("#searchInput").value = ""; $("#sortSelect").value = "new";
      renderTags(); renderPosts();
    });
  }

  /* ---------------- 轻量 Markdown 渲染 ---------------- */
  function renderMarkdown(md) {
    const blocks = [];
    const codeTokens = [];
    const inlineTokens = [];
    const token = (arr, html) => {
      arr.push(html);
      return `\u0001${arr.length - 1}\u0001`;
    };

    // 1. 抽取围栏代码块
    let text = String(md || "").replace(/```([a-zA-Z0-9_+-]*)\s*\n?([\s\S]*?)```/g, (_, lang, code) => {
      return token(codeTokens, `<div class="code-block">
        <div class="code-head"><span>${esc(lang || "text")}</span>
          <button class="copy-code" type="button" title="复制代码">${icon("copy")} 复制</button>
        </div><pre><code>${esc(code.replace(/\n$/, ""))}</code></pre>
      </div>`);
    });

    function inline(s) {
      s = esc(s);
      // 行内代码
      s = s.replace(/`([^`]+)`/g, (_, c) => token(inlineTokens, `<code>${c}</code>`));
      // 图片与链接（限制安全协议）
      s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) =>
        /^(https?:|\/|\.\/|data:image\/)/i.test(url) ? `<img src="${url}" alt="${alt}" loading="lazy">` : alt);
      s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) =>
        /^(https?:|mailto:|\/|#|\.\/)/i.test(url)
          ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>` : label);
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");
      s = s.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
      return s.replace(/\u0001(\d+)\u0001/g, (_, i) => inlineTokens[Number(i)]);
    }

    const lines = text.replace(/\r\n/g, "\n").split("\n");
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }

      // 占位块（代码块）
      if (/^\u0001\d+\u0001$/.test(line.trim())) {
        blocks.push(line.trim().replace(/\u0001(\d+)\u0001/g, (_, n) => codeTokens[Number(n)]));
        i++; continue;
      }
      // 标题
      const h = line.match(/^(#{1,4})\s+(.+)$/);
      if (h) {
        const level = h[1].length;
        blocks.push(`<h${level}>${inline(h[2].trim())}</h${level}>`);
        i++; continue;
      }
      // 分隔线
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        blocks.push("<hr>"); i++; continue;
      }
      // 表格
      if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
        const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        const head = cells(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
          rows.push(cells(lines[i])); i++;
        }
        blocks.push(`<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>
          <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
        continue;
      }
      // 引用
      if (/^\s*>/.test(line)) {
        const quote = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) {
          quote.push(lines[i].replace(/^\s*>\s?/, "")); i++;
        }
        blocks.push(`<blockquote>${quote.filter(Boolean).map((p) => `<p>${inline(p)}</p>`).join("")}</blockquote>`);
        continue;
      }
      // 列表
      const ul = /^\s*[-*+]\s+/.test(line);
      const ol = /^\s*\d+\.\s+/.test(line);
      if (ul || ol) {
        const items = [];
        const re = ul ? /^\s*[-*+]\s+/ : /^\s*\d+\.\s+/;
        while (i < lines.length && re.test(lines[i])) {
          items.push(`<li>${inline(lines[i].replace(re, ""))}</li>`); i++;
        }
        blocks.push(`<${ul ? "ul" : "ol"}>${items.join("")}</${ul ? "ul" : "ol"}>`);
        continue;
      }
      // 段落
      const para = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*>|\s*[-*+]\s|\s*\d+\.\s|\s*(-{3,}|\*{3,}|_{3,})\s*$|\u0001\d+\u0001)/.test(lines[i])) {
        para.push(lines[i].trim()); i++;
      }
      if (para.length) blocks.push(`<p>${inline(para.join(" "))}</p>`);
      else i++;
    }
    return blocks.join("\n");
  }

  /* ---------------- 文章视图 ---------------- */
  async function showDetail(kind, slug) {
    const isWork = kind === "work";
    const list = isWork ? WORKS : POSTS;
    const idx = list.findIndex((p) => p.slug === slug);
    if (idx === -1) { location.hash = "#/"; return; }
    const item = list[idx];
    const token = ++state.postToken;
    state.currentPost = item;
    $("#homeView").hidden = true;
    $("#postView").hidden = false;
    $("#readProgress").style.width = "0px";

    const backSection = isWork ? "works" : "posts";
    const backLink = $("#backLink");
    backLink.href = "#" + backSection;
    backLink.dataset.scroll = backSection;
    $("#backLinkText").textContent = isWork ? "返回作品列表" : "返回文章列表";
    $("#copyLabel").textContent = isWork ? "复制作品链接" : "复制文章链接";

    document.title = `${item.title} · ${SITE.name || "个人博客"}`;
    const meta = $('meta[name="description"]');
    if (meta) meta.content = item.excerpt || item.role || SITE.description || "";

    $("#postMeta").innerHTML = isWork
      ? `<span>${esc(item.role || "作品")}</span><span>·</span><span>星屹工作室</span>`
      : `<time datetime="${esc(item.date)}">${formatDate(item.date)}</time><span>·</span><span>约 ${item.minutes || readingMinutes(item.content || "")} 分钟阅读</span>`;
    $("#postTitle").textContent = item.title;
    const detailExcerpt = isWork ? "" : (item.excerpt || "");
    $("#postExcerpt").textContent = detailExcerpt;
    $("#postExcerpt").hidden = !detailExcerpt;
    $("#postTags").innerHTML = (item.tags || []).map((t) => `<span class="mini-tag">${esc(t)}</span>`).join("");
    const cover = $("#postCover");
    if (isWork && item.image) {
      cover.className = "post-cover with-image";
      cover.innerHTML = `<img class="post-cover-img" src="${esc(item.image)}" alt="${esc(item.title)}">`;
    } else {
      cover.className = `post-cover cover-${item.cover || "mint"}`;
      cover.innerHTML = "";
    }
    $("#postContent").innerHTML = `<p>正在加载${isWork ? "作品详情" : "文章"}…</p>`;
    $("#tocList").innerHTML = "";

    // 上一篇 / 下一篇（文章按日期，作品按展示顺序）
    const routePrefix = isWork ? "#/work/" : "#/post/";
    let prev = null, next = null;
    if (isWork) {
      prev = idx > 0 ? list[idx - 1] : null;
      next = idx < list.length - 1 ? list[idx + 1] : null;
    } else {
      const sorted = list.slice().sort((a, b) => b.date.localeCompare(a.date));
      const pos = sorted.findIndex((p) => p.slug === item.slug);
      next = pos > 0 ? sorted[pos - 1] : null;
      prev = pos < sorted.length - 1 ? sorted[pos + 1] : null;
    }
    const pager = (target, label, cls) => target
      ? `<a class="pager-item ${cls}" href="${routePrefix}${encodeURIComponent(target.slug)}"><small>${label}</small><strong>${esc(target.title)}</strong></a>`
      : `<div class="pager-item ${cls} pager-empty" aria-hidden="true"></div>`;
    $("#postPager").innerHTML = pager(prev, isWork ? "← 上一件" : "← 上一篇", "prev")
      + pager(next, isWork ? "下一件 →" : "下一篇 →", "next");

    window.scrollTo({ top: 0, behavior: "auto" });
    setActiveNav("");

    let md;
    try {
      md = await loadBody(kind, item);
    } catch (err) {
      md = "> 内容加载失败。如果你是用浏览器直接双击打开 HTML，请启动本地服务器预览：`python -m http.server 8000`，再访问 `http://localhost:8000`。";
    }
    if (token !== state.postToken) return;

    $("#postContent").innerHTML = renderMarkdown(md);
    // 目录与标题 id
    const headings = $$("#postContent h2, #postContent h3");
    $("#tocList").innerHTML = headings.map((h, n) => {
      h.id = `sec-${n}`;
      return `<a href="#${h.id}" class="${h.tagName === "H3" ? "toc-sub" : ""}" data-toc="${h.id}">${esc(h.textContent)}</a>`;
    }).join("");
    observeReveals();
  }

  /* ---------------- 小说与章节视图 ---------------- */
  function setupDetailShell(o) {
    const token = ++state.postToken;
    state.currentPost = { slug: o.slug || "" };
    $("#homeView").hidden = true;
    $("#postView").hidden = false;
    $("#readProgress").style.width = "0px";
    const backLink = $("#backLink");
    backLink.href = o.backHref;
    if (o.backScroll) backLink.dataset.scroll = o.backScroll;
    else delete backLink.dataset.scroll;
    $("#backLinkText").textContent = o.backText;
    $("#copyLabel").textContent = o.copyLabel;
    document.title = `${o.title} · ${SITE.name || "个人博客"}`;
    const meta = $('meta[name="description"]');
    if (meta) meta.content = o.excerpt || SITE.description || "";
    $("#postMeta").innerHTML = o.metaHtml;
    $("#postTitle").textContent = o.title;
    const excerptEl = $("#postExcerpt");
    excerptEl.textContent = o.excerpt || "";
    excerptEl.hidden = !o.excerpt;
    $("#postTags").innerHTML = (o.tags || []).map((t) => `<span class="mini-tag">${esc(t)}</span>`).join("");
    const cover = $("#postCover");
    if (o.coverImage) {
      cover.className = "post-cover with-image";
      cover.innerHTML = `<img class="post-cover-img" src="${esc(o.coverImage)}" alt="${esc(o.title)}">`;
    } else {
      cover.className = `post-cover cover-${o.cover || "indigo"}`;
      cover.innerHTML = "";
    }
    $("#postPager").innerHTML = o.pagerHtml || "";
    $("#tocList").innerHTML = "";
    window.scrollTo({ top: 0, behavior: "auto" });
    setActiveNav("");
    return token;
  }
  function renderToc() {
    const headings = $$("#postContent h2, #postContent h3");
    $("#tocList").innerHTML = headings.map((h, n) => {
      h.id = `sec-${n}`;
      return `<a href="#${h.id}" class="${h.tagName === "H3" ? "toc-sub" : ""}" data-toc="${h.id}">${esc(h.textContent)}</a>`;
    }).join("");
  }
  function pagerItem(label, title, cls, href) {
    if (!href) return `<div class="pager-item ${cls} pager-empty" aria-hidden="true"></div>`;
    return `<a class="pager-item ${cls}" href="${href}"><small>${esc(label)}</small><strong>${esc(title)}</strong></a>`;
  }
  async function showNovel(slug) {
    const novel = NOVELS.find((n) => n.slug === slug);
    if (!novel) { location.hash = "#novels"; return; }
    const chapters = novel.chapters || [];
    const words = chapters.reduce((s, c) => s + (c.words || 0), 0);
    const pos = NOVELS.findIndex((n) => n.slug === novel.slug);
    const prev = pos > 0 ? NOVELS[pos - 1] : null;
    const next = pos < NOVELS.length - 1 ? NOVELS[pos + 1] : null;
    const token = setupDetailShell({
      slug: novel.slug,
      backHref: "#novels", backScroll: "novels", backText: "返回小说列表", copyLabel: "复制小说链接",
      title: novel.title,
      metaHtml: `<span>${esc(novel.status || "连载中")}</span><span>·</span><span>共 ${chapters.length} 章</span><span>·</span><span>约 ${words} 字</span>`,
      excerpt: novel.summary || "", tags: novel.tags, cover: novel.cover, coverImage: novel.image,
      pagerHtml: pagerItem("← 上一本", prev ? prev.title : "", "prev", prev ? `#/novel/${encodeURIComponent(prev.slug)}` : "")
        + pagerItem("下一本 →", next ? next.title : "", "next", next ? `#/novel/${encodeURIComponent(next.slug)}` : "")
    });
    let intro = "";
    if (novel.metaFile) {
      try { intro = await loadBody("novel", { file: novel.metaFile }); } catch (_) {}
    }
    if (token !== state.postToken) return;
    const chapterList = chapters.map((c, i) => `
      <a class="chapter-item" href="#/novel/${encodeURIComponent(novel.slug)}/${encodeURIComponent(c.slug)}">
        <span class="chapter-num">${String(i + 1).padStart(2, "0")}</span>
        <span class="chapter-info"><strong>${esc(c.title)}</strong><small>${formatDate(c.date)} · 约 ${c.minutes || 1} 分钟</small></span>
        ${icon("arrow")}
      </a>`).join("") || `<p class="chapter-empty">这本小说还没有章节，往它的文件夹里放一个 .md 即可自动上架。</p>`;
    $("#postContent").innerHTML = `${intro ? `<div class="markdown-body novel-intro">${renderMarkdown(intro)}</div>` : ""}
      <div class="chapter-list-head"><h2>章节目录</h2><span>共 ${chapters.length} 章</span></div>
      <div class="chapter-list">${chapterList}</div>`;
    observeReveals();
  }
  async function showChapter(novelSlug, chapterSlug) {
    const novel = NOVELS.find((n) => n.slug === novelSlug);
    if (!novel) { location.hash = "#novels"; return; }
    const chapters = novel.chapters || [];
    const pos = chapters.findIndex((c) => c.slug === chapterSlug);
    if (pos === -1) { location.hash = `#/novel/${encodeURIComponent(novel.slug)}`; return; }
    const chapter = chapters[pos];
    const novelRoute = `#/novel/${encodeURIComponent(novel.slug)}`;
    const chapterRoute = (c) => `${novelRoute}/${encodeURIComponent(c.slug)}`;
    const prev = pos > 0 ? chapters[pos - 1] : null;
    const next = pos < chapters.length - 1 ? chapters[pos + 1] : null;
    const token = setupDetailShell({
      slug: novel.slug,
      backHref: novelRoute, backText: "返回章节目录", copyLabel: "复制章节链接",
      title: chapter.title,
      metaHtml: `<span>${esc(novel.title)}</span><span>·</span><span>第 ${pos + 1} / ${chapters.length} 章</span><span>·</span><span>约 ${chapter.minutes || 1} 分钟阅读</span>`,
      excerpt: "", tags: novel.tags, cover: novel.cover,
      pagerHtml: pagerItem("← 上一章", prev ? prev.title : "", "prev", prev ? chapterRoute(prev) : "")
        + pagerItem("下一章 →", next ? next.title : "返回章节目录", "next", next ? chapterRoute(next) : novelRoute)
    });
    $("#postContent").innerHTML = "<p>正在加载章节…</p>";
    let md;
    try {
      md = await loadBody("novel", chapter);
    } catch (err) {
      md = "> 章节加载失败。如果你是用浏览器直接双击打开 HTML，请启动本地服务器预览：`python -m http.server 8000`。";
    }
    if (token !== state.postToken) return;
    $("#postContent").innerHTML = renderMarkdown(md);
    renderToc();
    observeReveals();
  }
  function showHome() {
    state.postToken++;
    state.currentPost = null;
    $("#postView").hidden = true;
    $("#homeView").hidden = false;
    $("#readProgress").style.width = "0px";
    document.title = SITE.siteTitle || "个人博客";
    setActiveNav("home");
  }
  function setActiveNav(key) {
    $$("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === key));
  }

  /* ---------------- 路由与滚动 ---------------- */
  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveNav(id === "posts" ? "home" : id);
    }
  }
  function handleRoute() {
    const hash = location.hash || "#/";
    closeMenu();
    if (hash.startsWith("#/novel/")) {
      const parts = hash.slice("#/novel/".length).split("/");
      let novelSlug = "", chapterSlug = "";
      try {
        novelSlug = decodeURIComponent(parts[0] || "");
        chapterSlug = decodeURIComponent(parts[1] || "");
      } catch (_) {}
      if (novelSlug) {
        if (chapterSlug) showChapter(novelSlug, chapterSlug);
        else showNovel(novelSlug);
      } else {
        location.hash = "#novels";
      }
    } else if (hash.startsWith("#/post/") || hash.startsWith("#/work/")) {
      const isWork = hash.startsWith("#/work/");
      let slug = hash.slice((isWork ? "#/work/" : "#/post/").length);
      try { slug = decodeURIComponent(slug); } catch (_) {}
      showDetail(isWork ? "work" : "post", slug);
    } else if (hash.startsWith("#/")) {
      showHome();
      window.scrollTo({ top: 0, behavior: "auto" });
    } else {
      showHome();
      const id = hash.slice(1);
      requestAnimationFrame(() => scrollToSection(id));
    }
  }

  /* ---------------- 菜单与滚动效果 ---------------- */
  function closeMenu() {
    $("#mainNav").classList.remove("open");
    $("#siteHeader").classList.remove("menu-open");
    $("#menuBtn").setAttribute("aria-expanded", "false");
  }
  function initUI() {
    $("#menuBtn").addEventListener("click", () => {
      const open = $("#mainNav").classList.toggle("open");
      $("#siteHeader").classList.toggle("menu-open", open);
      $("#menuBtn").setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (e) => {
      const scrollLink = e.target.closest("[data-scroll]");
      if (scrollLink) {
        e.preventDefault();
        const id = scrollLink.dataset.scroll;
        if (state.currentPost) { showHome(); location.hash = `#${id}`; }
        else history.replaceState(null, "", `#${id}`);
        scrollToSection(id);
        closeMenu();
        return;
      }
      if (e.target.closest("[data-home]") || e.target.closest(".brand")) {
        e.preventDefault();
        location.hash = "#/";
        closeMenu();
        return;
      }
      if (e.target.closest("#mainNav a") || e.target.closest("#tocList a")) closeMenu();

      const copyCodeBtn = e.target.closest(".copy-code");
      if (copyCodeBtn) {
        const code = copyCodeBtn.closest(".code-block").querySelector("pre code").textContent;
        copyText(code, "代码已复制");
      }
      const tocLink = e.target.closest("[data-toc]");
      if (tocLink) {
        e.preventDefault();
        const target = document.getElementById(tocLink.dataset.toc);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    $("#copyLinkBtn").addEventListener("click", () => copyText(location.href, "文章链接已复制"));
    $("#backToTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        $("#siteHeader").classList.toggle("scrolled", y > 10);
        $("#backToTop").classList.toggle("show", y > 420);
        if (state.currentPost) {
          const max = document.documentElement.scrollHeight - window.innerHeight;
          $("#readProgress").style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
          updateTocActive();
        }
        ticking = false;
      });
    }, { passive: true });
  }
  function updateTocActive() {
    const links = $$("#tocList a");
    if (!links.length) return;
    let active = links[0];
    for (const link of links) {
      const el = document.getElementById(link.dataset.toc);
      if (el && el.getBoundingClientRect().top <= 140) active = link;
    }
    links.forEach((a) => a.classList.toggle("active", a === active));
  }
  async function copyText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (__) {}
      ta.remove();
    }
    showToast(msg);
  }

  /* ---------------- 入场动效 ---------------- */
  let revealObserver = null;
  function observeReveals() {
    const els = $$(".reveal:not(.visible)");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -20px 0px" });
    }
    els.forEach((el) => revealObserver.observe(el));
  }

  /* ---------------- 启动 ---------------- */
  initSite();
  initTheme();
  initFilters();
  initUI();
  window.addEventListener("hashchange", handleRoute);
  handleRoute();
  observeReveals();
})();
