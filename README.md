# Vault — менеджер паролей

React + TypeScript + Tailwind. Пароли шифруются AES-GCM по ключевой фразе (фраза нигде не хранится). Хранение — Firebase Realtime Database. Auth — email/password.

## Локальный запуск

1. Скопируй `.env.example` → `.env` и заполни `VITE_FIREBASE_*`.
2. В Firebase Console → Realtime Database → Rules вставь содержимое `database.rules.json`.
3. `npm install && npm run dev`

## Деплой на GitHub Pages

URL: `https://bogdanq.github.io/manager/`

1. В репозитории → Settings → Secrets and variables → Actions добавь:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_DATABASE_URL`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
2. Settings → Pages → Source: Deploy from branch → `gh-pages` / `/ (root)`.
3. Firebase Authentication → Settings → Authorized domains → добавь `bogdanq.github.io`.
4. Пуш в `master`/`main` запускает `.github/workflows/deploy.yml` и публикует ветку `gh-pages`.
