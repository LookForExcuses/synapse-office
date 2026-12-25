# Contributing to Synapse Office

Будем рады PR и идеям по развитию 3D-кампуса: новыe зоны, мебель, анимации персонажей или коннекторы к телеметрии.

## Локальная разработка

1. Сделайте форк и создайте ветку (`git checkout -b feat/my-feature`).
2. Запустите локальный сервер: `npm install && npm run dev`.
3. Если меняете архитектурную модель `.glb`, обновите `scripts/generate_models.py` и пересоберите модели через Blender 4.5+:
   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/generate_models.py
   ```
4. Обязательно добавьте или обновите тесты в `tests/office.test.js`.
5. Перед PR убедитесь, что проходят все проверки:
   ```bash
   npm test && npm run build
   ```
