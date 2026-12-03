<h1 align="center">
  <img src="../src-tauri/icons/icon.png" alt="Flux" width="128" />
  <br>
  Flux
  <br>
</h1>

<h3 align="center">
Cliente gráfico de proxy multiplataforma moderno, desarrollado con <a href="https://github.com/tauri-apps/tauri">Tauri 2</a> y Rust.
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

## Vista previa

| Oscuro                                | Claro                                 |
| ------------------------------------- | ------------------------------------- |
| ![Vista oscura](./preview_dark.png)   | ![Vista clara](./preview_light.png)   |

## Instalación

Descarga el instalador correspondiente a tu sistema en la [página de Releases](https://github.com/jchenio/flux/releases).

Compatible con Windows (`x64` / `arm64`), Linux (`x64` / `arm64`) y macOS 11+ (`Apple Silicon` / `Intel`).

| Canal     | Descripción                                             | Enlace                                                              |
| :-------- | :------------------------------------------------------ | :------------------------------------------------------------------ |
| Stable    | Versiones estables recomendadas para el uso diario.     | [Release](https://github.com/jchenio/flux/releases)                 |
| AutoBuild | Compilaciones continuas con las mejoras más recientes.  | [AutoBuild](https://github.com/jchenio/flux/releases/tag/autobuild) |

> **macOS**: Si aparece el aviso de aplicación dañada o desarrollador no verificado tras mover `Flux.app` a Aplicaciones, ejecuta `xattr -cr /Applications/Flux.app` en Terminal y vuelve a abrirla.

## Características

- **Rendimiento nativo**: Construido con Rust y Tauri 2 para un consumo mínimo y respuesta inmediata.
- **Interfaz cuidada**: Temas oscuro y claro, personalización de colores, `CSS Injection`, barra superior de control rápido, navegación agrupada y cápsula de estado.
- **Flujo con teclado**: Paleta global `⌘K / Ctrl+K`, atajo `/` para filtrar nodos, fijado de nodos favoritos y ocultado de nodos no disponibles.
- **Control total de red**: Cambio rápido entre `Rule / Global / Direct`, proxy del sistema con protección y modo `TUN`.
- **Gestión de perfiles y copias de seguridad**: Importación de suscripciones, archivos YAML locales, editores visuales y sincronización mediante WebDAV.

## Desarrollo

Consulta [CONTRIBUTING.md](../CONTRIBUTING.md) para más detalles.

```shell
pnpm i
pnpm run prebuild
pnpm dev
```

## Privacidad

Flux no recopila ningún dato personal; toda la configuración y los registros permanecen localmente en tu dispositivo. Consulta la [Política de privacidad](../PRIVACY.md).

## Licencia

Licencia GPL-3.0. Consulta [LICENSE](../LICENSE).
