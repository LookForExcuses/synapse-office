# SETUP_FOR_AGENTS.md — Инструкция для AI-агентов

Если пользователь попросил вас (**Claude Code**, **Codex CLI**, **Gemini CLI**, **Antigravity**) развернуть и кастомизировать такой же 3D-офис:

## Шаг 1. Клонирование и проверка
1. Установите зависимости: `npm install`.
2. Прогоните автотесты и сборку: `npm test && npm run build`.

## Шаг 2. Настройка `public/office.config.json`
Спросите у пользователя:
1. Его **GitHub username** (`dataSource.githubUsername`).
2. Ссылки на соцсети и воронку (`brand.homeUrl`, `brand.telegramUrl`, `brand.xUrl`, `brand.youtubeUrl`, `brand.repoUrl`).
3. Источник данных:
   - `mode: "demo"` + `synapseApiUrl` — безопасный публичный режим по умолчанию + разблокировка реальной статистики через `POST /api/owner/login` и `GET /api/owner/office`.
   - либо `mode: "github"` для отображения публичных GitHub-репозиториев без сервера.

При необходимости адаптируйте 8 агентов в массиве `agents` (их начальные станции `ws_rnd_1` .. `ws_ops_2` соответствуют столам из `DEFAULT_OFFICE_LAYOUT` в `src/lib/officeLayout.js`).

## Шаг 3. Планировка и собственные 3D-объекты
- Планировка по умолчанию описана в `src/lib/officeLayout.js` (`DEFAULT_OFFICE_LAYOUT`, 5 зон включая Восточный Атриум).
- Новую мебель добавляйте в `FURNITURE_CATALOG` (`src/lib/officeLayout.js`) и её Three.js-геометрию в `buildFurnitureGroup` (`src/lib/officeFurniture.js`).
- Архитектуру здания и 3D-персонажей можно перегенерировать через Blender:
  `/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/generate_models.py`

## Шаг 4. Деплой и проверка
- **Vercel / Cloudflare Pages:** команда сборки `npm run build`, выходная папка `dist`.
- После деплоя проверьте 0 консольных ошибок, навигацию по 5 зонам, работу перестановки мебели и автотесты `npm test`.
