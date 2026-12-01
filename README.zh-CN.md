<p align="center">
    <img src="./web/public/favicon.svg" align="center" width="30%">
</p>
<p align="center"><h1 align="center">Telegram Files</h1></p>
<p align="center">
	<em><code>一个自托管的 Telegram 文件下载器，支持持续、稳定、无人值守地下载。</code></em>
</p>
<p align="center">
	<img src="https://img.shields.io/github/license/jianghugs/telegram-files?style=default&logo=opensourceinitiative&logoColor=white&color=0080ff" alt="license">
	<img src="https://img.shields.io/github/last-commit/jianghugs/telegram-files?style=default&logo=git&logoColor=white&color=0080ff" alt="last-commit">
</p>
<p align="center">
    <b><a href="README.md">English</a> · <a href="README.zh-CN.md">中文</a></b>
</p>
<br>

## 🔗 目录

- [📍 概览](#-概览)
- [🧩 截图](#-截图)
- [🚀 快速开始](#-快速开始)
- [⚙️ 配置](#️-配置)
- [🧩 可选模块](#-可选模块)
- [📚 文档](#-文档)
- [⌨️ 开发](#️-开发)
- [🎗 许可证](#-许可证)
- [🆗 常见问题](#-常见问题)

---

## 📍 概览

* 从 Telegram 频道和群组无缝下载文件
* 支持多个 Telegram 账号同时管理和下载文件
* 随时暂停和恢复下载，并自动将文件转移到指定目的地
* 已下载的视频和图片即时预览
* 规则化自动处理：过滤表达式决定保留哪些消息，转移策略决定文件落在哪里
* 完全响应式设计，移动端友好，支持 PWA 与离线访问
* 可通过 Telegram 分享链接抓取文件
* 界面中英双语，随时在中文与 English 之间切换
* 按实时下载速度排序文件列表

---

## 🧩 截图

<div align="center">
    <img src="./misc/preview-files-pc.gif" width="70%">
    <img src="./misc/preview-files-mobile.gif" width="17.6%">
</div>

<details closed>
<summary>更多截图</summary>
<div align="center">
    <img src="./misc/screenshot-3.png" align="center" style="width: 300px; height: 500px;">
    <img src="./misc/screenshot-4.png" align="center" style="width: 300px; height: 500px;">
</div>

<div align="center">
    <img src="./misc/screenshot.png" align="center" width="40%">
    <img src="./misc/screenshot-2.png" align="center" width="40%">
</div>
</details>

## 🚀 快速开始

开始使用 telegram-files 之前，需要先在 [Telegram API](https://my.telegram.org/apps) 页面申请 api id 和 api hash。

**⚡ 使用已发布的镜像（推荐）**

```sh
docker pull jianghugs/telegram-files:0.4.5
```

```shell
docker run -d \
  --name telegram-files \
  --restart always \
  -e APP_ENV=prod \
  -e APP_ROOT=/app/data \
  -e HTTP_SECURE_COOKIES=false \
  -e TELEGRAM_API_ID=$TELEGRAM_API_ID \
  -e TELEGRAM_API_HASH=$TELEGRAM_API_HASH \
  -p 6543:80 \
  -v ./data:/app/data \
  jianghugs/telegram-files:0.4.5
```

**使用 `docker-compose`**

将 [docker-compose.yaml](docker-compose.yaml) 和 [.env.example](.env.example) 复制到你的项目目录，在 `.env` 里填好 Telegram
凭据，然后运行：

```sh
docker compose up -d --build
```

compose 会用 [Dockerfile](Dockerfile) 在本地构建镜像。如果想直接用已发布的镜像，把 `telegram-files`
服务的 `build:` 段换成 `image: jianghugs/telegram-files:0.4.5`。

**⚡ 从源码构建**

```sh
docker build -t telegram-files:local .
```

> **安全提示：** 管理接口、文件预览和 WebSocket 都需要管理员会话。对外暴露服务前，请使用 HTTPS、配置
> `HTTP_ALLOWED_ORIGINS` 并完成首个管理员的初始化。

首次启动时，API 会打印一个 15 分钟有效的一次性初始化码。从回环地址或同一局域网打开界面并创建第一个管理员，再对外暴露服务。反向代理必须保留 `X-Real-IP`、`X-Forwarded-Host`、`X-Forwarded-Proto` 请求头；自带的 Nginx 配置已经处理了这些。

密码找回仅限本机操作，并会注销所有活跃会话：

```sh
docker run --rm --entrypoint tfm \
  -v ./data:/app/data \
  -e APP_ROOT=/app/data \
  -e TELEGRAM_API_ID=$TELEGRAM_API_ID \
  -e TELEGRAM_API_HASH=$TELEGRAM_API_HASH \
  jianghugs/telegram-files:0.4.5 admin reset-password owner
docker run --rm --entrypoint tfm \
  -v ./data:/app/data \
  -e APP_ROOT=/app/data \
  -e TELEGRAM_API_ID=$TELEGRAM_API_ID \
  -e TELEGRAM_API_HASH=$TELEGRAM_API_HASH \
  jianghugs/telegram-files:0.4.5 admin apply-reset owner
```

---

## ⚙️ 配置

所有配置都是环境变量，完整带注释的清单见 [.env.example](.env.example)，最常用的几项：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `TELEGRAM_API_ID` / `TELEGRAM_API_HASH` | — | **必填**，在 [my.telegram.org](https://my.telegram.org/apps) 申请 |
| `APP_ENV` | `prod` | 运行环境 |
| `APP_ROOT` | `/app/data` | 数据根目录；默认 SQLite 库在 `$APP_ROOT/data.db` |
| `LOG_LEVEL` | `INFO` | 应用日志级别 |
| `TELEGRAM_LOG_LEVEL` | `0` | TDLib 日志级别（0–5） |
| `HTTP_HOST` | `0.0.0.0` | API 监听地址 |
| `HTTP_SECURE_COOKIES` | `false` | 走 HTTPS 时设为 `true` |
| `HTTP_ALLOWED_ORIGINS` | — | 额外的界面允许来源 |
| `AUTH_LOGIN_ATTEMPTS_PER_MINUTE` | `10` | 登录频率限制 |
| `FILE_READS_PER_MINUTE` | `120` | 文件读取频率限制 |
| `MIN_FREE_GB` | `10` | 剩余空间低于该值（GiB）时不再发起新的自动下载，`0` 表示关闭 |
| `RESUME_FREE_GB` | `15` | 剩余空间回升到该值（GiB）以上时恢复自动下载 |
| `FILE_MISSING_CHECK_INTERVAL_SECONDS` | `600` | 本地文件已不存在时清理对应记录，检查间隔秒数，`0` 关闭 |
| `PUID` / `PGID` | `0` | 挂载卷内文件的所有者 |
| `NGINX_PORT` | `80` | 自带 Nginx 的监听端口 |
| `DB_TYPE` / `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | — | 使用 MySQL 或 PostgreSQL 替代 SQLite |
| `OPENAI_API_KEY` / `OPENAI_MODEL` / `OPENAI_BASE_URL` | `gpt-4o-mini` | 仅 `GROUP_BY_AI` 转移策略需要 |
| `SHARE_ENABLED` 等 `SHARE_*` | `false` | 共享节点模块，见下 |
| `QBITTORRENT_*` | — | 仅 `share` profile 使用 |

## 🧩 可选模块

**外部数据库。** compose 里的 MySQL 与 PostgreSQL 服务放在 profile 后面。设置好 `DB_*` 变量、备份好数据后，启动对应 profile：

```sh
docker compose --profile postgres up -d     # 或 --profile mysql
```

从已有 SQLite 库迁移的步骤见[迁移指南](misc/sqlite-to-mysql-or-postgres-migration-guide.md)。

**共享节点模块。** 默认关闭。需要 `SHARE_ENABLED=true`、`SECRET_STORE_MASTER_KEY`（用 `openssl rand -base64 32`
生成）以及 HTTPS 的 `SEED_PLATFORM_URL`。`share` profile 还会额外启动一个 qBittorrent 伴生容器，用于共享内容的做种与取回。

**自动化规则。** 过滤表达式决定保留哪些消息；转移策略（直接、按会话分组、按类型分组、AI 分组）决定目的地和目录结构。见[过滤表达式指南](misc/filter-expression-guide.md)。

## 📚 文档

- [过滤表达式指南](misc/filter-expression-guide.md) —— 自动化规则使用的 JEXL 表达式语法
- [SQLite → MySQL / PostgreSQL 迁移指南](misc/sqlite-to-mysql-or-postgres-migration-guide.md)

---

## ⌨️ 开发

### ☑️ 环境要求

- **编程语言：** JDK 25、TypeScript
- **包管理器：** Gradle 9.8.2（自带 wrapper）、npm
- **容器运行时：** Docker

### ⚙️ 安装

```sh
git clone https://github.com/jianghugs/telegram-files
cd telegram-files
```

**使用 `npm`**（Web 界面）

```sh
cd web
npm install
npm run dev
```

**使用 `gradle`**（API）

```sh
cd api
./gradlew build
```

**使用 `docker`**（完整服务）

```sh
docker build -t telegram-files:local .
```

预编译的 TDLib 原生库已提交在 `tdlib/linux_amd64` 与 `tdlib/linux_arm64`，构建镜像不需要自行编译 TDLib。

---

## 🎗 许可证

本项目采用 MIT 许可证，详见 [LICENSE](LICENSE) 文件。

---

## 🆗 常见问题

**Q.** 网页的 spoiler（模糊遮罩）是静态的，怎么解决？

**A.** 该模糊效果使用 CSS Houdini Paint API，并非所有浏览器都支持，且仅在 HTTPS 下生效。
<details closed>
<summary>HTTP 环境下的临时办法</summary>

打开 `chrome://flags`，搜索 `Insecure origins treated as secure`，把网页地址加进列表。
</details>

**Q.** 怎么使用 telegram-files 维护工具？

**A.** 先停止 telegram-files 容器，再用以下命令运行 `tfm` 入口（**运行前请先停止容器**）：
<details closed>
<summary>命令</summary>

```shell
docker run --rm \
  --entrypoint tfm \
  -v $(pwd)/data:/app/data \
  -e APP_ROOT=${APP_ROOT:-/app/data} \
  -e TELEGRAM_API_ID=${TELEGRAM_API_ID} \
  -e TELEGRAM_API_HASH=${TELEGRAM_API_HASH} \
  jianghugs/telegram-files:0.4.5 ${Maintenance Command}
```

**维护命令：**

- `album-caption`：修复 `0.1.15` 之前相册消息缺 caption 的问题。
- `thumbnail`：修复缺少清晰缩略图的问题。
- `admin reset-password <username>`：签发一次性本机管理员找回码，并注销活跃会话。
- `admin apply-reset <username>`：使用找回码并交互式设置新的管理员密码。
</details>

**Q.** 出问题了去哪里反馈？

**A.** 在 <https://github.com/jianghugs/telegram-files/issues> 提 issue，附上日志和复现步骤。
