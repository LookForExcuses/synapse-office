# SETUP_FOR_AGENTS.md — Инструкция для AI-агентов

Если пользователь попросил вас (Claude Code, Codex CLI, Gemini CLI, Antigravity) развернуть ему такой же 3D-офис и витрину проектов:

## Шаг 1. Клонирование и проверка
1. Установите зависимости: `npm install`.
2. Прогоните тесты и сборку: `npm test && npm run build`.

## Шаг 2. Настройка `public/office.config.json`
Спросите у пользователя 3 вещи:
1. Его **GitHub username** (`dataSource.githubUsername`).
2. Ссылку на **Telegram / контакт** (`brand.telegramUrl`, `brand.telegramLabel`).
3. Есть ли у него свой backend со списком проектов (`dataSource.synapseDashboardUrl`), либо использовать `mode: "github"` (работает без ключей через публичный GitHub REST API) или `mode: "demo"`.

Обновите `public/office.config.json` этими значениями и при необходимости переименуйте 4 агентов под реальный стек пользователя.

## Шаг 3. Подключение реальных локальных агентов (опционально)
- Публичный сайт работает **в режиме только чтения** (гости не могут тратить токены владельца).
- Для показа живых статусов ваших агентов используйте Worker-эндпоинт `/api/metrics/heartbeat` или добавьте публичный JSON-эндпоинт с агрегированными безопасными статусами (`typing`, `walking`, `inspecting`, `collab`, `idle`) без секретов и локальных путей.

## Шаг 4. Деплой
- **Vercel / Cloudflare Pages:** команда сборки `npm run build`, выходная папка `dist`.
- Проверьте, что после деплоя открывается 3D-сцена, переключается тема Light/Dark и работает Demo Sandbox.
