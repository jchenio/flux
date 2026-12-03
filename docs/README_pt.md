<h1 align="center">
  <img src="../src-tauri/icons/icon.png" alt="Flux" width="128" />
  <br>
  Flux
  <br>
</h1>

<h3 align="center">
Cliente gráfico de proxy multiplataforma moderno, desenvolvido com <a href="https://github.com/tauri-apps/tauri">Tauri 2</a> e Rust.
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

## Prévia

| Escuro                              | Claro                               |
| ----------------------------------- | ----------------------------------- |
| ![Prévia escura](./preview_dark.png) | ![Prévia clara](./preview_light.png) |

## Instalação

Acesse a [página de Releases](https://github.com/jchenio/flux/releases) para baixar o instalador da sua plataforma.

Compatível com Windows (`x64` / `arm64`), Linux (`x64` / `arm64`) e macOS 11+ (`Apple Silicon` / `Intel`).

| Canal     | Descrição                                                | Link                                                                |
| :-------- | :------------------------------------------------------- | :------------------------------------------------------------------ |
| Stable    | Versões estáveis oficiais, ideais para o uso diário.     | [Release](https://github.com/jchenio/flux/releases)                 |
| AutoBuild | Compilações contínuas com os recursos mais recentes.     | [AutoBuild](https://github.com/jchenio/flux/releases/tag/autobuild) |

> **macOS**: Se o sistema exibir "Flux.app está danificado" ou "desenvolvedor não identificado" após mover o app para Aplicativos, execute `xattr -cr /Applications/Flux.app` no Terminal e abra novamente.

## Recursos

- **Desempenho nativo**: Construído com Rust e Tauri 2 para baixo consumo e resposta rápida.
- **Interface moderna**: Temas escuro e claro, personalização de cores e `CSS Injection`, barra superior de controle rápido e navegação agrupada.
- **Produtividade no teclado**: Paleta global `⌘K / Ctrl+K`, atalho `/` para filtrar nós, fixação de favoritos e ocultação de nós indisponíveis.
- **Controle completo de rede**: Alternância rápida entre `Rule / Global / Direct`, proxy do sistema com proteção e modo `TUN`.
- **Perfis e backup**: Importação de assinaturas, arquivos YAML locais, editores visuais e sincronização via WebDAV.

## Desenvolvimento

Veja [CONTRIBUTING.md](../CONTRIBUTING.md) para mais detalhes.

```shell
pnpm i
pnpm run prebuild
pnpm dev
```

## Privacidade

O Flux não coleta nenhum dado do usuário; todas as configurações e registros permanecem localmente no seu dispositivo. Consulte a [Política de Privacidade](../PRIVACY.md).

## Licença

Licença GPL-3.0. Veja [LICENSE](../LICENSE).
