# 星零大队长 · 个人博客主页

一个零依赖、纯静态的个人博客，专为 GitHub Pages 设计。不需要构建工具、不需要服务器、不需要每月付费。

**发新文章、加新作品、写小说都不用改首页**：把 `.md` 放进对应文件夹，推送到 GitHub 自动上架。

## 特性

- 📝 **Markdown 文章文件夹**：`posts/` 里放 `.md` 即自动上架，GitHub Actions 自动重建索引与 RSS
- 🖼️ **Markdown 作品文件夹**：`works/` 里放 `.md` 即自动加入作品列表，点开有独立作品详情页（支持配图与 Markdown 正文）
- 📖 **Markdown 小说文件夹**：`novels/<小说名>/` 里每个 `.md` 就是一章，点小说看目录、点章节读正文，自动识别、上下章导航
- 🎨 **PNG 头像与图标模板**：同名覆盖即可换图
- 响应式布局、浅色 / 深色主题切换
- 文章搜索（标题 / 摘要 / 标签 / 全文）、标签筛选、时间排序
- 文章详情页：Markdown 渲染、代码一键复制、自动目录、阅读进度、上下篇导航
- RSS 订阅、SEO / Open Graph 元信息、自定义域名支持

## 目录结构

```
.
├── index.html                  # 页面结构（平时不用改）
├── posts/
│   ├── *.md                    # ★ 文章都放这里，一篇一个文件
│   └── index.json              # 自动生成的文章索引
├── works/
│   ├── *.md                    # ★ 作品与纹理包都放这里，一件一个文件
│   └── index.json              # 自动生成的作品索引
├── novels/
│   └── <小说名>/
│       ├── _meta.md            # 小说信息（可选，标题/简介/状态/标签）
│       ├── 01-第一章.md         # ★ 一章一个 .md，按 order 或文件名排序
│       └── 02-第二章.md
│   └── index.json              # 自动生成的小说与章节索引
├── assets/
│   ├── data.js                 # 个人信息、项目与链接（不含文章、作品与小说）
│   ├── posts-index.js          # 自动生成的文章索引（页面直接加载）
│   ├── posts-content.js        # 自动生成的文章正文包
│   ├── works-index.js          # 自动生成的作品索引（页面直接加载）
│   ├── works-content.js        # 自动生成的作品详情正文包
│   ├── novels-index.js         # 自动生成的小说与章节索引（页面直接加载）
│   ├── novels-content.js       # 自动生成的小说简介与章节正文包
│   ├── avatar.png              # ★ 个人头像（1024×1024 PNG，同名覆盖即可）
│   ├── favicon.png             # ★ 网站图标（256×256 PNG，星零 Fumo 像素版）
│   ├── favicon-32.png          # ★ 网站图标（32×32 PNG，浏览器标签精确尺寸）
│   ├── ctn-logo.svg            # 星屹工作室 Logo（矢量，页面内使用）
│   ├── ctn-logo.png            # 星屹工作室 Logo（512×512 透明底 PNG）
│   ├── style.css
│   └── app.js
├── scripts/build-posts.js      # 扫描 posts、works、novels 的 Markdown 生成索引与 RSS
├── .github/workflows/build-posts.yml   # 推送后自动执行上面的脚本
├── rss.xml                     # 自动生成的 RSS
├── .nojekyll
└── README.md
```

## ✍️ 写新文章（不用改首页）

在 `posts/` 文件夹里新建一个 `.md` 文件（建议用英文文件名，如 `my-new-post.md`），内容如下：

```markdown
---
title: "文章标题"
date: "2026-12-26"
excerpt: "一两句话的摘要，显示在文章列表里"
tags: ["随笔", "像素美术"]
cover: "mint"
---

正文从这里开始，支持标准 Markdown：

## 小标题

加粗、列表、引用、表格、代码块都可以。

> 引用一句话。

\`\`\`js
console.log("Hello, blog!");
\`\`\`
```

字段说明：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文章标题，缺省时用文件名 |
| `date` | 是 | `YYYY-MM-DD`，决定排序，缺省时用文件修改时间 |
| `excerpt` | 否 | 摘要，缺省时自动截取正文开头 |
| `tags` | 否 | 标签数组，如 `["随笔", "建模"]` |
| `cover` | 否 | 封面配色：`mint` / `amber` / `indigo` / `rose` / `slate` / `sky` |
| `slug` | 否 | 文章链接标识，缺省时等于文件名（不含 `.md`） |

文章链接格式为 `#/post/文件名`。

**提交推送后会发生什么**：GitHub Actions 自动运行 `scripts/build-posts.js`，扫描 `posts/*.md` 与 `works/*.md`，更新索引、正文包与 `rss.xml` 并提交，网站几十秒后自动出现新内容。你完全不需要手动改 `index.html` 或 `assets/data.js`。

> 首次部署后，需在仓库 **Settings → Actions → General → Workflow permissions** 勾选 **Read and write permissions**，Actions 才有权限自动提交生成的文件。

## 🎨 添加新作品（不用改首页）

在 `works/` 文件夹里新建一个 `.md` 文件（建议英文名或中文名均可，如 `新作品.md`），内容如下：

```markdown
---
title: "作品名称"
role: "像素美术 · 建模"
type: "game"
order: 11
slug: "my-new-work"
cover: "mint"
tags: ["像素美术", "建模"]
image: ""
---

在这里写作品详情，支持标准 Markdown。

## 参与内容

- 工作内容：像素美术 · 建模
- 所属：星屹工作室（CTN STUDIO）

## 创作记录

> 补充创作背景、设计思路、制作过程或代表截图。

![作品截图](assets/works/你的图片.png)
```

字段说明：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 作品名称，缺省时用文件名 |
| `role` | 否 | 工作内容，如「像素美术 · 建模」「纹理包绘制」，显示在作品卡片与详情页 |
| `type` | 否 | `game`（参与作品）或 `texture`（纹理包），决定显示在哪个分组，默认 `game` |
| `order` | 否 | 排序数字，越小越靠前，缺省排最后 |
| `slug` | 否 | 详情页链接标识，缺省时等于文件名（不含 `.md`） |
| `cover` | 否 | 无配图时的封面配色：`mint` / `amber` / `indigo` / `rose` / `slate` / `sky` |
| `tags` | 否 | 标签数组 |
| `image` | 否 | 封面图片路径，如 `assets/works/新作品.png`，填了就显示缩略图与详情大图 |

配图可直接放进 `assets/works/` 文件夹，在正文用 `![说明](assets/works/图片名.png)` 插入，或在 `image` 字段填路径作为封面。作品详情页链接格式为 `#/work/slug`，并自动带「上一件 / 下一件」导航与目录。

## 📖 写小说（不用改首页）

在 `novels/` 下为每本小说建一个文件夹，文件夹里**每个 `.md` 就是一个章节**：

```text
novels/
└── my-novel/                 # 文件夹名即默认链接标识，建议英文短名
    ├── _meta.md              # 小说信息（可选，没有也能用）
    ├── 01-第一章.md           # 建议用 01、02… 开头，保证章节顺序
    └── 02-第二章.md
```

`_meta.md` 示例（可选，纯章节也能自动识别）：

```markdown
---
title: "小说标题"
slug: "my-novel"
summary: "一两句话的简介，显示在小说卡片与目录页"
status: "连载中"
tags: ["奇幻", "像素"]
cover: "indigo"
order: 1
---

这里可以写序言、作者的话，会显示在章节目录上方（支持 Markdown）。
```

章节文件示例：

```markdown
---
title: "第一章 · 标题"
date: "2026-12-26"
order: 1
---

正文从这里开始，支持标准 Markdown。

## 小节标题

> 引用、列表、代码块、图片都可以用。
```

| `_meta.md` 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 否 | 小说标题，缺省用文件夹名 |
| `slug` | 否 | 链接标识，缺省用文件夹名 |
| `summary` | 否 | 简介，缺省自动取第一章标题 |
| `status` | 否 | 状态徽章，如「连载中」「已完结」，默认「连载中」 |
| `tags` / `cover` / `order` | 否 | 标签、封面配色、排序数字 |
| `image` | 否 | 小说封面图路径 |

章节字段：`title`（缺省用文件名）、`date`（缺省用文件修改时间）、`order`（排序数字，缺省按文件名）、`slug`（缺省用文件名）。

阅读链路：首页「闲来写的小说」→ 点小说进 `#/novel/<slug>` 看简介与章节目录 → 点章节进 `#/novel/<slug>/<章节slug>` 读正文，带自动目录、阅读进度和「上一章 / 下一章」导航。想移除示例小说，直接删掉 `novels/xingling-notes/` 整个文件夹即可。

## 🖼️ 更换头像与网站图标

两个模板都是 PNG，**直接用同名文件覆盖即可**，无需改代码：

| 文件 | 当前尺寸 | 用途与建议 |
| --- | --- | --- |
| `assets/avatar.png` | 512 × 512 PNG | 首页装饰卡片与「关于我」头像；建议正方形，圆形裁切显示，透明背景 |
| `assets/favicon.png` | 256 × 256 PNG | 浏览器标签页图标（大尺寸）、手机添加到主屏幕图标 |
| `assets/favicon-32.png` | 32 × 32 PNG | 浏览器标签页精确尺寸图标 |

`assets/avatar.png` 已换成你的像素头像（1024×1024 PNG），以圆形裁切显示并保留像素锐利感；`assets/favicon.png` 与 `assets/favicon-32.png` 已换成星零 Fumo 像素图标（按 32×32 逻辑像素整数倍缩放，边缘不糊），以后换图标保持正方形、按同名覆盖这两个文件即可。
工作室 Logo 另存两份：`assets/ctn-logo.svg`（矢量，页面内品牌位使用）与 `assets/ctn-logo.png`（512×512 透明底 PNG）。Logo 在深色模式下会自动反白显示。

## 🚀 部署到 GitHub Pages

### 第一步：确认站点链接

所有个人信息与链接都已填好，集中在 `assets/data.js`：

| 字段 | 当前值 | 说明 |
| --- | --- | --- |
| `bilibili` | `https://space.bilibili.com/489185984` | B 站空间 |
| `studio` | `https://ctnstudios.top` | 星屹工作室官网 |
| `email` | `captain5412@163.com` | 联系邮箱 |
| `github` / `siteUrl` | `https://github.com/Captain5412` / `https://captain5412.github.io` | GitHub 主页与博客地址 |

作品清单已独立到 `works/` 文件夹（10 件代表作与纹理包已填好）；小说放在 `novels/` 下（自带 1 本 3 章示例，可直接删掉替换）。新增作品或小说章节都只需放 `.md` 文件，无需改动首页。

### 第二步：创建仓库

1. 登录 GitHub，点击右上角 **+ → New repository**
2. 仓库名填 `Captain5412.github.io`（网址即 `https://captain5412.github.io`）
3. 选择 **Public**，不勾选 README / LICENSE / .gitignore，点击 Create

> 用别的仓库名也可以，网址会变成 `https://你的用户名.github.io/仓库名`，需把 `assets/data.js` 的 `siteUrl` 加上仓库名后缀。

### 第三步：上传代码

**方式 A：网页上传（最简单）**

在空仓库页面点击 **uploading an existing file**，把本目录全部文件（含 `.nojekyll` 与 `.github` 文件夹）拖进去，点 **Commit changes**。

**方式 B：Git 命令行**

```bash
git init
git add .
git commit -m "init blog"
git branch -M main
git remote add origin https://github.com/Captain5412/Captain5412.github.io.git
git push -u origin main
```

### 第四步：开启 Pages

进入仓库 **Settings → Pages**：

- **Source** 选 `Deploy from a branch`
- **Branch** 选 `main`，目录选 `/ (root)`，点 Save

等几十秒后访问 `https://你的用户名.github.io` 即可。

### 绑定自定义域名（可选）

1. 在域名服务商添加 `CNAME` 记录指向 `你的用户名.github.io`
2. 在仓库根目录新建 `CNAME` 文件，内容为你的域名（如 `blog.example.com`）
3. 在 GitHub **Settings → Pages → Custom domain** 填入域名并保存，勾选 Enforce HTTPS

## 本地预览与手动重建索引

```bash
# 本地预览（必须起服务器，直接双击 HTML 无法 fetch 文章正文）
python -m http.server 8000
# 打开 http://localhost:8000

# 新增/修改 md 后手动重建索引与 RSS（不部署到 GitHub 时需要）
node scripts/build-posts.js
```
