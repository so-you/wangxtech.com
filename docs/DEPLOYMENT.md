# 部署文档 — wangxtech.com

上海网橙企业站的线上部署架构与运维流程。本文记录**不含密钥**的部署知识，密码/密钥见文末「凭据管理」。

最后更新：2026-07-21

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
   /opt/www/conf.d/wangxtech.conf   反代 + SSL
               |
               v  proxy_pass http://127.0.0.1:3000
   Node 容器 "wangxtech" (vinext 生产模式)
   挂载 /opt/apps/wangxtech -> /app
   入口 npm start  (vinext start, 端口 3000)
```

### 关键设计原则

**应用目录与 1Panel 网站目录必须分离。**
- `/opt/www/sites/wangxtech` 是 **1Panel 网站目录**（含 `index/ log/ ssl/`），1Panel 会管理它，**不要把应用代码放这里**——否则 1Panel 操作时会清空代码（曾因此导致整站 502）。
- `/opt/apps/wangxtech` 是 **Node 应用目录**，1Panel 不碰，所有代码维护都在这里。

---

## 3. 目录与组件清单

### 应用目录 `/opt/apps/wangxtech`
项目源码 + `node_modules` + `dist/`（构建产物）。容器通过 bind mount 把它挂到 `/app`。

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
| `wangxtech` | `1panel/node:22.22.1` | Node 应用（vinext 生产服务） |
| `1Panel-openresty-1Vm7` | `1panel/openresty:1.31.1.1-0-noble` | 反向代理 + SSL（host 网络） |

### 1Panel Node 运行时配置（仅作记录，当前未使用其 run.sh）
`/opt/1panel/runtime/node/wangxtech/`
- `.env` — 容器参数（`CODE_DIR`、`EXEC_SCRIPT` 等）
- `run.sh` — 1Panel 默认启动脚本

> 注意：当前容器**未走 1Panel 的 run.sh**（它会退出导致容器停止），而是用 `npm start` 作为直接入口。见下方「容器配置」。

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
  --exclude='dist' \
  --exclude='.vinext' \
  --exclude='.wrangler' \
  --exclude='branding' \
  --exclude='tests' \
  --exclude='examples' \
  --exclude='tmp' \
  --exclude='*.pdf' \
  --exclude='.DS_Store' \
  --exclude='._*' \
  -C <项目父目录> wangxtech.com
```

> ⚠️ **不要排除 `.openai/` 和 `build/`** —— 它们是构建必需的源码（`vite.config.ts` 直接 import）。早期打包曾误排，导致服务器构建报 `UNRESOLVED_IMPORT`。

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

# 3. 重启容器加载新产物
ssh root@45.78.235.149 'docker restart wangxtech'
```

> 若做**全量覆盖更新**：解包前先备份旧目录，或先 `rm -rf /opt/apps/wangxtech/*` 再解包（确保干净）。注意：`rm -rf` 后容器挂载点会临时为空，但容器自身进程不受影响，重启后读新代码。

### 5.3 验证

```bash
# 容器内
ssh root@45.78.235.149 'docker exec wangxtech sh -c "curl -s -o /dev/null -w %{http_code} http://localhost:3000/"'
# 应返回 200

# 公网 https
curl -s -o /dev/null -w "%{http_code}\n" https://wangxtech.com/
# 应返回 200

# 图片资源（历史曾 502 的点）
curl -s -o /dev/null -w "%{http_code}\n" https://wangxtech.com/images/hero-industrial-refinery.png
# 应返回 200
```

---

## 6. 容器配置（当前生效）

容器名 `wangxtech`，用如下参数创建（host 网络的 openresty 反代到它）：

```bash
docker run -d \
  --name wangxtech \
  --restart on-failure \
  --network 1panel-network \
  -p 3000:3000 \
  -v /opt/apps/wangxtech:/app \
  -w /app \
  1panel/node:22.22.1 \
  sh -c "npm start"
```

**要点**
- 入口是 `npm start`（`vinext start` 生产模式），**不是** 1Panel 的 run.sh（run.sh 执行完会退出导致容器停止）
- `--restart on-failure`：服务器重启后自动拉起
- 改了代码后，`docker restart wangxtech` 即可生效（vinext start 启动时读最新 dist/）

### 重建容器（仅在改挂载/端口等参数时）
```bash
docker rm -f wangxtech
# 再用上面的 docker run 重新创建
```

---

## 7. 常见问题排查

### 访问域名 502 / 图片不加载
1. 检查容器是否在跑：`docker ps | grep wangxtech`
2. 检查 `dist/client/` 是否有内容（images/、assets/、brand/）：
   `ssh root@45.78.235.149 'ls /opt/apps/wangxtech/dist/client/'`
3. 若 dist 缺失：进 `/opt/apps/wangxtech` 重新 `npm run build`
4. 查 nginx 错误日志：`docker exec 1Panel-openresty-1Vm7 tail -20 /www/sites/wangxtech/log/error.log`

### 容器Exited / 站点起不来
- 看日志：`docker logs --tail 30 wangxtech`
- 若日志空 + Exited(0)：多半是 run.sh 入口问题，确认容器是用 `npm start` 入口创建的（见第 6 节）
- 端口冲突（`EADDRINUSE :3000`）：`docker stop wangxtech` 后等几秒再 `docker start`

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

> ⚠️ 踩坑：`public/_headers` 在本项目**不生效**。vinext 的 standalone server 不实现 cloudflare-pages 的 `_headers` 约定，build 出的 `dist/client/_headers` 不会被应用。缓存必须在 **nginx 反代层**设置。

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
# 本机(需 cwebp)
cd public
for f in images/*.png; do cwebp -q 80 "$f" -o "${f%.png}.webp"; done
for f in brand/*.png;  do cwebp -q 90 "$f" -o "${f%.png}.webp"; done
```

转换后 `app/page.tsx` 里的 `<img src>` 要同步改为 `.webp`。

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
