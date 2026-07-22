# wangxtech.com — 上海网橙官网

Hexo 静态站点。官网：https://wangxtech.com

## 开发

```bash
npm install
npm run dev      # hexo server，http://localhost:4000
```

## 内容

- 新闻：`npx hexo new news "标题"`（生成到 `source/_posts/`），或手动建 `YYYY-MM-DD-<英文-slug>.md`
- 案例：复制 `scaffolds/case.md` 到 `source/cases/<英文-slug>.md`，front-matter 填 `layout: case`
- 首页板块：编辑 `themes/wangxtech/layout/index.ejs`

## 构建与部署

```bash
npm run build    # hexo generate → public/
npm test         # 构建 + 结构/链接断言
```

部署见 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。
