<h1 align="center">
  <img src="../src-tauri/icons/icon.png" alt="Flux" width="128" />
  <br>
  Flux
  <br>
</h1>

<h3 align="center">
کلاینت دسکتاپ مدرن و چندسکویی پروکسی ساخته‌شده با <a href="https://github.com/tauri-apps/tauri">Tauri 2</a> و Rust.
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

## پیش‌نمایش

| حالت تیره                           | حالت روشن                            |
| ----------------------------------- | ------------------------------------ |
| ![پیش‌نمایش تیره](./preview_dark.png) | ![پیش‌نمایش روشن](./preview_light.png) |

## نصب

برای دریافت فایل نصب متناسب با سیستم‌عامل خود به [صفحه Releases](https://github.com/jchenio/flux/releases) مراجعه کنید.

پشتیبانی از Windows (`x64` / `arm64`)، Linux (`x64` / `arm64`) و macOS 11+ (`Apple Silicon` / `Intel`).

| کانال     | توضیحات                                      | پیوند                                                               |
| :-------- | :------------------------------------------- | :------------------------------------------------------------------ |
| Stable    | نسخه پایدار و رسمی، مناسب برای استفاده روزانه. | [Release](https://github.com/jchenio/flux/releases)                 |
| AutoBuild | بیلدهای تازه با جدیدترین قابلیت‌ها و بهبودها.  | [AutoBuild](https://github.com/jchenio/flux/releases/tag/autobuild) |

> **macOS**: اگر پس از انتقال `Flux.app` به پوشه Applications پیام خراب بودن فایل یا توسعه‌دهنده ناشناس نمایش داده شد، دستور `xattr -cr /Applications/Flux.app` را در Terminal اجرا کنید و برنامه را دوباره باز کنید.

## ویژگی‌ها

- **سریع و سبک**: ساخته‌شده با Rust و Tauri 2 با مصرف پایین منابع سیستم.
- **رابط کاربری مدرن**: پوسته تیره و روشن، نوار کنترل سریع در صفحه اصلی، ناوبری دسته‌بندی‌شده و شخصی‌سازی رنگ و CSS.
- **میانبرهای صفحه‌کلید**: پنل فرمان سریع `⌘K / Ctrl+K`، جستجوی سریع گره‌ها با `/`، سنجاق کردن گره‌های منتخب و پنهان کردن گره‌های غیرقابل دسترس.
- **کنترل کامل شبکه**: تغییر سریع حالت‌های `Rule / Global / Direct`، پروکسی سیستم و حالت `TUN`.
- **مدیریت پروفایل و پشتیبان‌گیری**: وارد کردن اشتراک، کشیدن و رها کردن فایل YAML، ویرایشگر گرافیکی و همگام‌سازی WebDAV.

## توسعه

برای جزئیات بیشتر [CONTRIBUTING.md](../CONTRIBUTING.md) را ببینید.

```shell
pnpm i
pnpm run prebuild
pnpm dev
```

## حریم خصوصی

Flux هیچ داده کاربری جمع‌آوری یا ارسال نمی‌کند و تمام تنظیمات و گزارش‌ها به‌صورت محلی روی دستگاه شما ذخیره می‌شوند. جزئیات در [سیاست حریم خصوصی](../PRIVACY.md).

## مجوز

تحت مجوز GPL-3.0 منتشر شده است. فایل [LICENSE](../LICENSE) را ببینید.
