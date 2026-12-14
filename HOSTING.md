# Зерде / РҒЖК / STEAM — деплой на GitHub + Vercel

Школьная платформа: ученик, учитель, методист, комиссия, администратор. Общие данные (аккаунты, школы, проекты, баллы, документы) сохраняются в PostgreSQL на сервере.

Нужен Node.js 20+ (рекомендуется 22 LTS) и npm.

## 1. Загрузка проекта на GitHub

Файл `.gitignore` уже настроен (`node_modules/`, `.vercel/`, `.env` и сборочные папки в GitHub не попадут).

```bash
git init
git add .
git commit -m "Prepare project for Vercel"
git branch -M main
git remote add origin https://github.com/<ВАШ_ЛОГИН>/<ВАШ_РЕПОЗИТОРИЙ>.git
git push -u origin main
```

## 2. Деплой на Vercel

Проект настроен под Vercel через Nitro (`preset: "vercel"`) и `vercel.json` (`framework: null`, `buildCommand: "npm run build"`, `installCommand: "npm install --omit=dev --no-audit --no-fund"`).

1. Зайдите на [vercel.com](https://vercel.com) → **Add New… → Project** → выберите репозиторий из GitHub.
2. Настройки сборки подтянутся из `vercel.json` автоматически (Framework Preset менять не нужно).
3. В разделе **Environment Variables** добавьте:
   - `DATABASE_URL` — строка подключения PostgreSQL (Neon или Supabase). **Обязательно** для сохранения аккаунтов, проектов, оценок и документов на сервере.
   - `XAI_API_KEY` *(опционально)* — ключ xAI, если нужен ИИ-совет по шагам и оформлению.
   - `RESEND_API_KEY` и `RECOVERY_FROM` *(опционально)* — для отправки пароля на почту при восстановлении (без ключа новый пароль показывается прямо на экране).
   - `VITE_GROK_EXTENSIONS=0` *(опционально)* — если нужно отключить внешний скрипт баннера Grok.
4. Нажмите **Deploy**.

Во время сборки `npm run build` автоматически применяет SQL-миграции из `migrations/` в `DATABASE_URL` (и таблицы также создаются автоматически при первом обращении, если вы добавили `DATABASE_URL` позже и сделали Redeploy).

## 3. Проверка работы после деплоя

Откройте `https://<ваш-домен>.vercel.app/api/health`.
Если база подключена правильно, ответ будет таким:

```json
{
  "ok": true,
  "db": "neon",
  "persistent": true,
  "tables": ["classroom_memory", "student_documents"]
}
```

Если видите `"db": "pglite"`, значит `DATABASE_URL` не задан (или не сделан **Redeploy** после добавления переменной).

## 4. Локальный запуск

```bash
npm install
cp .env.example .env   # по желанию укажите свой DATABASE_URL
npm run dev
```

Сайт откроется на `http://localhost:8080`. Без `DATABASE_URL` данные сохраняются во встроенную локальную базу PGLite во временной папке компьютера.

Подробный туториал по базе данных, SQL-запросам и резервному копированию смотрите в [DATABASE_TUTORIAL.md](./DATABASE_TUTORIAL.md).
