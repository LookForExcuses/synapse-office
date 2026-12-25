# Synapse Office (`Swiss Lab` 3D Campus)

[![CI](https://github.com/LookForExcuses/synapse-office/actions/workflows/ci.yml/badge.svg)](https://github.com/LookForExcuses/synapse-office/actions/workflows/ci.yml)
[![Release](https://img.shields.io/badge/release-v3.1.0-F59E0B)](https://github.com/LookForExcuses/synapse-office/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/LookForExcuses/synapse-office/total?label=downloads&color=16a34a)](https://github.com/LookForExcuses/synapse-office/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-labsnotes.xyz%2Foffice-111110)](https://labsnotes.xyz/office)
[![Telegram](https://img.shields.io/badge/Telegram-%40aidevsecopsbot-0284c7)](https://t.me/aidevsecopsbot)
[![X](https://img.shields.io/badge/X-%40ViceBuilder-111110)](https://x.com/ViceBuilder)
[![YouTube](https://img.shields.io/badge/YouTube-SynapseAIBlog-dc2626)](https://www.youtube.com/@SynapseAIBlog)

Интерактивный **5-зонный 3D-кампус и витрина AI-проектов** в стиле **Architectural Diorama / Swiss Lab** (`Three.js + Blender GLB + React + Vite`).

**[Открыть живое демо: labsnotes.xyz/office](https://labsnotes.xyz/office)** · **[Инструкция для AI-агентов](./SETUP_FOR_AGENTS.md)** · **[Telegram @aidevsecopsbot](https://t.me/aidevsecopsbot)**

<p align="center">
  <img src="./docs/screenshots/campus-overview.png" alt="Synapse Office 5-Zone 3D Campus" width="100%" />
</p>

<p align="center">
  <img src="./docs/screenshots/atrium-wing.png" alt="East Atrium & Terrace Wing with Pergola, Podcast Booth & Ping-Pong" width="100%" />
</p>

---

## Что внутри

### 1. Пять соединённых зон кампуса (16.6 м × 12.4 м)
- **01 // R&D и OSS (NW):** рабочие места разработчиков, верстак с 3D-принтером, бетонная лестница и светящийся янтарный дашборд релизов GitHub.
- **02 // Контент и Медиа (NE):** монтажные ПК, студийный софтбокс, кофе-бар, мини-кухня, лаунж-диван и синий дашборд просмотров / каналов.
- **03 // TG-боты (SW):** пульты управления ботами, переговорная на 4 кресла, маркерная доска архитектуры и фиолетовый дашборд воронки.
- **04 // Выручка и Ops (SE):** серверный кластер со светодиодами, рабочие места аналитики/SRE, офисное МФУ и зелёная стойка выручки/аптайма.
- **05 // Атриум и Терраса (East Annex):** расширенное крыло со стеклянным фасадом, стальной перголой и тёплой деревянной террасой — **ON AIR подкаст-студия**, **Demo-сцена с трибуной**, **стол для пинг-понга** и **ретро-аркадный киоск**.

### 2. Реалистичная физика, A* и посадка за ПК
- Все 8 Blender-персонажей (`LeftLeg/LeftKnee`, `RightLeg/RightKnee`, `Hips`, `Head`, `Arms`, `TabletProp`) по умолчанию **сидят в эргономичных креслах за двумя мониторами** с анимацией печати и прогресс-барами задач.
- При назначении задачи агент встаёт, строит маршрут через дверные порталы по **A* навигационной сетке** с line-of-sight сглаживанием и обходом тел — никто не ходит сквозь стены и столы.
- Посетители могут кликать на любого агента и **выдавать кастомную задачу** или команду в 1 клик (созвон, подкаст, пинг-понг, серверный кластер, кофе-бар).

### 3. 3D-редактор интерьера (индивидуально в браузере каждого гостя)
- **Перестановка мышкой по 3D-полу** с привязкой к сетке `0.25 м`, валидацией коллизий (зелёный/красный контур), поворотом на `90°` и удалением объектов.
- **4 стиля материалов:** `Swiss Lab (Бетон)`, `Тёплый дуб`, `Кибер-студия`, `Минимал + Латунь`.
- **16 типов современной мебели и техники:** от двухмониторных столов и серверных стоек до пинг-понга, аркады и подкаст-студии.
- Все изменения планировки и стиля автоматически сохраняются в `localStorage` браузера конкретного пользователя — каждый гость строит свой офис.

### 4. Игровые и фокус-механики
- **⏱ Фокус-спринт (25:00):** сажает всю команду за ПК в турбо-режиме; по завершении переводит всех на отдых в Атриум.
- **📢 Общий Demo-синк & 🏓 Перерыв в Атриум:** созыв всей команды на сцену или в игровую зону в один клик.
- **🔊 Процедурный Web Audio:** встроенный фоновый эмбиент и микро-клики (без внешних аудиофайлов).

### 5. Безопасное разделение: Public Demo vs Owner Live (D1)
- **Обычные посетители** видят безопасный реалистичный **демо-снимок** (ноль приватной телеметрии).
- **Владелец** открывает живые данные (`Cloudflare Workers + D1`) по кнопке `ВХОД ВЛАДЕЛЬЦА` / `ОТКРЫТЬ РЕАЛЬНЫЕ ДАННЫЕ` через `POST /api/owner/login` с `Bearer` токеном на 7 дней.

---

## Быстрый старт

```bash
git clone https://github.com/LookForExcuses/synapse-office.git
cd synapse-office
npm install
npm run dev
```

Откройте `http://localhost:5179`.

### Проверка, тесты и сборка

```bash
npm test
npm run build
```

### Пересборка 3D-моделей из Blender (опционально)

Все `.glb` сцены и агенты лежат в `public/models/` и процедурно генерируются скриптом [`scripts/generate_models.py`](./scripts/generate_models.py):

```bash
/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/generate_models.py
```

---

## Настройка под свой проект

Отредактируйте [`public/office.config.json`](./public/office.config.json):
- `brand` — название в шапке, ссылки на сайт, Telegram, X, YouTube и GitHub.
- `dataSource.mode` — `demo` (безопасная витрина), `synapse` (ваш Worker API), `github` или `hybrid`.
- `agents` — состав вашей команды (имя, роль, отдел, стартовая станция и акцент).

Если вы используете AI-агента (**Claude Code**, **Codex CLI**, **Gemini CLI**, **Antigravity**), просто передайте ему файл [`SETUP_FOR_AGENTS.md`](./SETUP_FOR_AGENTS.md).

---

## Архитектура проекта

```text
├── public/
│   ├── office.config.json           # Бренд, соцсети, источники данных и состав 8 агентов
│   └── models/*.glb                 # 3D-кампус + 8 Blender-моделей со скелетной артикуляцией
├── scripts/
│   └── generate_models.py           # Headless-экспортер Blender 4.5+ в .glb
├── src/
│   ├── App.jsx                      # Главный контейнер, таймер спринта, Owner Auth и шапка
│   ├── components/
│   │   ├── SwissLabScene.jsx        # Three.js WebGL-сцена, drag-and-drop редактор и светящиеся стенды
│   │   ├── ProjectInspector.jsx     # Правая панель: Дашборд, Задачи, Интерьер, Сценарии
│   │   └── DepartmentBoardModal.jsx # Полноэкранный русифицированный дашборд отдела
│   ├── lib/
│   │   ├── officeLayout.js          # Каталог 16 объектов, 4 стиля, коллизии и дефолтная планировка
│   │   ├── officeFurniture.js       # Процедурный 3D-рендеринг мебели и техники на Three.js
│   │   ├── officeSimulation.js      # A* пасфайндинг, физика обхода, расписание и командные режимы
│   │   ├── officeAudio.js           # Web Audio эмбиент и звуковые отклики
│   │   ├── departmentViewModel.js   # Цветовые темы стендов и компактные превью-карточки
│   │   └── dataProvider.js          # Провайдер демо-режима и Owner Auth для Cloudflare D1
│   └── styles/swiss.css             # Стили Swiss Lab (Light / Dark)
└── tests/office.test.js             # 13+ автотестов физики, A*, мебели и безопасности API
```

---

## Ссылки и контакты

- **Живой 3D-офис:** [labsnotes.xyz/office](https://labsnotes.xyz/office)
- **Telegram / Боты и разборы:** [@aidevsecopsbot](https://t.me/aidevsecopsbot)
- **X (Twitter):** [@ViceBuilder](https://x.com/ViceBuilder)
- **YouTube:** [SYNAPSE // AI & Web3](https://www.youtube.com/@SynapseAIBlog)

Распространяется под лицензией [MIT](./LICENSE).
