<h1 align="center">
  <img src="../src-tauri/icons/icon.png" alt="Flux" width="128" />
  <br>
  Flux
  <br>
</h1>

<h3 align="center">
<a href="https://github.com/tauri-apps/tauri">Tauri 2</a>와 Rust로 구축된 현대적인 크로스 플랫폼 데스크톱 프록시 클라이언트.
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

## 미리보기

| 다크                                | 라이트                                |
| ----------------------------------- | ------------------------------------- |
| ![다크 미리보기](./preview_dark.png) | ![라이트 미리보기](./preview_light.png) |

## 설치

[Release 페이지](https://github.com/jchenio/flux/releases)에서 운영체제에 맞는 설치 파일을 다운로드하세요.

Windows (`x64` / `arm64`), Linux (`x64` / `arm64`), macOS 11+ (`Apple Silicon` / `Intel`)를 지원합니다.

| 채널      | 설명                                         | 링크                                                                |
| :-------- | :------------------------------------------- | :------------------------------------------------------------------ |
| Stable    | 일상 사용에 적합한 안정적인 정식 버전입니다. | [Release](https://github.com/jchenio/flux/releases)                 |
| AutoBuild | 최신 기능과 개선 사항이 반영된 롤링 빌드입니다. | [AutoBuild](https://github.com/jchenio/flux/releases/tag/autobuild) |

> **macOS**: `Flux.app`을 응용 프로그램 폴더로 옮긴 뒤 "손상되어 열 수 없음" 또는 "확인되지 않은 개발자" 경고가 표시되면 터미널에서 `xattr -cr /Applications/Flux.app` 명령을 실행한 후 다시 여세요.

## 주요 기능

- **가볍고 빠른 성능**: Rust와 Tauri 2 기반의 네이티브 데스크톱 경험.
- **정제된 인터페이스**: 다크/라이트 테마, 사용자 지정 색상 및 `CSS Injection`, 홈 상단 빠른 제어 막대, 그룹화된 사이드바와 상태 캡슐.
- **키보드 중심 워크플로**: 전역 `⌘K / Ctrl+K` 명령 팔레트, `/` 검색 포커스, 노드 상단 고정, 사용 불가 노드 숨기기 지원.
- **완벽한 네트워크 제어**: `Rule / Global / Direct` 모드 전환, 시스템 프록시 보호, `TUN` 가상 네트워크 모드 지원.
- **프로필 및 백업 관리**: 구독 가져오기, 로컬 YAML 드래그 앤 드롭, 시각적 편집기 및 WebDAV 백업·동기화.

## 개발

자세한 내용은 [CONTRIBUTING.md](../CONTRIBUTING.md)를 참고하세요.

```shell
pnpm i
pnpm run prebuild
pnpm dev
```

## 개인정보 보호

Flux는 어떠한 사용자 데이터도 수집하지 않으며, 모든 설정과 로그는 로컬 기기에만 저장됩니다. 자세한 내용은 [개인정보 처리방침](../PRIVACY.md)을 확인하세요.

## 라이선스

GPL-3.0 라이선스. 자세한 내용은 [LICENSE](../LICENSE)를 참고하세요.
