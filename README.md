<p align="center">
    <img src="./web/public/favicon.svg" align="center" width="30%">
</p>
<p align="center"><h1 align="center">Telegram Files</h1></p>
<p align="center">
	<em><code>A self-hosted Telegram file downloader for continuous, stable, and unattended downloads.</code></em>
</p>
<p align="center">
	<em>自托管的 Telegram 文件下载器，支持持续、稳定、无人值守地下载。</em>
</p>
<p align="center">
	<img src="https://img.shields.io/github/license/jarvis2f/telegram-files?style=default&logo=opensourceinitiative&logoColor=white&color=0080ff" alt="license">
	<img src="https://img.shields.io/github/last-commit/jarvis2f/telegram-files?style=default&logo=git&logoColor=white&color=0080ff" alt="last-commit">
	<img src="https://img.shields.io/github/v/release/jarvis2f/telegram-files?style=default&logo=git&logoColor=white&color=0080ff" alt="release">
    <a href="https://codecov.io/gh/jarvis2f/telegram-files" > 
        <img src="https://codecov.io/gh/jarvis2f/telegram-files/graph/badge.svg?token=Y4YN2W8ARV"/> 
    </a>
</p>
<br>

## 🔗 Table of Contents · 目录

- [📍 Overview · 概览](#-overview)
- [🧩 Screenshots · 截图](#-screenshots)
- [🚀 Getting Started · 快速开始](#-getting-started)
- [⌨️ Development · 开发](#️-development)
    - [☑️ Prerequisites · 环境要求](#-prerequisites)
    - [⚙️ Installation · 安装](#-installation)
- [📌 Project Roadmap · 路线图](#-project-roadmap)
- [🔰 Contributing · 参与贡献](#-contributing)
- [🎗 License · 许可证](#-license)
- [🆗 FAQs · 常见问题](#-faqs)

---

## 📍 Overview · 概览

* Seamless file downloads from Telegram channels and groups
* Support for multiple Telegram accounts to manage and download files simultaneously
* Pause and resume downloads anytime, with automatic file transfer to designated destinations
* Instant preview of downloaded videos and images
* Fully responsive design with mobile-friendly access, Progressive Web App (PWA) support, and offline capabilities
* Easily fetch files from Telegram shared links

> 中文：
> * 从 Telegram 频道和群组无缝下载文件
> * 支持多个 Telegram 账号同时管理和下载文件
> * 随时暂停/恢复下载，并自动把文件转移到指定目的地
> * 已下载的视频和图片即时预览
> * 完全响应式设计，移动端友好，支持 PWA 与离线访问
> * 通过 Telegram 分享链接轻松抓取文件

---

## 🧩 Screenshots · 截图

<div align="center">
    <img src="./misc/preview-files-pc.gif" width="70%">
    <img src="./misc/preview-files-mobile.gif" width="17.6%">
</div>

<details closed>
<summary>More Screenshots / 更多截图</summary>
<div align="center">
    <img src="./misc/screenshot-3.png" align="center" style="width: 300px; height: 500px;">
    <img src="./misc/screenshot-4.png" align="center" style="width: 300px; height: 500px;">
</div>

<div align="center">
    <img src="./misc/screenshot.png" align="center" width="40%">
    <img src="./misc/screenshot-2.png" align="center" width="40%">
</div>
</details>

## 🚀 Getting Started · 快速开始

Before getting started with telegram-files, you should apply a telegram api id and hash. You can apply for it on
the [Telegram API](https://my.telegram.org/apps) page.

> 中文：开始使用前，需要先在 [Telegram API](https://my.telegram.org/apps) 页面申请 api id 和 api hash。

**⚡ Docker Script (Recommended) · Docker 一键脚本（推荐）**

Run the interactive script to install, configure, stop, or update `telegram-files` (Supported OS: Linux amd64/arm64):

> 中文：运行交互式脚本安装、配置、停止或更新 `telegram-files`（支持系统：Linux amd64/arm64）：

```sh
curl -fsSL https://raw.githubusercontent.com/jarvis2f/telegram-files/main/scripts/deploy.sh | bash
```

<details closed>
<summary>Script Command Usages · 脚本命令用法</summary>

You can also run subcommands directly / 也可以直接运行子命令：

```sh
./scripts/deploy.sh start    # Install & start service / 安装并启动服务
./scripts/deploy.sh stop     # Stop service / 停止服务
./scripts/deploy.sh update   # Pull latest image & restart / 拉取最新镜像并重启
./scripts/deploy.sh restart  # Restart service / 重启服务
./scripts/deploy.sh status   # Check container status / 查看容器状态
./scripts/deploy.sh logs     # View live logs / 查看实时日志
./scripts/deploy.sh config   # Modify environment configuration / 修改环境配置
```

</details>

<br>

**Using `docker` · 使用 Docker**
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

**Using `docker-compose` · 使用 docker-compose**

Copy [docker-compose.yaml](docker-compose.yaml) and [.env.example](.env.example) to your project directory and run the following command:

> 中文：把 [docker-compose.yaml](docker-compose.yaml) 和 [.env.example](.env.example) 复制到你的项目目录，然后运行：

```sh
docker-compose up -d
```

**Install on unRaid · 安装到 unRaid**

On unRaid, install from the Community Repositories by searching for `telegram-files`.

> 中文：在 unRaid 上，从社区源（Community Repositories）里搜索 `telegram-files` 安装。

> **Security note · 安全提示:** Management APIs, file previews, and WebSockets require an administrator session. Use HTTPS,
> configure `HTTP_ALLOWED_ORIGINS`, and complete the first-administrator bootstrap before exposing the service.
>
> 管理接口、文件预览和 WebSocket 都需要管理员会话。对外暴露服务前，请使用 HTTPS、配置 `HTTP_ALLOWED_ORIGINS` 并完成首个管理员的初始化。

On the first start, the API prints a 15-minute one-time bootstrap code. Open the UI from loopback or the same private
LAN and create the first administrator before exposing the service. A reverse proxy must preserve
`X-Real-IP`, `X-Forwarded-Host`, and `X-Forwarded-Proto`; the bundled Nginx configuration already does this.

> 中文：首次启动时，API 会打印一个 15 分钟有效的一次性初始化码。从回环地址或同一局域网打开界面并创建第一个管理员，再对外暴露服务。反向代理必须保留 `X-Real-IP`、`X-Forwarded-Host`、`X-Forwarded-Proto` 请求头；自带的 Nginx 配置已经做了这些。

Password recovery is local-only and revokes every active session:

> 中文：密码找回仅限本机操作，并且会注销所有活跃会话：

```sh
java -cp api/build/libs/telegram-files.jar telegram.files.Maintain admin reset-password owner
java -cp api/build/libs/telegram-files.jar telegram.files.Maintain admin apply-reset owner
```

---

## ⌨️ Development · 开发

### ☑️ Prerequisites · 环境要求

Before getting started with telegram-files, ensure your runtime environment meets the following requirements:

> 中文：开始开发前，请确保运行环境满足以下要求：

- **Programming Language · 编程语言:** JDK25 LTS, TypeScript
- **Package Manager · 包管理器:** Gradle 9.8.2 via the included wrapper, Npm
- **Container Runtime · 容器运行时:** Docker

### ⚙️ Installation · 安装

Install telegram-files using one of the following methods:

> 中文：用以下任一方式安装 telegram-files：

**Build from source · 从源码构建:**

1. Clone the telegram-files repository / 克隆仓库：

```sh
git clone https://github.com/jarvis2f/telegram-files
```

2. Navigate to the project directory / 进入项目目录：

```sh
cd telegram-files
```

3. Install the project dependencies / 安装项目依赖：

**Using `npm` · 使用 npm**
&nbsp; [<img align="center" src="https://img.shields.io/badge/npm-CB3837.svg?style={badge_style}&logo=npm&logoColor=white" />](https://www.npmjs.com/)

```sh
cd web
npm install
```

**Using `gradle` · 使用 gradle**
&nbsp; [<img align="center" src="https://img.shields.io/badge/Gradle-02303A.svg?style={badge_style}&logo=gradle&logoColor=white" />](https://gradle.org/)

```sh
cd api
./gradlew build
```

**Using `docker` · 使用 docker**
&nbsp; [<img align="center" src="https://img.shields.io/badge/Docker-2CA5E0.svg?style={badge_style}&logo=docker&logoColor=white" />](https://www.docker.com/)

```sh
docker build -t jarvis2f/telegram-files .
```

## 📌 Project Roadmap · 路线图

- ✅ **`Task 1`**: Automatically download files based on set rules. / 按设定规则自动下载文件。
- ✅ **`Task 2`**: Download statistics and reports. / 下载统计与报告。
- ✅ **`Task 3`**: Improve Telegram’s login functionality. / 改进 Telegram 登录功能。
- ✅ **`Task 4`**: Support auto transfer files to other destinations. / 支持自动转移文件到其他目的地。
- ✅ **`Task 5`**: File table is optimized using virtual lists. / 文件表格使用虚拟列表优化。
- ✅ **`Task 6`**: Preload file information to support responsible searches. / 预加载文件信息以支持快速检索。

---

## 🔰 Contributing · 参与贡献

- **💬 [Join the Discussions / 加入讨论](https://github.com/jarvis2f/telegram-files/discussions)**: Share your insights, provide feedback, or ask questions. / 分享见解、反馈或提问。
- **🐛 [Report Issues / 报告问题](https://github.com/jarvis2f/telegram-files/issues)**: Submit bugs found or log feature requests for the `telegram-files` project. / 提交 bug 或为 `telegram-files` 项目提功能需求。
- **💡 [Submit Pull Requests / 提交 PR](https://github.com/jarvis2f/telegram-files/blob/main/CONTRIBUTING.md)**: Review open PRs, and submit your own PRs. / 查看现有 PR，并提交你自己的 PR。

<details closed>
<summary>Contributing Guidelines · 贡献指南</summary>

1. **Fork the Repository · Fork 仓库**: Start by forking the project repository to your github account. / 先把项目仓库 Fork 到你的 GitHub 账号。
2. **Clone Locally · 克隆到本地**: Clone the forked repository to your local machine using a git client. / 用 git 客户端把 Fork 后的仓库克隆到本地。
   ```sh
   git clone https://github.com/jarvis2f/telegram-files
   ```
3. **Create a New Branch · 新建分支**: Always work on a new branch, giving it a descriptive name. / 始终在新分支上开发，并起一个描述性名字。
   ```sh
   git checkout -b new-feature-x
   ```
4. **Make Your Changes · 修改代码**: Develop and test your changes locally. / 在本地开发和测试你的改动。
5. **Commit Your Changes · 提交**: Commit with a clear message describing your updates. / 用清晰的信息提交你的改动。
   ```sh
   git commit -m 'Implemented new feature x.'
   ```
6. **Push to github · 推送**: Push the changes to your forked repository. / 把改动推送到你 Fork 的仓库。
   ```sh
   git push origin new-feature-x
   ```
7. **Submit a Pull Request · 发起 PR**: Create a PR against the original project repository. Clearly describe the changes and their motivations. / 向原项目仓库发起 PR，清楚描述改动内容和动机。
8. **Review · 等待评审**: Once your PR is reviewed and approved, it will be merged into the main branch. Congratulations on your contribution! / PR 评审通过后会被合入 main 分支。感谢你的贡献！

</details>

---

## 🎗 License · 许可证

This project is protected under the MIT License. For more details,
refer to the [LICENSE](LICENSE) file.

> 中文：本项目采用 MIT 许可证，详情见 [LICENSE](LICENSE) 文件。

---

## 🆗 FAQs · 常见问题

**Q.** Web's spoiler is static, how to solve it? / 网页的 spoiler（模糊遮罩）是静态的，怎么解决？

**A.** 1. Because `CSS Houdini Paint API` is not supported by all browsers. 2. It is only supported on https.
/ 1. 因为 `CSS Houdini Paint API` 并非所有浏览器都支持；2. 它仅在 https 下生效。
<details closed>
<summary>Use in http environment, you can use the following method to solve it / 在 http 环境下可用以下方法解决</summary>

Open the `chrome://flags` page, search for `Insecure origins treated as secure`, and add the address of the web page to the list.
/ 打开 `chrome://flags`，搜索 `Insecure origins treated as secure`，把网页地址加进列表。
</details>

**Q.** How to use the telegram-files maintenance tool? / 怎么使用 telegram-files 维护工具？

**A.** You can use the following command to run the maintenance tool(**before running the command, you should stop telegram-files container**):
/ 可以用以下命令运行维护工具（**运行前请先停止 telegram-files 容器**）：
<details closed>
<summary>Command / 命令</summary>

```shell
docker run --rm \
  --entrypoint tfm \
  -v $(pwd)/data:/app/data \
  -e APP_ROOT=${APP_ROOT:-/app/data} \
  -e TELEGRAM_API_ID=${TELEGRAM_API_ID} \
  -e TELEGRAM_API_HASH=${TELEGRAM_API_HASH} \
  ghcr.io/jarvis2f/telegram-files:latest ${Maintenance Command}
```

**Maintenance Command · 维护命令：**

- `album-caption`: Fixed issue with missing caption for album messages before `0.1.15`. / 修复 `0.1.15` 之前相册消息缺 caption 的问题。
- `thumbnail`: Fixed issue with missing clear thumbnail. / 修复缺少清晰缩略图的问题。
- `admin reset-password <username>`: Issue a one-time local administrator recovery code and revoke active sessions. / 签发一次性本机管理员找回码，并注销活跃会话。
- `admin apply-reset <username>`: Apply the recovery code and set a new administrator password interactively. / 使用找回码并交互式设置新的管理员密码。
</details>
