# 部署文档 — wangxtech.com

上海网橙企业站的线上部署架构与运维流程。本文记录**不含密钥**的部署知识，密码/密钥见文末「凭据管理」。

最后更新：2026-07-23

---

## 1. 服务器与登录

| 项 | 值 |
|---|---|
| 公网 IP | `45.78.235.149` |
| SSH 端口 | `22` |
| 登录用户 | `root` |
| 操作系统 | Linux（详见服务器） |
| 管理面板 | 1Panel |

**登录方式**
```bash
ssh root@45.78.235.149
```

> ⚠️ 密码**不写入本文档**。当前为密码登录，建议尽快改为 SSH key 登录（见文末「安全待办」）。密码向服务器管理员索取，或存放于团队密码管理器。

---

## 2. 架构总览

```
浏览器 -> https://wangxtech.com (443)
               |
               v
   OpenResty (1Panel 容器, host 网络)
   /opt/www/conf.d/wangxtech.conf   SSL + 静态托管
               |
               v  root /opt/apps/wangxtech/public
   纯静态文件（Hexo generate 产物）
```

站点为 **Hexo 静态站点**：构建产物 `public/` 由 nginx（OpenResty）直接托管，**无需 Node 运行时跑应用**。容器内不再有应用进程，只在部署时执行 `hexo generate` 生成静态文件（或本地构建后上传 `public/`）。

### 关键设计原则

**应用目录与 1Panel 网站目录必须分离。**
- `/opt/www/sites/wangxtech` 是 **1Panel 网站目录**（含 `index/ log/ ssl/`），1Panel 会管理它，**不要把应用代码放这里**——否则 1Panel 操作时会清空代码（曾因此导致整站 502）。
- `/opt/apps/wangxtech` 是 **应用目录**，1Panel 不碰，源码与构建产物都在这里维护。

---

## 3. 目录与组件清单

### 应用目录 `/opt/apps/wangxtech`
项目源码 + `node_modules` + `public/`（Hexo 构建产物，nginx 直接托管）。

### OpenResty 配置（1Panel 管理）
| 宿主机路径 | 作用 |
|---|---|
| `/opt/www/conf.d/wangxtech.conf` | 站点 nginx 配置（反代 + SSL + 跳转） |
| `/opt/www/conf.d/wangxtech.conf.bak` | 改 https 前的备份 |
| `/opt/1panel/apps/openresty/openresty/conf/ssl/` | SSL 证书目录 |
| `/opt/1panel/apps/openresty/openresty/root/` | acme webroot（续期验证用） |

### 容器
| 容器名 | 镜像 | 作用 |
|---|---|---|
| `1Panel-openresty-1Vm7` | `1panel/openresty:1.31.1.1-0-noble` | 静态托管 + SSL（host 网络） |

> 静态站点无应用进程容器。如需在服务器端构建，临时用 Node 环境（本地或一次性容器）执行 `npm install && npm run build` 生成 `public/`。

---

## 4. 域名与 HTTPS

| 域名 | 行为 |
|---|---|
| `https://wangxtech.com` | **主域名**，提供服务 |
| `https://www.wangxtech.com` | 301 跳转到裸域 |
| `http://wangxtech.com` | 301 跳转 https 裸域 |
| `http://www.wangxtech.com` | 301 跳转 https 裸域 |

**SSL 证书**
- CA：Let's Encrypt
- 覆盖：`wangxtech.com` + `www.wangxtech.com`
- 有效期：90 天，**自动续期**已配置（acme.sh，续期后自动 `nginx -s reload`）
- 续期工具：`/root/.acme.sh/acme.sh`
- 续期窗口：由 acme.sh 根据 ARI 自动选取

---

## 5. 标准部署流程

### 5.1 本地打包

从项目根目录打包，**必须排除**以下内容：
```bash
tar czf /tmp/wangxtech-deploy.tar.gz \
  --exclude='node_modules' \
  --exclude='.git' \
  --exclude='public' \
  --exclude='.superpowers' \
  --exclude='branding' \
  --exclude='tests' \
  --exclude='tmp' \
  --exclude='*.pdf' \
  --exclude='.DS_Store' \
  --exclude='._*' \
  -C <项目父目录> wangxtech.com
```

> `public/` 是构建产物（不打包进 tar，部署时在服务器上重新生成或本地构建后单独上传）。

### 5.2 上传并部署到服务器

```bash
# 1. 上传
scp /tmp/wangxtech-deploy.tar.gz root@45.78.235.149:/tmp/

# 2. 解包到应用目录 + 装依赖 + 构建（在服务器上）
ssh root@45.78.235.149 '
  cd /opt/apps/wangxtech &&
  tar xzf /tmp/wangxtech-deploy.tar.gz --strip-components=1 --no-same-owner &&
  find . -name "._*" -delete &&
  npm install --no-audit --no-fund &&
  npm run build &&
  rm -f /tmp/wangxtech-deploy.tar.gz
'

# 3. reload nginx 加载新产物（静态文件无需重启容器进程）
ssh root@45.78.235.149 'docker exec 1Panel-openresty-1Vm7 nginx -s reload'
```

> 若做**全量覆盖更新**：解包前先备份旧目录，或先 `rm -rf /opt/apps/wangxtech/*` 再解包（确保干净）。注意：`rm -rf` 后网站根会临时为空，nginx 暂时 404，构建完成即恢复。

### 5.3 验证

```bash
# 公网 https
curl -s -o /dev/null -w "%{http_code}\n" https://wangxtech.com/
# 应返回 200

# 图片资源（历史曾 502 的点）
curl -s -o /dev/null -w "%{http_code}\n" https://wangxtech.com/images/hero-industrial-refinery.png
# 应返回 200
```

---

## 6. nginx 托管配置（当前生效）

静态站点由 OpenResty 直接托管 `public/`。站点 nginx 配置（`/opt/www/conf.d/wangxtech.conf` 的 443 server）root 指向：

```
root /opt/apps/wangxtech/public;
index index.html;
```

**要点**
- 无应用进程容器，nginx 直接读 `public/` 下的静态文件
- 改了内容后，重新 `npm run build`（本地或服务器）生成新 `public/`，再 `nginx -s reload` 生效
- 静态文件更新后若浏览器仍显示旧内容，检查第 8 节缓存策略

### 改 root 路径等 nginx 参数
```bash
docker exec 1Panel-openresty-1Vm7 nginx -t   # 校验配置
docker exec 1Panel-openresty-1Vm7 nginx -s reload
```

---

## 7. 常见问题排查

### 访问域名 502 / 图片不加载
1. 检查 OpenResty 容器是否在跑：`docker ps | grep openresty`
2. 检查 `public/` 是否有内容（images/、css/ 等）：
   `ssh root@45.78.235.149 'ls /opt/apps/wangxtech/public/'`
3. 若 public 缺失或过期：进 `/opt/apps/wangxtech` 重新 `npm run build`
4. 查 nginx 错误日志：`docker exec 1Panel-openresty-1Vm7 tail -20 /www/sites/wangxtech/log/error.log`

### 静态文件更新后浏览器仍显示旧内容
- 见第 8 节：静态资源有 1 年长缓存。HTML 默认不缓存，若仍显示旧页面，确认 nginx 已 `nginx -s reload` 并检查 HTML 的缓存头

### 代码被莫名清空
- 检查是否误把代码放回了 `/opt/www/sites/wangxtech`（1Panel 网站目录，会被覆盖）。应用代码必须放 `/opt/apps/wangxtech`。

### HTTPS 证书过期
- acme.sh 自动续期，正常无需干预
- 手动续期：`~/.acme.sh/acme.sh --renew -d wangxtech.com --ecc --force`

---

## 8. 图片优化与缓存

首页图片合计曾达 13.2MB（PNG），首屏加载慢。已做以下优化，全站图片降至 ~1MB，首屏回访接近秒开。

### 已实施的优化

1. **PNG → WebP（q80）**
   - 7 张场景图 + 3 张 brand 图全部转 WebP，体积降约 **92%**（单张 1.7MB→94KB）
   - 转换命令：`cwebp -q 80 input.png -o output.webp`
   - PNG 保留作 og 图 / favicon / logo-symbol 兜底（社交分享和浏览器图标要求 PNG 兼容性）
2. **懒加载**
   - 视口外的 `<img>` 加 `loading="lazy"`
   - **首屏图不加 lazy**（hero 背景 + 顶部 logo 要立即加载，加了反而延迟）
3. **长缓存（nginx 层）**
   - 静态资源（图片/svg/字体）`Cache-Control: public, max-age=31536000, immutable`
   - 见下方 nginx 配置

### 缓存配置在 nginx，不在应用层

> ⚠️ 静态站点无应用层缓存控制。图片/CSS/JS 的长缓存全部在 **nginx（OpenResty）层**设置。

缓存 location 配置在 `/opt/www/conf.d/wangxtech.conf` 的 **443 主域 server** 内（注意：必须放 443 server，放 80 server 无效，因为 80 全部 301 跳走了）：

```nginx
# 静态资源长缓存(隐藏后端的短缓存头, 强制1年)
location ~* \.(webp|png|jpe?g|gif|svg|ico|woff2?|ttf|eot)$ {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_hide_header Cache-Control;      # 后端 Node 自带 max-age=3600, 必须先隐藏
    proxy_hide_header Expires;
    expires 1y;
    add_header Cache-Control "public, max-age=31536000, immutable" always;
    access_log off;
}
```

> 关键：`proxy_hide_header` 必不可少。nginx 的 `add_header` 是**追加**而非覆盖，若不先隐藏后端的 `Cache-Control`，浏览器会同时收到两条，取到后端那条 1 小时的。

### 重新生成 WebP（新增/替换图片后）

```bash
# 本机(需 cwebp)，主题资产在 themes/wangxtech/source/images/
cd themes/wangxtech/source
for f in images/*.png; do cwebp -q 80 "$f" -o "${f%.png}.webp"; done
for f in brand/*.png;  do cwebp -q 90 "$f" -o "${f%.png}.webp"; done
```

转换后引用该图的 Hexo 模板（`themes/wangxtech/layout/*.ejs`）里的 `<img src>` 要同步改为 `.webp`，再 `npm run build` 重新生成 `public/`。

### 进一步优化（未实施，按需）

- **响应式图片（srcset）**：手机不下载 2K 大图，移动端再省约 50%
- **Cloudflare CDN**：服务器在海外，国内访问 1.5–3s 延迟是物理距离所致，CDN 缓存到国内边缘节点是治本方案
- **hero 图 preload**：`<link rel="preload" as="image">` 让 hero 优先于其他资源

---

## 9. 安全待办

- [ ] **改 root 密码**：本次部署密码曾在沟通渠道中明文出现，应立即更换
- [ ] **改用 SSH key 登录**：禁用密码登录，key 指纹记录到本文档
- [ ] 确认服务器防火墙仅开放必要端口（22、80、443）

## 10. 凭据管理

本文档**不存放任何密码、密钥、token**。凭据存放原则：
- 服务器 root 密码 → 团队密码管理器（如 1Password / Bitwarden）
- SSL 私钥 → 已在服务器 `/opt/1panel/apps/openresty/openresty/conf/ssl/`，不外传
- 应用无数据库/第三方密钥依赖（当前为纯展示站）

> 若后续接入数据库、API key 等，密钥通过环境变量注入容器，**不写入代码、不写入本文档**。
