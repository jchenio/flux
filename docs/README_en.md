<h1 align="center">
  <img src="../src-tauri/icons/icon.png" alt="Flux" width="128" />
  <br>
  Flux
  <br>
</h1>

<h3 align="center">
A modern, cross-platform desktop proxy GUI built with <a href="https://github.com/tauri-apps/tauri">Tauri 2</a> and Rust.
</h3>

<p align="center">
  Languages:
  <a href="./README_en.md">English</a> ·
  <a href="./README_es.md">Español</a> ·
  <a href="./README_fa.md">فارسی</a> ·
  <a href="./README_ja.md">日本語</a> ·
  <a href="./README_ko.md">한국어</a> ·
  <a href="./README_pt.md">Português</a> ·
  <a href="./README_ru.md">Русский</a> ·
  <a href="../README.md">简体中文</a>
</p>

## Preview

| Dark                                | Light                                 |
| ----------------------------------- | ------------------------------------- |
| ![Dark Preview](./preview_dark.png) | ![Light Preview](./preview_light.png) |

## Install

Visit the [Release page](https://github.com/jchenio/flux/releases) to download the installer for your platform.

Supports Windows (`x64` / `arm64`), Linux (`x64` / `arm64`), and macOS 11+ (`Apple Silicon` / `Intel`).

| Channel   | Description                                                    | Link                                                                |
| :-------- | :------------------------------------------------------------- | :------------------------------------------------------------------ |
| Stable    | Official releases with high reliability, ideal for daily use.  | [Release](https://github.com/jchenio/flux/releases)                 |
| AutoBuild | Rolling builds with the latest features and improvements.      | [AutoBuild](https://github.com/jchenio/flux/releases/tag/autobuild) |

See the [FAQ](#faq) below for troubleshooting and common questions.

## Features

- **Fast & Native**: Built with Rust and Tauri 2 for low overhead and responsive desktop performance.
- **Refined Interface**: Crafted Dark & Light themes, customizable colors and `CSS Injection`, top hero quick-control bar, grouped navigation, and persistent status capsule.
- **Keyboard-First Workflows**: Global `⌘K / Ctrl+K` command palette for instant navigation and toggles, plus `/` search focus, node pinning, and one-click unavailable node filtering.
- **Complete Network Controls**: Seamless `Rule / Global / Direct` mode switching, System Proxy with guard mode, `TUN` virtual network interface, and system service mode.
- **Profile Management & Extensions**: Subscription URL import, drag-and-drop local YAML files, visual editors for proxies/rules, and Merge / Script enhancement pipelines.
- **Backup & Sync**: Local configuration snapshots and WebDAV cloud backup & restore.

## FAQ

- **Where are configuration files and logs stored?** Open **Settings → Open Conf Dir / Open Logs Dir** in the app (default directory: `io.github.jchenio.flux` under your system app-data folder).
- **macOS says "Flux.app is damaged" or "unidentified developer"?** Release `.dmg` builds are currently not notarized with an Apple Developer certificate. After dragging `Flux.app` into `/Applications`, run `xattr -cr /Applications/Flux.app` in Terminal to clear the quarantine attribute and launch normally.
- **How do I back up and restore settings?** Use **Settings → Backup Setting** for local snapshots or WebDAV sync.
- **Need help?** Please open an issue on [GitHub Issues](https://github.com/jchenio/flux/issues).

## Development

See [CONTRIBUTING.md](../CONTRIBUTING.md) for detailed guidelines.

After installing the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/), run:

```shell
pnpm i
pnpm run prebuild
pnpm dev
```

`pnpm dev` uses an isolated `.dev` application data directory so your daily configuration stays untouched.

## Contributions

Issues and pull requests are welcome!

## Tech Stack

- [Tauri](https://github.com/tauri-apps/tauri) — Lightweight cross-platform desktop framework
- [Rust](https://www.rust-lang.org) — High-performance core and service runtime
- [React](https://react.dev) & [Vite](https://github.com/vitejs/vite) — Modern frontend architecture and bundler
- [Material UI](https://mui.com) — UI components and theming engine

## Privacy

Flux is strictly local-first and collects zero user data. All profiles, settings, and logs remain on your own device. See the [Privacy Policy](../PRIVACY.md) for details.

## License

GPL-3.0 License. See [LICENSE](../LICENSE) for details.
