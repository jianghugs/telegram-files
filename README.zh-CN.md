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
	<img src="https://img.shields.io/github/v/release/jianghugs/telegram-files?style=default&logo=git&logoColor=white&color=0080ff" alt="release">
</p>
<p align="center">
    <b><a href="README.md">English</a> · <a href="README.zh-CN.md">中文</a></b>
</p>
<br>

## 🔗 目录

- [📍 概览](#-概览)
- [🧩 截图](#-截图)
- [🚀 快速开始](#-快速开始)
- [⌨️ 开发](#-开发)
    - [☑️ 环境要求](#-环境要求)
    - [⚙️ 安装](#-安装)
- [📌 项目路线图](#-项目路线图)
- [🔰 参与贡献](#-参与贡献)
- [🎗 许可证](#-许可证)
- [🆗 常见问题](#-常见问题)

---

## 📍 概览

* 从 Telegram 频道和群组无缝下载文件
* 支持多个 Telegram 账号同时管理和下载文件
* 随时暂停和恢复下载，并自动将文件转移到指定目的地
* 已下载的视频和图片即时预览
* 完全响应式设计，移动端友好，支持 PWA（渐进式 Web 应用）与离线访问
* 可通过 Telegram 分享链接轻松抓取文件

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

**⚡ Docker 一键脚本（推荐）**

运行交互式脚本安装、配置、停止或更新 `telegram-files`（支持系统：Linux amd64/arm64）：

```sh
curl -fsSL https://raw.githubusercontent.com/jianghugs/telegram-files/main/scripts/deploy.sh | bash
```

<details closed>
<summary>脚本命令用法</summary>

也可以直接运行子命令：

```sh
./scripts/deploy.sh start    # 安装并启动服务
./scripts/deploy.sh stop     # 停止服务
./scripts/deploy.sh update   # 拉取最新镜像并重启
./scripts/deploy.sh restart  # 重启服务
./scripts/deploy.sh status   # 查看容器状态
./scripts/deploy.sh logs     # 查看实时日志
./scripts/deploy.sh config   # 修改环境配置
```

</details>

<br>

**使用 `docker`**
&nbsp; [<img align="center" src="https://img.shields.io/badge/Docker-2CA5E0.svg?style={badge_style}&logo=docker&logoColor=white" />](https://www.docker.com/)

```shell
docker run -d \
  --name telegram-files \
  --restart always \
  -e APP_ENV=${APP_ENV:-prod} \
  -e APP_ROOT=${APP_ROOT:-/app/data} \
  -e HTTP_SECURE_COOKIES=${HTTP_SECURE_COOKIES:-false} \
  -e TELEGRAM_API_ID=${TELEGRAM_API_ID} \
  -e TELEGRAM_API_HASH=${TELEGRAM_API_HASH} \
  -p 6543:80 \
  -v ./data:/app/data \
  ghcr.io/jarvis2f/telegram-files:latest
```

**使用 `docker-compose`**

将 [docker-compose.yaml](docker-compose.yaml) 和 [.env.example](.env.example) 复制到你的项目目录，然后运行：

```sh
docker-compose up -d
```

**安装到 unRaid**

在 unRaid 上，从社区源（Community Repositories）搜索 `telegram-files` 安装。

> **安全提示：** 管理接口、文件预览和 WebSocket 都需要管理员会话。对外暴露服务前，请使用 HTTPS、配置 `HTTP_ALLOWED_ORIGINS` 并完成首个管理员的初始化。

首次启动时，API 会打印一个 15 分钟有效的一次性初始化码。从回环地址或同一局域网打开界面并创建第一个管理员，再对外暴露服务。反向代理必须保留 `X-Real-IP`、`X-Forwarded-Host`、`X-Forwarded-Proto` 请求头；自带的 Nginx 配置已经处理了这些。

密码找回仅限本机操作，并会注销所有活跃会话：

```sh
java -cp api/build/libs/telegram-files.jar telegram.files.Maintain admin reset-password owner
java -cp api/build/libs/telegram-files.jar telegram.files.Maintain admin apply-reset owner
```

---

## ⌨️ 开发

### ☑️ 环境要求

开始开发 telegram-files 之前，请确保运行环境满足以下要求：

- **编程语言：** JDK25 LTS、TypeScript
- **包管理器：** Gradle 9.8.2（通过自带 wrapper）、Npm
- **容器运行时：** Docker

### ⚙️ 安装

用以下任一方式安装 telegram-files：

**从源码构建：**

1. 克隆 telegram-files 仓库：

```sh
git clone https://github.com/jianghugs/telegram-files
```

2. 进入项目目录：

```sh
cd telegram-files
```

3. 安装项目依赖：

**使用 `npm`**
&nbsp; [<img align="center" src="https://img.shields.io/badge/npm-CB3837.svg?style={badge_style}&logo=npm&logoColor=white" />](https://www.npmjs.com/)

```sh
cd web
npm install
```

**使用 `gradle`**
&nbsp; [<img align="center" src="https://img.shields.io/badge/Gradle-02303A.svg?style={badge_style}&logo=gradle&logoColor=white" />](https://gradle.org/)

```sh
cd api
./gradlew build
```

**使用 `docker`**
&nbsp; [<img align="center" src="https://img.shields.io/badge/Docker-2CA5E0.svg?style={badge_style}&logo=docker&logoColor=white" />](https://www.docker.com/)

```sh
docker build -t jarvis2f/telegram-files .
```

## 📌 项目路线图

- ✅ **`Task 1`**：按设定规则自动下载文件。
- ✅ **`Task 2`**：下载统计与报告。
- ✅ **`Task 3`**：改进 Telegram 登录功能。
- ✅ **`Task 4`**：支持自动将文件转移到其他目的地。
- ✅ **`Task 5`**：文件表格使用虚拟列表优化。
- ✅ **`Task 6`**：预加载文件信息以支持快速检索。

---

## 🔰 参与贡献

- **💬 [加入讨论](https://github.com/jianghugs/telegram-files/discussions)**：分享你的见解、反馈或提问。
- **🐛 [报告问题](https://github.com/jianghugs/telegram-files/issues)**：提交 bug 或为 `telegram-files` 项目提功能需求。
- **💡 [提交 Pull Request](https://github.com/jianghugs/telegram-files/blob/main/CONTRIBUTING.md)**：查看现有 PR，并提交你自己的 PR。

<details closed>
<summary>贡献指南</summary>

1. **Fork 仓库**：先把项目仓库 Fork 到你的 GitHub 账号。
2. **克隆到本地**：用 git 客户端把 Fork 后的仓库克隆到本地。
   ```sh
   git clone https://github.com/jianghugs/telegram-files
   ```
3. **新建分支**：始终在新分支上开发，并起一个描述性名字。
   ```sh
   git checkout -b new-feature-x
   ```
4. **修改代码**：在本地开发和测试你的改动。
5. **提交改动**：用清晰的信息提交你的改动。
   ```sh
   git commit -m 'Implemented new feature x.'
   ```
6. **推送到 GitHub**：把改动推送到你 Fork 的仓库。
   ```sh
   git push origin new-feature-x
   ```
7. **发起 Pull Request**：向原项目仓库发起 PR，清楚描述改动内容和动机。
8. **等待评审**：PR 评审通过后会被合入 main 分支。感谢你的贡献！

</details>

---

## 🎗 许可证

本项目采用 MIT 许可证，详见 [LICENSE](LICENSE) 文件。

---

## 🆗 常见问题

**Q.** 网页的 spoiler（模糊遮罩）是静态的，怎么解决？

**A.** 1. 因为 `CSS Houdini Paint API` 并非所有浏览器都支持。2. 它仅在 https 下生效。
<details closed>
<summary>在 http 环境下，可用以下方法解决</summary>

打开 `chrome://flags` 页面，搜索 `Insecure origins treated as secure`，把网页地址加进列表。
</details>

**Q.** 怎么使用 telegram-files 维护工具？

**A.** 可以用以下命令运行维护工具（**运行前请先停止 telegram-files 容器**）：
<details closed>
<summary>命令</summary>

```shell
docker run --rm \
  --entrypoint tfm \
  -v $(pwd)/data:/app/data \
  -e APP_ROOT=${APP_ROOT:-/app/data} \
  -e TELEGRAM_API_ID=${TELEGRAM_API_ID} \
  -e TELEGRAM_API_HASH=${TELEGRAM_API_HASH} \
  ghcr.io/jarvis2f/telegram-files:latest ${Maintenance Command}
```

**维护命令：**

- `album-caption`：修复 `0.1.15` 之前相册消息缺 caption 的问题。
- `thumbnail`：修复缺少清晰缩略图的问题。
- `admin reset-password <username>`：签发一次性本机管理员找回码，并注销活跃会话。
- `admin apply-reset <username>`：使用找回码并交互式设置新的管理员密码。
</details>
