# Hexo 重构设计：上海网橙官网

日期：2026-07-22
分支：`refactor/ui-framework`
状态：已获用户确认（2026-07-21 设计评审通过，含「删除搜索浮层」）

## 背景与动机

现网是**单页营销站**：`app/page.tsx`（425 行）包含全部板块（hero、产品与服务、行业解决方案、客户实践、关于、全球交付、联系、footer），导航全部为页内锚点，无任何动态内容。

技术栈严重过剩：vinext + Next 16 + React 19 + Cloudflare Worker + Drizzle ORM 服务一个纯静态页面。迁到 Hexo（静态生成器）是合理简化，同时为后续内容运营（新闻、案例）提供标准写作工作流。

### 现状清单

- 页面：单页，板块 id 为 `top / products / industries / cases / about / delivery / contact`
- 客户端 JS 交互 3 处：产品 tab 切换、移动端汉堡菜单、搜索浮层（假功能，无搜索后端）
- 静态资产：`public/images/` 6 组 WebP/PNG（hero 炼油厂、运营 dashboard、4 张行业图、智能工厂等距图）+ `public/brand/` + `favicon.svg` + `og.png`
- 无效代码：`app/chatgpt-auth.ts`（无引用，脚手架残留）
- 部署：自有服务器 Docker + nginx（见 `docs/` 部署文档）

## 已确认的决策

| 决策点 | 结论 |
|---|---|
| 重构范围 | 1:1 复刻单页 + 扩展「新闻动态」和「客户案例详情页」 |
| 主题路径 | 纯自定义主题（`themes/wangxtech`），不用现成主题 |
| 仓库结构 | 根目录直接替换；旧代码全部删除，git 历史可追溯 |
| 搜索浮层 | **删除**（假功能，设计中唯一一处与 1:1 复刻的偏离） |
| 内容板块 | 不做技术博客；新闻 + 案例详情 |

## 架构与目录约定

仓库根 = Hexo 项目根：

```
├── _config.yml               # 站点配置（标题、URL、permalink）
├── package.json              # 仅 hexo + hexo-server
├── scaffolds/                # 新内容骨架：news.md、case.md
├── source/
│   ├── _posts/               # 新闻动态（Hexo 原生 posts）
│   ├── cases/                # 客户案例 Markdown（pages）
│   ├── news/index.md         # 新闻列表页
│   └── images/               # 文章配图（新闻/案例用）
├── themes/wangxtech/
│   ├── layout/
│   │   ├── layout.ejs        # 全站外壳（head + header + footer）
│   │   ├── partials/header.ejs / footer.ejs
│   │   ├── index.ejs         # 首页全部板块
│   │   ├── news.ejs          # 新闻列表
│   │   ├── post.ejs          # 新闻详情
│   │   └── case.ejs          # 案例详情
│   └── source/
│       ├── css/wangxtech.css # 现 app/globals.css 原样移植
│       ├── js/main.js        # 原生 JS：产品 tab、汉堡菜单（约 30 行）
│       ├── images/           # 站点视觉资产（hero、行业图、品牌 logo）
│       └── favicon.svg
├── docs/                     # 文档（部署文档需更新）
└── public/                   # hexo generate 产物（gitignore）
```

命名约定：

- 新闻文件：`source/_posts/YYYY-MM-DD-<英文-slug>.md`
- 案例文件：`source/cases/<英文-slug>.md`
- 主题视觉资产进 `themes/wangxtech/source/images/`；文章配图进 `source/images/`
- URL slug 一律英文

## 内容模型

### 新闻动态（Hexo posts）

`source/_posts/*.md`，front-matter：

```yaml
title: 新闻标题
date: 2026-07-22
summary: 列表页摘要（一两句）
cover: /images/xxx.webp   # 可选
```

- 详情 URL：`/news/<slug>/`（`_config.yml` 配 `permalink: news/:title/`）
- 列表 URL：`/news/`（`source/news/index.md` + `news.ejs`，倒序列出 `site.posts`）

### 客户案例（pages）

`source/cases/<slug>.md`，front-matter：

```yaml
title: 案例名
layout: case
industry: 行业标签
summary: 卡片/列表摘要
cover: /images/xxx.webp   # 可选
```

- 详情 URL：`/cases/<slug>/`
- 首页三张案例卡片增加「查看详情」链接到对应详情页
- 详情页正文：由实现者根据首页卡片信息扩写草稿并标注「待补充」，用户后续替换为真实内容
- 随迁移创建 3 个案例页（对应现有 3 张卡片：IT 运维一体化平台、数字化生态与云服务、全球协同研发交付）

### 首页

各板块内容直接写在 `index.ejs` 模板中（YAGNI：公司介绍类内容变动极少，改模板比维护数据层直接）。

## 导航与页面行为

- 桌面导航新增「新闻动态」→ `/news/`
- 首页内锚点链接保持原样；非首页（新闻/案例）导航的锚点链接用 `/#products` 形式回首页
- 导航「行业实践」下拉中的案例项指向 `/cases/<slug>/`
- JS 交互用原生 JS 复刻，行为与现状一致：产品 tab 切换、移动端汉堡菜单开关
- 搜索浮层及其触发按钮删除

## 迁移步骤

1. **先抢救资产**：将旧 `public/images`、`public/brand`、`public/favicon.svg`、`public/og.png` 移入 `themes/wangxtech/source/`（对应子目录）。⚠️ 顺序敏感：Hexo 产物目录也叫 `public/`，`hexo generate` 会先清空它——必须先移出资产再删旧目录
2. 删除旧代码：`app/`、`worker/`、`db/`、`drizzle/`、`vite.config.ts`、`drizzle.config.ts`、`tests/rendered-html.test.mjs`、`node_modules`、锁文件、旧 `public/`（含 Cloudflare 专用的 `_headers`，nginx 下无用）等（保留 `docs/`、`README.md`）
3. 初始化 Hexo 结构：`package.json`（hexo、hexo-server）、`_config.yml`、`scaffolds/`
4. 移植 `app/globals.css` → 主题 CSS（步骤 1 已处理图片资产）
4. `page.tsx` JSX → `layout.ejs` + `index.ejs`（HTML 直搬 + 数组循环展开）；header/footer 抽 partials
5. 编写 `main.js`（tab、汉堡菜单）
6. 建内容模型：scaffolds、3 个案例详情页草稿、1 篇示例新闻（标注示例）
7. 全链接核对（导航、锚点、卡片、footer）
8. 更新 `README.md` 与部署文档

## 验证

- `hexo generate` 零报错
- `hexo server` 本地逐板块截图，与现网做视觉回归对比（桌面 1512px + 移动 414px）
- 全部导航/锚点/链接点击验证
- 路由可达：`/`、`/news/`、`/news/<示例>/`、`/cases/<3 个>/`

## 部署

产物为纯静态文件，沿用现有服务器 nginx + Docker：

- 镜像构建步骤由 `vinext build` 改为 `hexo generate`，`public/` 拷入 nginx 镜像
- 部署文档同步更新构建命令与目录
- 本地开发：`hexo server`（默认 4000 端口），替代原 `localhost:3000`

## 非目标（YAGNI）

评论、站内搜索、分页、标签/分类体系、RSS（不装 feed 插件）、多语言。
