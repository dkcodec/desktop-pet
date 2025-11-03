# Desktop Pet

Минималистичный Electron-питомец.

## Dev

```bash
npm install
npm run dev
```

## Build

```bash
npm run dist:portable    # portable .exe в release/
# или
npm run dist:nsis        # инсталлятор (если включите target nsis)
```

## CLI (команды настроения)

После запуска приложения:

```bash
node dist/cli/index.js run|idle|sleep|clean|happy|cough|random
```

## Стек

- Electron + TypeScript
- Простые ассеты в `renderer/assets`

## Лицензия

MIT
