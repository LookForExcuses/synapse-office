# Synapse Office (`Swiss Lab` 3D Edition)

Интерактивный 3D-микроофис и живая витрина AI-проектов в стиле **Architectural Diorama / Swiss Lab** (`Three.js + React + Vite`).

Работает сразу в двух режимах:
1. **Demo / Sandbox из коробки** — запускается без серверов и ключей: агенты ходят по станциям, работают с проектами, а гости могут запускать интерактивные сценарии без расхода API-токенов.
2. **Live Sync (`synapse-dashboard` / GitHub API)** — подтягивает реальные проекты, звёзды и релизы с `GET /api/public/projects` (Cloudflare Workers + D1) или напрямую с `api.github.com`.

## Быстрый старт

```bash
npm install
npm run dev
```

Откройте `http://localhost:5179`.

## Настройка под себя

Отредактируйте `public/office.config.json`:
- `brand`: заголовок, тема по умолчанию (`light` или `dark`), ссылки на Telegram и GitHub.
- `dataSource.mode`: `hybrid` (сначала Synapse Worker, затем GitHub API, затем Demo), `synapse`, `github` или `demo`.
- `agents`: список 3D-агентов, их ролей, начальных станций и акцентных цветов.
- `demoProjects`: запасной и демонстрационный набор проектов.

## Деплой и встраивание

- **Отдельный сайт / поддомен (`office.labnotes.xyz`)**: деплой статической папки `dist/` после `npm run build` на Vercel или Cloudflare Pages.
- **Автонастройка через AI-агентов**: см. [SETUP_FOR_AGENTS.md](./SETUP_FOR_AGENTS.md).

## Проверка и тесты

```bash
npm test
npm run build
```
