<h1 align="center">
  <img src="../src-tauri/icons/icon.png" alt="Flux" width="128" />
  <br>
  Flux
  <br>
</h1>

<h3 align="center">
<a href="https://github.com/tauri-apps/tauri">Tauri 2</a> と Rust で構築されたモダンなクロスプラットフォーム・プロキシデスクトップクライアント。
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

## プレビュー

| ダーク                                 | ライト                                  |
| -------------------------------------- | --------------------------------------- |
| ![ダークプレビュー](./preview_dark.png) | ![ライトプレビュー](./preview_light.png) |

## インストール

[Release ページ](https://github.com/jchenio/flux/releases) からお使いのプラットフォーム向けのインストーラーをダウンロードしてください。

Windows (`x64` / `arm64`)、Linux (`x64` / `arm64`)、macOS 11+ (`Apple Silicon` / `Intel`) に対応しています。

| チャンネル | 説明                                 | リンク                                                              |
| :--------- | :----------------------------------- | :------------------------------------------------------------------ |
| Stable     | 日常利用に適した安定版リリース。     | [Release](https://github.com/jchenio/flux/releases)                 |
| AutoBuild  | 最新の改善を含むローリングビルド。   | [AutoBuild](https://github.com/jchenio/flux/releases/tag/autobuild) |

> **macOS**: `Flux.app` をアプリケーションフォルダへ移動後、「壊れているため開けません」または「開発元を確認できない」と表示された場合は、ターミナルで `xattr -cr /Applications/Flux.app` を実行してから起動してください。

## 主な機能

- **軽量・高速なネイティブ体験**：Rust と Tauri 2 による高いパフォーマンス。
- **洗練された UI**：ダーク／ライトテーマ、カスタムテーマと `CSS Injection`、ホーム上部のクイックコントロールバー、グループ化されたナビゲーション。
- **キーボード中心の操作性**：グローバル `⌘K / Ctrl+K` コマンドパレット、`/` による高速フィルタ、ノード固定（ピン留め）、利用不可ノードのワンクリック非表示。
- **柔軟なネットワーク制御**：`Rule / Global / Direct` の瞬時切替、システムプロキシ・ガード、`TUN` モード、システムサービス対応。
- **プロファイル管理とバックアップ**：サブスクリプション取り込み、ローカル YAML のドラッグ＆ドロップ、ビジュアル編集、WebDAV バックアップ＆同期。

## 開発

詳細は [CONTRIBUTING.md](../CONTRIBUTING.md) をご覧ください。

```shell
pnpm i
pnpm run prebuild
pnpm dev
```

## プライバシー

Flux はユーザーデータを一切収集しません。設定やログはすべてお使いの端末内にのみ保存されます。詳細は [プライバシーポリシー](../PRIVACY.md) をご確認ください。

## ライセンス

GPL-3.0 ライセンス。詳細は [LICENSE](../LICENSE) を参照してください。
