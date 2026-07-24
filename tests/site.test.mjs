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
  assert.match(h, /<a class="active" href="\/#top">首页<\/a>/);
  assert.match(h, /<footer>/);
  assert.match(h, /\/css\/wangxtech\.css/);
  assert.match(h, /\/js\/main\.js/);
  assert.match(h, /aria-expanded="false"/);
  assert.match(h, /aria-controls="mobile-navigation"/);
  assert.match(h, /href="\/#products"/);
  assert.doesNotMatch(h, /search-trigger/);
});

test("homepage contains all sections", async () => {
  const h = await html("index.html");
  for (const id of ["products", "industries", "cases", "about", "delivery"]) {
    assert.match(h, new RegExp(`id="${id}"`));
  }
  assert.match(h, /\/cases\/it-ops-platform\//);
  assert.match(h, /\/cases\/digital-ecosystem-cloud\//);
  assert.match(h, /\/cases\/global-rd-delivery\//);
  assert.match(h, /\/images\/hero-industrial-refinery\.webp/);
});

test("news list and detail render", async () => {
  const list = await html("news/index.html");
  assert.match(list, /项目动态与行业文章/);
  assert.match(list, /公司动态/);
  assert.match(list, /行业观察/);
  assert.match(list, /实践方法/);
  for (const slug of ["site-relaunch", "industrial-project-scope", "ai-readiness-checklist"]) {
    assert.match(list, new RegExp(`/news/${slug}/`));
  }
  const detail = await html("news/site-relaunch/index.html");
  assert.match(detail, /上海网橙完成服务器上云及信创升级/);
  assert.match(detail, /服务器上云/);
  assert.match(detail, /信创适配升级/);
  assert.match(detail, /返回新闻与观点/);
  const aiDetail = await html("news/ai-readiness-checklist/index.html");
  assert.match(aiDetail, /五项基础条件/);
  assert.match(aiDetail, /知识是否可以整理/);
});

test("case detail pages render", async () => {
  for (const slug of ["it-ops-platform", "digital-ecosystem-cloud", "global-rd-delivery"]) {
    const h = await html(`cases/${slug}/index.html`);
    assert.match(h, /客户案例/);
    assert.match(h, /内容说明/);
    assert.match(h, /项目背景/);
    assert.match(h, /返回客户案例/);
    assert.doesNotMatch(h, /案例详情待补充/);
  }
  const itOps = await html("cases/it-ops-platform/index.html");
  assert.match(itOps, /IT 运维一体化平台/);
  assert.match(itOps, /73 个业务系统/);
  assert.match(itOps, /建设范围/);
  assert.match(itOps, /交付结果/);
});

test("contact page renders", async () => {
  const h = await html("contact/index.html");
  assert.match(h, /联系我们/);
  assert.match(h, /18621150935/);
  assert.match(h, /tel:18621150935/);
  assert.match(h, /董总/);
  assert.match(h, /致电联系/);
  assert.match(h, /扫码添加微信/);
  assert.doesNotMatch(h, /董经理/);
  assert.match(h, /\/images\/wechat-contact\.jpg/);
  assert.match(h, /\/images\/shanghai-skyline\.webp/);
  assert.doesNotMatch(h, /\/images\/industry-smart-manufacturing\.webp/);
  assert.match(h, /href="\/contact\/" aria-current="page"/);
  assert.match(h, /顾北东路 575 弄/);
});
