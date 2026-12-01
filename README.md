<p align="center">
    <img src="./web/public/favicon.svg" align="center" width="30%">
</p>
<p align="center"><h1 align="center">Telegram Files</h1></p>
<p align="center">
	<em><code>A self-hosted Telegram file downloader for continuous, stable, and unattended downloads.</code></em>
</p>
<p align="center">
	<img src="https://img.shields.io/github/license/jianghugs/telegram-files?style=default&logo=opensourceinitiative&logoColor=white&color=0080ff" alt="license">
	<img src="https://img.shields.io/github/last-commit/jianghugs/telegram-files?style=default&logo=git&logoColor=white&color=0080ff" alt="last-commit">
</p>
<p align="center">
    <b><a href="README.md">English</a> · <a href="README.zh-CN.md">中文</a></b>
</p>
<br>

## 🔗 Table of Contents

- [📍 Overview](#-overview)
- [🧩 Screenshots](#-screenshots)
- [🚀 Getting Started](#-getting-started)
- [⚙️ Configuration](#️-configuration)
- [🧩 Optional Modules](#-optional-modules)
- [📚 Documentation](#-documentation)
- [⌨️ Development](#️-development)
- [🎗 License](#-license)
- [🆗 FAQs](#-faqs)

---

## 📍 Overview

* Seamless file downloads from Telegram channels and groups
* Multiple Telegram accounts managed and downloading simultaneously
* Pause and resume downloads anytime, with automatic transfer to a destination
* Instant preview of downloaded videos and images
* Rule based automation: filter expressions decide what to keep, transfer policies decide where it lands
* Fully responsive UI with mobile access, PWA and offline support
* Fetch files from Telegram share links
* Bilingual interface — switch between 中文 and English at any time
* Sort the file list by live download speed

---

## 🧩 Screenshots

<div align="center">
    <img src="./misc/preview-files-pc.gif" width="70%">
    <img src="./misc/preview-files-mobile.gif" width="17.6%">
</div>

<details closed>
<summary>More Screenshots</summary>
<div align="center">
    <img src="./misc/screenshot-3.png" align="center" style="width: 300px; height: 500px;">
    <img src="./misc/screenshot-4.png" align="center" style="width: 300px; height: 500px;">
</div>

<div align="center">
    <img src="./misc/screenshot.png" align="center" width="40%">
    <img src="./misc/screenshot-2.png" align="center" width="40%">
</div>
</details>

## 🚀 Getting Started

Before getting started with telegram-files, you should apply a telegram api id and hash. You can apply for it on
the [Telegram API](https://my.telegram.org/apps) page.

**⚡ Using the published image (Recommended)**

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

**Using `docker-compose`**

Copy [docker-compose.yaml](docker-compose.yaml) and [.env.example](.env.example) to your project directory, fill in the
Telegram credentials in `.env`, then:

```sh
docker compose up -d --build
```

The compose file builds the image locally from [Dockerfile](Dockerfile). If you want to run the published
image instead, replace the `build:` block of the `telegram-files` service with
`image: jianghugs/telegram-files:0.4.5`.

**⚡ Building from source**

```sh
docker build -t telegram-files:local .
```

> **Security note:** Management APIs, file previews, and WebSockets require an administrator session. Use HTTPS,
> configure `HTTP_ALLOWED_ORIGINS`, and complete the first-administrator bootstrap before exposing the service.

On the first start, the API prints a 15-minute one-time bootstrap code. Open the UI from loopback or the same private
LAN and create the first administrator before exposing the service. A reverse proxy must preserve
`X-Real-IP`, `X-Forwarded-Host`, and `X-Forwarded-Proto`; the bundled Nginx configuration already does this.

Password recovery is local-only and revokes every active session:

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

## ⚙️ Configuration

All settings are environment variables. The full list with comments lives in [.env.example](.env.example); the ones that
matter most:

| Variable | Default | Description |
| --- | --- | --- |
| `TELEGRAM_API_ID` / `TELEGRAM_API_HASH` | — | **Required.** Credentials from [my.telegram.org](https://my.telegram.org/apps) |
| `APP_ENV` | `prod` | Runtime environment |
| `APP_ROOT` | `/app/data` | Data root; the default SQLite database is `$APP_ROOT/data.db` |
| `LOG_LEVEL` | `INFO` | Application log level |
| `TELEGRAM_LOG_LEVEL` | `0` | TDLib log verbosity (0–5) |
| `HTTP_HOST` | `0.0.0.0` | Listen address of the API |
| `HTTP_SECURE_COOKIES` | `false` | Set to `true` when served over HTTPS |
| `HTTP_ALLOWED_ORIGINS` | — | Extra allowed origins for the UI |
| `AUTH_LOGIN_ATTEMPTS_PER_MINUTE` | `10` | Login rate limit |
| `FILE_READS_PER_MINUTE` | `120` | File read rate limit |
| `MIN_FREE_GB` | `10` | Stop starting new auto downloads when free space on `APP_ROOT` drops below this value (GiB); `0` disables the guard |
| `RESUME_FREE_GB` | `15` | Resume auto downloads once free space is back above this value (GiB) |
| `FILE_MISSING_CHECK_INTERVAL_SECONDS` | `600` | Remove completed records whose local file no longer exists; check interval in seconds, `0` disables |
| `PUID` / `PGID` | `0` | Owner of the files inside the mounted volume |
| `NGINX_PORT` | `80` | Port the bundled Nginx listens on |
| `DB_TYPE` / `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | — | Use MySQL or PostgreSQL instead of SQLite |
| `OPENAI_API_KEY` / `OPENAI_MODEL` / `OPENAI_BASE_URL` | `gpt-4o-mini` | Only needed for the `GROUP_BY_AI` transfer policy |
| `SHARE_ENABLED` and other `SHARE_*` | `false` | Shared-node module, see below |
| `QBITTORRENT_*` | — | Only for the `share` profile |

## 🧩 Optional Modules

**External database.** The compose file ships MySQL and PostgreSQL services behind profiles. Set the `DB_*` variables,
back up your data, then start the matching profile:

```sh
docker compose --profile postgres up -d     # or: --profile mysql
```

Migration steps from an existing SQLite database are described in the
[migration guide](misc/sqlite-to-mysql-or-postgres-migration-guide.md).

**Shared-node module.** Off by default. Requires `SHARE_ENABLED=true`,
`SECRET_STORE_MASTER_KEY` (generate with `openssl rand -base64 32`) and an HTTPS `SEED_PLATFORM_URL`. The
`share` profile additionally starts a qBittorrent companion container used to seed and fetch shared content.

**Automation rules.** Filter expressions control which messages are kept; transfer policies (direct, group by chat,
group by type, group by AI) decide the destination and layout. See the
[filter expression guide](misc/filter-expression-guide.md).

## 📚 Documentation

- [Filter expression guide](misc/filter-expression-guide.md) — the JEXL expression language used by automation rules
- [SQLite → MySQL / PostgreSQL migration guide](misc/sqlite-to-mysql-or-postgres-migration-guide.md)

---

## ⌨️ Development

### ☑️ Prerequisites

- **Programming Language:** JDK 25, TypeScript
- **Package Manager:** Gradle 9.8.2 via the included wrapper, npm
- **Container Runtime:** Docker

### ⚙️ Installation

```sh
git clone https://github.com/jianghugs/telegram-files
cd telegram-files
```

**Using `npm`** (web UI)

```sh
cd web
npm install
npm run dev
```

**Using `gradle`** (API)

```sh
cd api
./gradlew build
```

**Using `docker`** (full stack)

```sh
docker build -t telegram-files:local .
```

The prebuilt TDLib natives are committed under `tdlib/linux_amd64` and `tdlib/linux_arm64`, so no TDLib compilation is
required to build the image.

---

## 🎗 License

This project is protected under the MIT License. For more details, refer to the [LICENSE](LICENSE) file.

---

## 🆗 FAQs

**Q.** The web spoiler effect is static. How to fix it?

**A.** The blur uses the CSS Houdini Paint API, which is not available in every browser and only works over HTTPS.
<details closed>
<summary>Workaround for plain HTTP deployments</summary>

Open `chrome://flags`, search for `Insecure origins treated as secure`, and add the address of the page to the list.
</details>

**Q.** How do I use the telegram-files maintenance tool?

**A.** Stop the telegram-files container first, then run the `tfm` entrypoint (**stop the container before running it**):
<details closed>
<summary>Command</summary>

```shell
docker run --rm \
  --entrypoint tfm \
  -v $(pwd)/data:/app/data \
  -e APP_ROOT=${APP_ROOT:-/app/data} \
  -e TELEGRAM_API_ID=${TELEGRAM_API_ID} \
  -e TELEGRAM_API_HASH=${TELEGRAM_API_HASH} \
  jianghugs/telegram-files:0.4.5 ${Maintenance Command}
```

**Maintenance Command:**

- `album-caption`: Fix missing caption for album messages created before `0.1.15`.
- `thumbnail`: Fix missing clear thumbnails.
- `admin reset-password <username>`: Issue a one-time local administrator recovery code and revoke active sessions.
- `admin apply-reset <username>`: Apply the recovery code and set a new administrator password interactively.
</details>

**Q.** Something is broken, where do I report it?

**A.** Open an issue at <https://github.com/jianghugs/telegram-files/issues> with logs and reproduction steps.
