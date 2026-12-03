<h1 align="center">
  <img src="./src-tauri/icons/icon.png" alt="Flux" width="128" />
  <br>
  Flux
  <br>
</h1>

<h3 align="center">
基于 <a href="https://github.com/tauri-apps/tauri">Tauri 2</a> 与 Rust 构建的现代化跨平台代理桌面客户端。
</h3>

<p align="center">
  Languages:
  <a href="./docs/README_en.md">English</a> ·
  <a href="./docs/README_es.md">Español</a> ·
  <a href="./docs/README_fa.md">فارسی</a> ·
  <a href="./docs/README_ja.md">日本語</a> ·
  <a href="./docs/README_ko.md">한국어</a> ·
  <a href="./docs/README_pt.md">Português</a> ·
  <a href="./docs/README_ru.md">Русский</a> ·
  <a href="./README.md">简体中文</a>
</p>

## Preview

| Dark                             | Light                             |
| -------------------------------- | --------------------------------- |
| ![深色主题预览](./docs/preview_dark.png) | ![浅色主题预览](./docs/preview_light.png) |

## Install

请前往 [Release 页面](https://github.com/jchenio/flux/releases) 下载对应平台的安装包。

支持 Windows (`x64` / `arm64`)、Linux (`x64` / `arm64`) 和 macOS 11+ (`Apple Silicon` / `Intel`)。

| 发行通道  | 说明                                 | 链接                                                                 |
| :-------- | :----------------------------------- | :------------------------------------------------------------------- |
| Stable    | 正式稳定版，适合日常使用。           | [Release](https://github.com/jchenio/flux/releases)                  |
| AutoBuild | 滚动构建版，包含最新体验与功能更新。 | [AutoBuild](https://github.com/jchenio/flux/releases/tag/autobuild)  |

安装说明与常见问题请参考下方 [FAQ](#faq)。

## Features

- **高性能跨平台架构**：基于 Rust 与 Tauri 2 构建，轻量流畅、原生桌面体验。
- **现代化工作台界面**：内置深色/浅色主题、自定义主题配色与 `CSS Injection`；支持顶部快捷控制栏、侧边栏分组导航与底部常驻状态胶囊。
- **高效键盘操作**：全局 `⌘K / Ctrl+K` 命令面板快速跳转与切换模式，节点页支持 `/` 快捷键聚焦搜索、收藏置顶与一键隐藏不可用节点。
- **完善的代理与网络接管**：支持 `Rule / Global / Direct` 模式切换、系统代理守卫、`TUN` 虚拟网卡模式与服务模式。
- **配置管理与增强**：支持订阅导入、拖拽本地 YAML、可视化节点/规则编辑，以及全局与单配置的 Merge / Script 增强扩展。
- **备份与同步**：支持本地配置快照与 WebDAV 云端备份恢复。

## FAQ

- **配置与日志目录在哪里？** 在应用内打开「设置 → 应用目录 / 日志目录」（默认位于系统应用数据目录下的 `io.github.jchenio.flux`）。
- **macOS 首次打开提示“已损坏”或“无法验证开发者”？** 由于安装包暂未进行 Apple 开发者公证，拖入「应用程序」后在终端执行 `xattr -cr /Applications/Flux.app` 即可正常启动（也可在「系统设置 → 隐私与安全性」中点击「仍要打开」）。
- **Windows 服务模式权限或核心校验回退怎么办？** 请以管理员权限重新安装 Flux（或在「设置 → 系统设置」中重新安装系统服务），并确保安装目录未被第三方安全软件拦截。
- **如何备份与恢复配置？** 在「设置 → 备份设置」中支持本地备份和 WebDAV 同步，可一键恢复配置。
- **遇到其他问题？** 欢迎在 [GitHub Issues](https://github.com/jchenio/flux/issues) 反馈。

## Development

更多贡献与构建说明请查看 [CONTRIBUTING.md](./CONTRIBUTING.md)。

安装好 [Tauri 前置依赖](https://v2.tauri.app/start/prerequisites/) 后，可执行以下命令启动开发模式：

```shell
pnpm i
pnpm run prebuild
pnpm dev
```

`pnpm dev` 会在独立的 `.dev` 数据目录中启动调试实例，不会影响日常使用的配置与数据。

## Contributions

欢迎提交 Issue 与 Pull Request 一起完善 Flux！

## Tech Stack

- [Tauri](https://github.com/tauri-apps/tauri) — 轻量级跨平台桌面应用框架
- [Rust](https://www.rust-lang.org) — 高性能底层与系统服务运行时
- [React](https://react.dev) & [Vite](https://github.com/vitejs/vite) — 现代化前端框架与构建工具
- [Material UI](https://mui.com) — 组件系统与主题引擎

## Privacy

Flux 坚持本地优先原则，不收集、不上传任何用户数据，配置与日志均仅保存在您的本机设备上。详见 [隐私政策](./PRIVACY.md)。

## License

基于 GPL-3.0 协议开源，详见 [LICENSE](./LICENSE)。
