# 星零大队长 · 个人博客主页

一个零依赖、纯静态的个人博客，专为 GitHub Pages 设计。不需要构建工具、不需要服务器、不需要每月付费，推送代码即自动更新。

已写入的身份信息：星零大队长（MCcaptain5412 / Xingling），星屹工作室（CTN STUDIO）创始人兼室长，像素美术 / 建模 / 纹理包 / 哔哩哔哩游戏类自媒体创作者，以及代表作与纹理包清单。

## 特性

- 响应式布局，桌面与手机都好看
- 浅色 / 深色主题切换（自动跟随系统并记住选择）
- 文章搜索、标签筛选、时间排序
- 文章详情页：Markdown 渲染、代码一键复制、自动目录、阅读进度、上下篇导航
- 支持 RSS 订阅、SEO / Open Graph 元信息、自定义域名
- 全部内容集中在一个配置文件里，改完即生效

## 目录结构

```
.
├── index.html          # 页面结构
├── assets/
│   ├── data.js         # ★ 所有个人信息、作品、项目与文章都在这里
│   ├── style.css       # 样式
│   ├── app.js          # 交互逻辑
│   └── favicon.svg     # 站点图标
├── scripts/gen-rss.js  # 重新生成 RSS 的脚本
├── rss.xml             # RSS 订阅源
├── .nojekyll           # 让 GitHub Pages 直接托管文件
└── README.md
```

## 部署到 GitHub Pages

### 第一步：改成你自己的信息

打开 `assets/data.js`，目前只留了三个占位地址，部署前请确认或修改：

| 字段 | 当前值 | 说明 |
| --- | --- | --- |
| `bilibili` 与 `socials` 中的 B 站链接 | `https://space.bilibili.com/你的UID` | **必改**，换成你的 B 站空间真实 UID |
| `email` 与 `socials` 中的邮箱 | `hello@example.com` | **必改**，换成你的联系邮箱 |
| `github` / `siteUrl` | `https://github.com/MCcaptain5412` / `https://mccaptain5412.github.io` | 如 GitHub 用户名不同请同步修正 |

作品清单在 `SITE.works`，代表作与纹理包已按你提供的信息填好；后续新增作品直接往数组里加一项即可。文章在 `POSTS`，可随时增改。

改完 `siteUrl` 后运行 `node scripts/gen-rss.js` 重新生成 `rss.xml`。

### 第二步：创建 GitHub 仓库

1. 登录 GitHub，点击右上角 **+ → New repository**
2. 仓库名填 `你的用户名.github.io`（这样网址就是 `https://你的用户名.github.io`）
3. 选择 **Public**，不要勾选 README / LICENSE / .gitignore，点击 Create

> 如果想用别的仓库名也可以，网址会变成 `https://你的用户名.github.io/仓库名`，并把 `assets/data.js` 的 `siteUrl` 加上仓库名后缀。

### 第三步：上传代码

**方式 A：网页上传（最简单）**

在新建的空仓库页面点击 **uploading an existing file**，把本目录里的全部文件（包括 `.nojekyll`）拖进去，滚动到底部点 **Commit changes**。

**方式 B：Git 命令行**

```bash
git init
git add .
git commit -m "init blog"
git branch -M main
git remote add origin https://github.com/你的用户名/你的用户名.github.io.git
git push -u origin main
```

### 第四步：开启 Pages

进入仓库 **Settings → Pages**：

- **Build and deployment → Source** 选 `Deploy from a branch`
- **Branch** 选 `main`，目录选 `/ (root)`，点 Save

等几十秒后访问 `https://你的用户名.github.io` 即可。

### 绑定自定义域名（可选）

1. 在域名服务商添加一条 `CNAME` 记录指向 `你的用户名.github.io`
2. 在仓库根目录新建 `CNAME` 文件，内容为你的域名（如 `blog.example.com`）
3. 在 GitHub **Settings → Pages → Custom domain** 填入域名并保存，勾选 Enforce HTTPS

## 写新文章

在 `assets/data.js` 的 `POSTS` 数组最前面加一项：

```js
{
  slug: "my-new-post",          // 唯一英文标识，用作链接
  title: "文章标题",
  date: "2026-12-26",           // YYYY-MM-DD
  excerpt: "一两句话的摘要",
  tags: ["随笔", "生活"],
  cover: "mint",                // mint | amber | indigo | rose | slate | sky
  content: `## 小标题

正文支持 Markdown：加粗、列表、引用、表格、代码块都行。

\`\`\`js
console.log("Hello, blog!");
\`\`\`
`
}
```

提交推送后，GitHub Pages 会自动更新。文章链接格式为 `#/post/my-new-post`。

## 本地预览

```bash
python -m http.server 8000
```

然后打开 `http://localhost:8000`。

## 更新 RSS

```bash
node scripts/gen-rss.js
```

（如果没有 Node，也可以直接按现有格式手动编辑 `rss.xml`。）
