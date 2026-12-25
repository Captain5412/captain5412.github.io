---
title: "用 GitHub Pages 搭建个人博客：从零到上线"
date: "2026-12-18"
excerpt: "不需要服务器、不需要数据库、也不需要每月付费。用不到十分钟，把一个静态博客变成能被全世界访问的网址。"
tags: ["GitHub", "教程", "静态网站"]
cover: "amber"
---

想给作品和个人笔记找一个稳定的落脚点，却又不想维护服务器？GitHub Pages 几乎是最省心的选择：免费、稳定、自带 HTTPS，内容本身就是文件，改完推送就自动更新。

## 为什么选 GitHub Pages

- **零成本**：公开仓库完全免费，自带 HTTPS 证书。
- **零维护**：不用管系统补丁、备份、防火墙。
- **版本可控**：每一次修改都有记录。
- **方便绑定自定义域名**：加一条 CNAME 记录就能用自己的域名访问。

## 三步上线

第一步，把仓库推送到 GitHub，仓库名建议用 `用户名.github.io`，这样直接获得主域名。

第二步，在仓库的 **Settings → Pages** 中，把 Source 设为 `Deploy from a branch`，分支选 `main`、目录选 `/(root)`，保存。

第三步，等待几十秒，访问 `https://你的用户名.github.io` 即可。

> 如果仓库名不是 `用户名.github.io`，访问地址会是 `https://用户名.github.io/仓库名`，需要对应调整配置里的 `siteUrl`。

## 本地预览

不用装任何依赖，起一个静态服务器就行：

```bash
python -m http.server 8000
```

然后打开 `http://localhost:8000`。比直接双击 HTML 更接近线上环境，也能避免部分浏览器的本地文件限制。

## 写新文章

文章集中在 `assets/data.js` 的 `POSTS` 数组中。复制任意一项，改掉 `slug`、`title`、`date`、`excerpt`、`tags` 和 `content`，提交推送即可。

```js
{
  slug: "my-new-post",
  title: "我的新文章",
  date: "2026-12-26",
  excerpt: "一句话概括这篇文章。",
  tags: ["随笔"],
  cover: "mint",
  content: "## 标题\n\n正文内容，支持 Markdown。"
}
```

## 最后

博客最重要的不是技术栈，而是**开始写第一篇**。先发布，再慢慢打磨，比永远停在「等模板做好」要好得多。
