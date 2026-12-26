/* ============================================================
 * 星零大队长 · 站点配置
 * 这里只放个人信息、作品与链接；文章放在 posts/ 文件夹的 .md 文件中
 * 新增或修改文章无需改动本文件
 * ============================================================ */

window.SITE = {
  // 👇 身份信息
  name: "星零大队长",          // 中文名
  shortName: "星零",           // 首页问候用简称
  englishName: "MCcaptain5412", // 英文常用名
  xinglingName: "Xingling",    // 「星零」的英文名
  role: "星屹工作室（CTN STUDIO）创始人兼室长",
  siteTitle: "星零大队长 · 星屹工作室 CTN STUDIO",
  tagline: "像素美术 · 建模 · 游戏创作 · 游戏自媒体",
  description: "星零大队长（MCcaptain5412 / Xingling）的个人博客。星屹工作室（CTN STUDIO）创始人兼室长，记录像素美术、建模、纹理创作与游戏自媒体的作品与思考。",
  heroIntro: "星屹工作室（CTN STUDIO）创始人兼室长，工作室于 2018 年 1 月正式成立。目前在多部作品中担任像素美术与建模工作，同时也是哔哩哔哩的游戏类自媒体创作者。",
  status: "星屹工作室 · 持续创作中",
  since: 2018,
  lang: "zh-CN",

  // 👇 链接
  email: "captain5412@163.com",
  siteUrl: "https://captain5412.github.io",
  github: "https://github.com/Captain5412",
  bilibili: "https://space.bilibili.com/489185984",
  studio: "https://ctnstudios.top",
  studioLogo: "assets/ctn-logo.svg",

  // 社交入口（留空则不显示）
  socials: [
    { label: "哔哩哔哩", url: "https://space.bilibili.com/489185984", icon: "bilibili" },
    { label: "星屹工作室", url: "https://ctnstudios.top", icon: "studio", logo: "assets/ctn-logo.svg" },
    { label: "GitHub", url: "https://github.com/Captain5412", icon: "github" },
    { label: "邮箱", url: "mailto:captain5412@163.com", icon: "mail" },
    { label: "RSS", url: "rss.xml", icon: "rss" }
  ],

  // 关于我
  about: {
    intro: [
      "你好，我是星零大队长，英文常用名 MCcaptain5412，其中「星零」的英文名是 Xingling。",
      "我是星屹工作室（CTN STUDIO）的创始人兼室长，工作室于 2018 年 1 月正式成立。目前在多部作品中担任像素美术与建模工作，同时也在哔哩哔哩以游戏类自媒体创作者的身份分享内容与创作日常。",
      "从一格像素到一整套世界，我关心的是怎么让画面有辨识度、让表达足够准确。这个博客用来沉淀创作笔记、整理作品，也记录工作室一路走来的过程。"
    ],
    timeline: [
      { year: "2018.01", title: "创立星屹工作室（CTN STUDIO）", desc: "正式成立工作室并担任创始人兼室长，开启持续至今的创作之路。" },
      { year: "作品", title: "像素美术与建模", desc: "参与《石头工艺》《磐石之旅》《隐藏之年²：天边的迦万涅尔》《传说之剑·被尘封的传说》《青丘辞》《中式甲兵》《矿树节》等作品。" },
      { year: "纹理", title: "纹理包绘制", desc: "参与绘制《经典混合》《晶格师》《星落之晶》等纹理包。" },
      { year: "自媒体", title: "哔哩哔哩游戏类创作者", desc: "在 B 站以游戏类自媒体创作者身份持续发布内容，分享游戏与创作相关的内容。" }
    ],
    skills: ["像素美术", "3D 建模", "纹理绘制", "游戏美术", "材质与色板", "场景与道具", "工作室管理", "B 站游戏自媒体"]
  },

  // 作品清单已独立到 works/ 文件夹（每件作品一个 .md 文件）

  // 项目 / 身份卡片
  projects: [
    {
      name: "星屹工作室 · CTN STUDIO",
      desc: "2018 年 1 月正式成立，由星零大队长担任创始人兼室长。围绕像素美术、建模与游戏相关创作持续产出。",
      tags: ["2018.01 成立", "创始人兼室长"],
      logo: "assets/ctn-logo.svg",
      url: "https://ctnstudios.top",
      accent: "mint"
    },
    {
      name: "哔哩哔哩 · 游戏类自媒体",
      desc: "以「星零大队长」的身份在 B 站进行游戏类内容创作，分享游戏体验与创作相关的内容。",
      tags: ["自媒体", "游戏", "视频"],
      url: "https://space.bilibili.com/489185984",
      accent: "amber"
    },
    {
      name: "个人博客主页",
      desc: "你现在看到的这个站点：零依赖、纯静态，托管在 GitHub Pages，用来汇总作品、笔记与创作轨迹。",
      tags: ["GitHub Pages", "HTML", "CSS"],
      url: "https://github.com/Captain5412",
      accent: "indigo"
    }
  ],

  // 友情链接
  friendLinks: [
    { name: "星屹工作室 · CTN STUDIO", url: "https://ctnstudios.top", desc: "工作室官网", logo: "assets/ctn-logo.svg" },
    { name: "哔哩哔哩 · 星零大队长", url: "https://space.bilibili.com/489185984", desc: "游戏与创作内容" },
    { name: "GitHub · Captain5412", url: "https://github.com/Captain5412", desc: "代码与开源社区" }
  ]
};
