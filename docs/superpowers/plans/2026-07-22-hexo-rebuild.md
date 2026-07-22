# Hexo 重构实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将上海网橙官网从 vinext/Next.js 单页应用重构为 Hexo 静态站点（1:1 复刻首页 + 新增新闻动态与客户案例详情页）。

**Architecture:** 纯自定义 Hexo 主题 `themes/wangxtech`（EJS 模板），首页板块内容硬编码在 `index.ejs`，新闻用 Hexo 原生 posts，案例用 pages + 自定义 layout。产物为纯静态文件，沿用 nginx + Docker 部署。

**Tech Stack:** Hexo 8.x、hexo-renderer-ejs、hexo-renderer-marked、hexo-server、node:test（验证 harness）、Node 24

**Spec:** `docs/superpowers/specs/2026-07-22-hexo-rebuild-design.md`

## Global Constraints

- 站点语言 `zh-CN`，时区 `Asia/Shanghai`，所有 URL slug 用英文
- 新闻 URL `/news/<slug>/`（permalink `news/:title/`），案例 URL `/cases/<slug>/`
- **删除搜索浮层及其触发按钮**（假功能），其余视觉 1:1 复刻
- 主题资产（CSS/图片/logo/favicon）全部放 `themes/wangxtech/source/`，文章配图放 `source/images/`
- 不装：feed/archive/index/tag/category 生成器、评论、分页、搜索
- 迁移顺序敏感：**必须先把旧 `public/` 资产移入主题，再删旧目录**——Hexo 产物目录同名，`hexo generate` 会清空它
- commit message 用英文；每个 Task 结束提交一次

---

### Task 1: 捕获基线 + 抢救资产 + 清除旧代码 + Hexo 骨架

**Files:**
- Create: `tests/reference/homepage.html`、`tests/reference/homepage-desktop.png`、`tests/reference/homepage-mobile.png`
- Create: `package.json`、`.gitignore`、`_config.yml`、`scaffolds/news.md`、`scaffolds/case.md`
- Move: `public/images` → `themes/wangxtech/source/images`；`public/brand` → `themes/wangxtech/source/brand`；`public/favicon.svg` → `themes/wangxtech/source/favicon.svg`；`public/og.png` → `themes/wangxtech/source/og.png`
- Delete: `app/`、`worker/`、`db/`、`drizzle/`、`build/`、`dist/`、`tmp/`、`examples/`、`tests/rendered-html.test.mjs`、`vite.config.ts`、`drizzle.config.ts`、`next.config.ts`、`postcss.config.mjs`、`eslint.config.mjs`、`tsconfig.json`、`package-lock.json`、`node_modules/`
- Keep: `docs/`、`README.md`、`.git/`、`.claude/`

**Interfaces:**
- Produces: `tests/reference/homepage.html`（首页移植的唯一事实来源，Task 3 依赖）；`themes/wangxtech/source/{images,brand}` 资产就位（Task 2 依赖）；`_config.yml` 中 `theme: wangxtech`

- [ ] **Step 1: 捕获基线（旧 dev server 仍在 localhost:3000 运行时执行）**

```bash
mkdir -p tests/reference
curl -s http://localhost:3000/ -o tests/reference/homepage.html
cp app/page.tsx tests/reference/page.tsx.txt
```

⚠️ `page.tsx.txt` 必须保留：基线 HTML 是 React 条件渲染快照——**移动端导航菜单、未选中的 3 个产品 tab 面板在基线 HTML 中不存在**，Task 2/3 需从该源码重建。

用 chrome-devtools MCP 打开 `http://localhost:3000/`，分别以 1512px 和 414px 宽度截取全页图，保存为 `tests/reference/homepage-desktop.png`、`tests/reference/homepage-mobile.png`。

若 dev server 已停止：`npm ci && npm run dev` 先拉起（旧 package.json 尚在）。

验证：`grep -c "hero-shell" tests/reference/homepage.html` 应输出 ≥1；`grep -c "productTabs" tests/reference/page.tsx.txt` 应输出 ≥1。

- [ ] **Step 2: 抢救资产（顺序敏感，必须先于 Step 3）**

```bash
mkdir -p themes/wangxtech/source
mv public/images themes/wangxtech/source/images
mv public/brand themes/wangxtech/source/brand
mv public/favicon.svg themes/wangxtech/source/favicon.svg
mv public/og.png themes/wangxtech/source/og.png
```

验证：`ls themes/wangxtech/source/images/ | wc -l` 应为 12（6 组 PNG+WebP）。

- [ ] **Step 3: 删除旧代码**

```bash
git rm -rf app worker db drizzle build dist tmp examples
git rm -f vite.config.ts drizzle.config.ts next.config.ts postcss.config.mjs eslint.config.mjs tsconfig.json tests/rendered-html.test.mjs
rm -rf node_modules public .next .wrangler
git rm -f package-lock.json
```

（`public/` 资产已移走，直接 `rm -rf`；上海网橙 PDF `上海网橙信息技术有限公司202606.pdf` 若还需要，先移入 `docs/` 再提交。）

- [ ] **Step 4: Hexo 骨架**

```bash
npm init -y
npm install --save hexo hexo-server hexo-renderer-ejs hexo-renderer-marked
```

编辑 `package.json`，scripts 改为：

```json
"scripts": {
  "dev": "hexo server",
  "build": "hexo generate",
  "test": "hexo generate && node --test tests/site.test.mjs"
}
```

创建 `.gitignore`：

```
node_modules/
public/
db.json
.deploy.yml
```

创建 `_config.yml`：

```yaml
# Hexo Configuration
title: 上海网橙
subtitle: 企业数字化与人工智能技术服务
description: 上海网橙信息技术有限公司——面向产业场景，构建可落地的智能能力
author: 上海网橙信息技术有限公司
language: zh-CN
timezone: Asia/Shanghai

url: https://wangxtech.com
root: /
permalink: news/:title/
new_post_name: :year-:month-:day-:title.md

theme: wangxtech

# 不生成 archive/index/tag/category（未安装对应 generator）
```

创建 `scaffolds/news.md`：

```markdown
---
title: {{ title }}
date: {{ date }}
summary:
cover:
---
```

创建 `scaffolds/case.md`（放在 `scaffolds/` 供手动复制到 `source/cases/` 使用）：

```markdown
---
title:
layout: case
industry:
summary:
cover:
---
```

- [ ] **Step 5: 验证骨架报错符合预期 + 提交**

```bash
npx hexo generate 2>&1 | head -5
```

Expected: 报 theme 缺失相关错误（主题 Task 2 才建）——这是当前唯一合法失败。

```bash
git add -A
git commit -m "Scaffold Hexo project, rescue assets, remove legacy Next.js stack"
```

---

### Task 2: 主题外壳（layout/partials/CSS）+ 验证 harness

**Files:**
- Create: `themes/wangxtech/layout/layout.ejs`
- Create: `themes/wangxtech/layout/partials/header.ejs`
- Create: `themes/wangxtech/layout/partials/footer.ejs`
- Create: `themes/wangxtech/layout/index.ejs`（本 Task 仅空 `<main>`，Task 3 填内容）
- Create: `themes/wangxtech/source/css/wangxtech.css`
- Create: `tests/site.test.mjs`

**Interfaces:**
- Consumes: `tests/reference/homepage.html`（抽取 header/footer 的来源）；`themes/wangxtech/source/` 资产
- Produces: `layout.ejs` 提供 `<%- body %>` 插槽（所有页面模板依赖）；`tests/site.test.mjs` 的断言风格供后续 Task 扩展

- [ ] **Step 1: 从基线 HTML 抽取 header/footer**

打开 `tests/reference/homepage.html`，找到 `<header class="site-header">…</header>` 与 `<footer>…</footer>`：

- `partials/header.ejs` = header 元素的完整 HTML，做四处修改：
  1. 删除搜索触发按钮（`<button class="search-trigger"…`；搜索浮层 markup 因 React 条件渲染本就不在基线 HTML 中，无需处理）
  2. 在「关于网橙」nav-group 后、「联系我们」按钮前，插入：
  ```html
  <a href="/news/" class="nav-news<%= page.path && page.path.indexOf('news/') === 0 ? ' active' : '' %>">新闻动态</a>
  ```
  3. **重建移动端导航**（`.mobile-nav` 不在基线 HTML 中，React 条件渲染）：在 `.menu-trigger` 按钮后插入静态 markup：
  ```html
  <nav class="mobile-nav" aria-label="移动端导航">
    <a href="/#top">首页</a>
    <a href="/#products">产品与服务</a>
    <a href="/#industries">解决方案</a>
    <a href="/#cases">行业实践</a>
    <a href="/#about">关于网橙</a>
    <a href="/news/">新闻动态</a>
    <a href="/#contact">联系我们</a>
  </nav>
  ```
  4. **「行业实践」下拉改造**：现状下拉三项「客户案例 / 交付能力 / 全球服务网络」均指向 `#cases` 锚点，替换为三个案例学习链接（无信息损失，父级 nav 项仍指向 `/#cases`）：
  ```html
  <a href="/cases/it-ops-platform/">IT 运维一体化平台</a>
  <a href="/cases/digital-ecosystem-cloud/">数字化生态与云服务</a>
  <a href="/cases/global-rd-delivery/">全球协同研发交付</a>
  ```
- `partials/footer.ejs` = footer 元素的完整 HTML，原样保留
- 非首页锚点适配：header 中所有 `href="#xxx"` 改为 `href="/#xxx"`（绝对路径，任何页面都回首页锚点，与移动端导航一致；首页内点击行为不变）

注意：header 中的 `.desktop-nav .active` 状态由 CSS `::after` 控制；首页链接的 active 类在首页保留 `class="active"`，新闻页由上面第 2 点的条件类处理，其余页不设 active。

- [ ] **Step 2: layout.ejs**

从基线 HTML 的 `<head>` 抽取 meta/title/og/favicon 标签，创建 `themes/wangxtech/layout/layout.ejs`：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><%= page.title ? page.title + '｜' : '' %>上海网橙｜企业数字化与人工智能技术服务</title>
  <meta name="description" content="<%= page.description || config.description %>">
  <meta property="og:title" content="<%= page.title || config.title %>">
  <meta property="og:image" content="<%- url_for('/og.png') %>">
  <link rel="icon" href="<%- url_for('/favicon.svg') %>" type="image/svg+xml">
  <link rel="stylesheet" href="<%- url_for('/css/wangxtech.css') %>">
</head>
<body>
  <%- partial('partials/header') %>
  <main>
    <%- body %>
  </main>
  <%- partial('partials/footer') %>
  <script src="<%- url_for('/js/main.js') %>"></script>
</body>
</html>
```

- [ ] **Step 3: index.ejs（本 Task 仅骨架）**

`themes/wangxtech/layout/index.ejs`：

```html
<!-- 首页板块在 Task 3 移植 -->
```

- [ ] **Step 4: 移植 CSS**

```bash
git show HEAD~1:app/globals.css > themes/wangxtech/source/css/wangxtech.css
```

（`HEAD~1` = 删旧代码前的提交；若 Task 1 已提交多个，用 `git log --oneline -- app/globals.css` 找最后一个含该文件的提交。）

检查 CSS 中资源引用：`grep -n "url(" themes/wangxtech/source/css/wangxtech.css` —— 图片路径以 `/images/` 或 `../images/` 引用。CSS 位于 `/css/wangxtech.css`，`url(/images/…)` 绝对路径无需改；若是相对路径则改为绝对路径。

- [ ] **Step 5: 验证 harness**

创建 `tests/site.test.mjs`：

```javascript
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import test from "node:test";

const pub = (p) => new URL(`../public/${p}`, import.meta.url);

async function html(p) {
  await access(pub(p));
  return readFile(pub(p), "utf8");
}

test("homepage renders header, footer and no search overlay", async () => {
  const h = await html("index.html");
  assert.match(h, /<html lang="zh-CN">/);
  assert.match(h, /site-header/);
  assert.match(h, /<footer>/);
  assert.match(h, /\/css\/wangxtech\.css/);
  assert.match(h, /\/js\/main\.js/);
  assert.doesNotMatch(h, /search-trigger/);
});
```

- [ ] **Step 6: 运行测试 + 提交**

```bash
npx hexo generate && node --test tests/site.test.mjs
```

Expected: 1 pass（新闻动态链接断言尚未加）。再补一条后续 Task 扩展。

```bash
git add -A
git commit -m "Add wangxtech theme shell: layout, header/footer partials, CSS, test harness"
```

---

### Task 3: 首页板块移植（index.ejs）

**Files:**
- Modify: `themes/wangxtech/layout/index.ejs`
- Modify: `tests/site.test.mjs`（加板块断言）

**Interfaces:**
- Consumes: `tests/reference/homepage.html` 的 `<main>…</main>` 内容；`layout.ejs` 的 body 插槽
- Produces: 案例卡片链接 `/cases/it-ops-platform/`、`/cases/digital-ecosystem-cloud/`、`/cases/global-rd-delivery/`（Task 6 建对应页面）

- [ ] **Step 1: 移植 main 内容**

将基线 HTML 中 `<main>` 内全部板块（`hero-shell`、`trust-strip`、`value-strip`、`products`、`industries`、`cases`、`about-section`、`delivery-section`、`contact-section`）原样复制进 `index.ejs`（footer 已在 Task 2 抽走，勿重复），做以下修改：

1. 板块 id 保持 `top/products/industries/cases/about/delivery/contact` 不变（锚点依赖）
2. **产品 tab 重建（关键）**：基线 HTML 只有「工业数字化」一个 `.product-detail` 面板（React 单面板复用）。需从 `tests/reference/page.tsx.txt` 的 `productTabs` 数组（industrial / ai / software / operation 四项，含 eyebrow/title/description/image/points）**重建 4 个面板**：
   - 每个 tab 按钮加 `data-tab="<id>"`，首项（industrial）保留 `class="selected"`
   - 复制 4 份 `.product-detail` 面板，各加 `data-panel="<id>"`，按数组数据填充；首项面板原样，其余 3 个面板加 `style="display:none"`
   - 面板 HTML 结构以基线中的工业数字化面板为模板；四个 tab 按钮的图标 SVG 在基线 HTML 中都已存在（按钮区完整渲染），无需重建图标
3. 客户实践三张卡片：现状 `href="#contact"`，改为对应详情页：
   - IT 运维一体化平台 → `/cases/it-ops-platform/`
   - 数字化生态与云服务 → `/cases/digital-ecosystem-cloud/`
   - 全球协同研发交付 → `/cases/global-rd-delivery/`
4. 图片 `<img src>` 保持 `/images/…`（主题资产同路径，无需改）
5. 板块内 `href="#xxx"` 锚点保持原样（首页内跳转）；「联系项目团队」外链 `http://120.46.87.172/` 原样保留
6. JSX 残留语法检查：`className=` → `class=`，`{…}` 表达式 → 静态文本（基线 HTML 已是渲染后产物，正常无残留）

- [ ] **Step 2: 加测试断言**

`tests/site.test.mjs` 追加：

```javascript
test("homepage contains all sections", async () => {
  const h = await html("index.html");
  for (const id of ["products", "industries", "cases", "about", "delivery", "contact"]) {
    assert.match(h, new RegExp(`id="${id}"`));
  }
  assert.match(h, /\/cases\/it-ops-platform\//);
  assert.match(h, /\/cases\/digital-ecosystem-cloud\//);
  assert.match(h, /\/cases\/global-rd-delivery\//);
  assert.match(h, /\/images\/hero-industrial-refinery\.webp/);
});
```

- [ ] **Step 3: 视觉回归**

```bash
npm test
```

Expected: 2 pass。然后用 chrome-devtools MCP 打开 `http://localhost:4000/`（`npm run dev`），桌面 1512px + 移动 414px 截全页，与 `tests/reference/` 基线逐板块对比：布局、字号、配色、间距一致；差异仅限「搜索图标消失」「新闻动态入口出现」「案例卡片多查看详情链接」三处预期项。

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "Port homepage sections to index.ejs"
```

---

### Task 4: main.js 交互（产品 tab + 汉堡菜单）

**Files:**
- Create: `themes/wangxtech/source/js/main.js`
- Modify: `tests/site.test.mjs`（加 JS 存在性断言）

**Interfaces:**
- Consumes: Task 3 的 tab 结构（`.product-tabs button[data-tab]` 与面板 `[data-panel]`）、header 的 `.menu-trigger` 与 `.mobile-nav`

- [ ] **Step 1: 写 main.js**

```javascript
// 产品 tab 切换
document.querySelectorAll(".product-tabs button[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".product-tabs button").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    document.querySelectorAll("[data-panel]").forEach((p) => {
      p.style.display = p.dataset.panel === btn.dataset.tab ? "" : "none";
    });
  });
});

// 移动端汉堡菜单
const menuTrigger = document.querySelector(".menu-trigger");
const mobileNav = document.querySelector(".mobile-nav");
if (menuTrigger && mobileNav) {
  menuTrigger.addEventListener("click", () => {
    mobileNav.classList.toggle("open");
  });
  mobileNav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => mobileNav.classList.remove("open"));
  });
}
```

- [ ] **Step 2: 补 CSS 开关规则**

`themes/wangxtech/source/css/wangxtech.css` 的移动端媒体查询中，`.mobile-nav` 原为 React 条件渲染控制显隐；现改为 class 控制，在对应媒体查询内追加：

```css
.mobile-nav { display: none; }
.mobile-nav.open { display: flex; }
```

（检查原有 `.mobile-nav` 规则，确保非移动端视口下 `.mobile-nav.open` 也不显示——原媒体查询范围外 `display: none` 保持。）

- [ ] **Step 3: 浏览器验证 + 提交**

`npm test` 后，chrome-devtools MCP 打开 `http://localhost:4000/`：点击产品 tab 4 项，面板内容随之切换；窗口缩到 414px，点汉堡图标菜单展开、点链接收起。

```bash
git add -A
git commit -m "Add vanilla JS for product tabs and mobile menu"
```

---

### Task 5: 新闻动态（列表 + 详情 + 示例）

**Files:**
- Create: `themes/wangxtech/layout/news.ejs`
- Create: `themes/wangxtech/layout/post.ejs`
- Create: `source/news/index.md`
- Create: `source/_posts/2026-07-22-site-relaunch.md`
- Modify: `tests/site.test.mjs`

**Interfaces:**
- Consumes: `layout.ejs`；`_config.yml` 的 permalink `news/:title/`
- Produces: 路由 `/news/`、`/news/site-relaunch/`；header 的「新闻动态」链接目标（Task 2 已建）

- [ ] **Step 1: news.ejs（列表模板）**

```html
<section class="news-list section-space">
  <div class="page-width">
    <p class="section-kicker">新闻动态</p>
    <h1>公司新闻与动态</h1>
    <ul class="news-items">
      <% site.posts.sort('date', -1).forEach(function(post) { %>
        <li>
          <a href="<%- url_for(post.path) %>"><%= post.title %></a>
          <time datetime="<%= post.date.toISOString() %>"><%= date(post.date, 'YYYY-MM-DD') %></time>
          <% if (post.summary) { %><p><%= post.summary %></p><% } %>
        </li>
      <% }) %>
    </ul>
  </div>
</section>
```

- [ ] **Step 2: post.ejs（详情模板）**

```html
<article class="news-detail section-space">
  <div class="page-width">
    <p class="section-kicker">新闻动态</p>
    <h1><%= page.title %></h1>
    <time datetime="<%= page.date.toISOString() %>"><%= date(page.date, 'YYYY-MM-DD') %></time>
    <div class="article-body">
      <%- page.content %>
    </div>
    <p><a href="<%- url_for('/news/') %>">← 返回新闻列表</a></p>
  </div>
</article>
```

- [ ] **Step 3: 列表页 + 示例新闻**

`source/news/index.md`：

```markdown
---
title: 新闻动态
layout: news
---
```

`source/_posts/2026-07-22-site-relaunch.md`：

```markdown
---
title: 上海网橙官网全新改版上线
date: 2026-07-22
summary: 官网完成技术架构升级，全新上线，后续将持续发布公司动态与行业实践。
---

上海网橙信息技术有限公司官网完成全新改版，今日正式上线。

本次改版聚焦内容呈现与访问体验优化。后续我们将在这里持续发布公司动态、项目进展与行业实践，欢迎关注。

（示例新闻，正式发布前请替换为真实内容。）
```

- [ ] **Step 4: 加测试断言**

`tests/site.test.mjs` 追加：

```javascript
test("news list and detail render", async () => {
  const list = await html("news/index.html");
  assert.match(list, /公司新闻与动态/);
  assert.match(list, /site-relaunch/);
  const detail = await html("news/site-relaunch/index.html");
  assert.match(detail, /上海网橙官网全新改版上线/);
  assert.match(detail, /返回新闻列表/);
});
```

- [ ] **Step 5: 补列表/详情页样式 + 运行测试**

`wangxtech.css` 追加（风格沿用现有变量）：

```css
.news-items { list-style: none; padding: 0; }
.news-items li { padding: 22px 0; border-bottom: 1px solid var(--line); }
.news-items a { font-size: 18px; font-weight: 600; }
.news-items time { display: block; color: var(--muted); font-size: 13px; margin-top: 6px; }
.news-detail h1 { margin-bottom: 8px; }
.news-detail time { color: var(--muted); font-size: 14px; }
.article-body { margin: 28px 0; line-height: 1.9; }
```

```bash
npm test
```

Expected: 3 pass。

- [ ] **Step 6: 提交**

```bash
git add -A
git commit -m "Add news section: list, detail, sample post"
```

---

### Task 6: 客户案例详情页

**Files:**
- Create: `themes/wangxtech/layout/case.ejs`
- Create: `source/cases/it-ops-platform.md`、`source/cases/digital-ecosystem-cloud.md`、`source/cases/global-rd-delivery.md`
- Modify: `tests/site.test.mjs`

**Interfaces:**
- Consumes: `layout.ejs`；Task 3 首页卡片链接的三个 slug
- Produces: 路由 `/cases/it-ops-platform/`、`/cases/digital-ecosystem-cloud/`、`/cases/global-rd-delivery/`

- [ ] **Step 1: case.ejs**

```html
<article class="case-detail section-space">
  <div class="page-width">
    <p class="section-kicker">客户实践<% if (page.industry) { %> · <%= page.industry %><% } %></p>
    <h1><%= page.title %></h1>
    <div class="article-body">
      <%- page.content %>
    </div>
    <p><a href="<%- url_for('/#cases') %>">← 返回客户实践</a></p>
  </div>
</article>
```

- [ ] **Step 2: 三个案例 Markdown**

`source/cases/it-ops-platform.md`：

```markdown
---
title: IT 运维一体化平台
layout: case
industry: 能源化工
summary: 以监控、流程、自动化、云资源与配置管理为核心，建立统一、可追溯的 IT 运营体系。
---

为能源化工行业客户建设 IT 运维一体化平台，整合监控、流程、自动化、云资源与配置管理，建立统一、可追溯的 IT 运营体系。

（案例详情待补充：项目背景、实施范围、关键成果与客户收益。）
```

`source/cases/digital-ecosystem-cloud.md`：

```markdown
---
title: 数字化生态与云服务
layout: case
industry: 智能汽车
summary: 参与车载互联、个人数据管理、云生态、数字商城及售后服务等核心体验建设。
---

为智能汽车领域客户参与数字化生态与云服务建设，覆盖车载互联、个人数据管理、云生态、数字商城及售后服务等核心体验。

（案例详情待补充：项目背景、实施范围、关键成果与客户收益。）
```

`source/cases/global-rd-delivery.md`：

```markdown
---
title: 全球协同研发交付
layout: case
industry: 工业 4.0
summary: 为工业企业研发中心，提供咨询、测试及技术服务，支持多区域团队协作。
---

为工业 4.0 客户的全球研发中心提供咨询、测试及技术服务，支持多区域团队协同研发与交付。

（案例详情待补充：项目背景、实施范围、关键成果与客户收益。）
```

- [ ] **Step 3: 加测试断言**

`tests/site.test.mjs` 追加：

```javascript
test("case detail pages render", async () => {
  for (const slug of ["it-ops-platform", "digital-ecosystem-cloud", "global-rd-delivery"]) {
    const h = await html(`cases/${slug}/index.html`);
    assert.match(h, /客户实践/);
    assert.match(h, /返回客户实践/);
  }
  const itOps = await html("cases/it-ops-platform/index.html");
  assert.match(itOps, /IT 运维一体化平台/);
});
```

- [ ] **Step 4: 运行测试 + 提交**

```bash
npm test
```

Expected: 4 pass。chrome-devtools 抽查一个案例页视觉与全站一致。

```bash
git add -A
git commit -m "Add case study detail pages"
```

---

### Task 7: 全站链接审计 + 最终视觉回归

**Files:**
- Create: `tests/links.test.mjs`

**Interfaces:**
- Consumes: 全部已生成路由

- [ ] **Step 1: 链接审计测试**

创建 `tests/links.test.mjs`：

```javascript
import assert from "node:assert/strict";
import { readFile, readdir, access } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";

const pubRoot = new URL("../public/", import.meta.url).pathname;

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}

test("all internal links and assets resolve", async () => {
  const missing = [];
  for await (const file of walk(pubRoot)) {
    const h = await readFile(file, "utf8");
    const refs = [...h.matchAll(/(?:href|src)="(\/[^"#]*)"/g)].map((m) => m[1]);
    for (const ref of refs) {
      const target = ref.endsWith("/") ? ref + "index.html" : ref;
      try {
        await access(join(pubRoot, target));
      } catch {
        missing.push(`${file.replace(pubRoot, "")} -> ${ref}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});
```

```bash
npm test
```

Expected: 5 pass（含本测试）。若报缺失：修链接或补页面。

- [ ] **Step 2: 最终视觉回归**

chrome-devtools MCP：`http://localhost:4000/` 桌面 1512px + 移动 414px 全页截图，对照 `tests/reference/` 基线；再截 `/news/`、`/news/site-relaunch/`、`/cases/it-ops-platform/` 确认风格统一（kicker、标题、行宽、配色与首页一致）。

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "Add site-wide link audit test"
```

---

### Task 8: 文档更新（README + DEPLOYMENT.md）

**Files:**
- Modify: `README.md`
- Modify: `docs/DEPLOYMENT.md`

- [ ] **Step 1: README 重写**

`README.md` 主体替换为：

```markdown
# wangxtech.com — 上海网橙官网

Hexo 静态站点。官网：https://wangxtech.com

## 开发

\`\`\`bash
npm install
npm run dev      # hexo server，http://localhost:4000
\`\`\`

## 内容

- 新闻：`npx hexo new news "标题"`（生成到 `source/_posts/`），或手动建 `YYYY-MM-DD-<英文-slug>.md`
- 案例：复制 `scaffolds/case.md` 到 `source/cases/<英文-slug>.md`，front-matter 填 `layout: case`
- 首页板块：编辑 `themes/wangxtech/layout/index.ejs`

## 构建与部署

\`\`\`bash
npm run build    # hexo generate → public/
npm test         # 构建 + 结构/链接断言
\`\`\`

部署见 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。
```

- [ ] **Step 2: DEPLOYMENT.md 更新**

在 `docs/DEPLOYMENT.md` 中：

1. 「2. 架构总览」技术栈描述：vinext/Next.js → Hexo 静态站点，容器只需 nginx 托管 `public/`，不再需要 Node 运行时跑应用
2. 「5.1 本地打包」「5.2 上传并部署」中的构建命令：`npm ci && npm run build` 不变（script 名一致），产物说明从 `dist/` 改为 `public/`；服务器端「装依赖 + 构建」步骤保留（hexo generate 需在服务器或 CI 执行），容器内只需 COPY `public/`
3. 「3. 目录与组件清单」应用目录内容描述同步更新

保持文档既有结构与中文风格，只改事实性内容。

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "Update README and deployment doc for Hexo"
```

---

## Self-Review 记录

- Spec 覆盖：复刻（T3/T4）、新闻（T5）、案例（T6）、目录约定（T1）、部署文档（T8）、验证（T2/T7）均有对应 Task
- 顺序敏感点已锚定：T1 Step 2 先于 Step 3
- 测试命令统一 `npm test`（内含 hexo generate）
