# Полноценный туториал по базе данных (PostgreSQL / Neon / Supabase + Vercel)

Эта инструкция объясняет, как в платформе устроена база данных, как подключить её на Vercel за 5 минут, как работать с ней локально и как просматривать/редактировать/бэкапить данные через SQL.

---

## 1. Как устроена база данных в проекте

Проект поддерживает **два режима работы с PostgreSQL** (реализовано в `src/lib/db.ts`):

1. **Облачный PostgreSQL (`db: "neon"`)** — включается автоматически, когда задана переменная окружения `DATABASE_URL`. Используется стандартный драйвер `pg` (`node-postgres`) с пулом соединений (до 5 подключений на инстанс Vercel Serverless) и автоматической настройкой SSL.
2. **Встроенный PGLite (`db: "pglite"`)** — резервный режим, когда `DATABASE_URL` не задан. Это настоящий PostgreSQL, скомпилированный в WASM, который пишет файлы во временную папку (`os.tmpdir()/cc-pglite`).
   - На компьютере при `npm run dev` это удобно для быстрого старта без настройки сервера.
   - На Vercel папка `/tmp` **временная** и очищается при перезапуске serverless-функций, поэтому **для продакшена на Vercel обязательно нужен `DATABASE_URL`**.

### Какие таблицы хранятся в базе

Схема описана в папке `migrations/`:

1. **`_migrations`** — служебная таблица, где записаны применённые файлы миграций (`name`, `applied_at`), чтобы каждая миграция запускалась ровно один раз.
2. **`classroom_memory`** (`migrations/0003_classroom_memory.sql`):
   - `id TEXT PRIMARY KEY` — сейчас используется запись `'main'`
   - `blob TEXT NOT NULL` — JSON-снимок общих данных платформы (`accounts`, `schools`, `projects`, `feedback`, `teacherScores`, `jury`, `juryScores`, `savedAt`)
   - `saved_at BIGINT NOT NULL DEFAULT 0` — timestamp последнего сохранения
   > При сохранении сервер объединяет изменения (`mergeMemory` в `src/lib/memory-merge.ts`), чтобы учителя, ученики, методист и жюри не затирали данные друг друга.
3. **`student_documents`** (`migrations/0002_student_documents.sql`):
   - `student_id TEXT NOT NULL` — ID ученика
   - `doc_id TEXT NOT NULL` — ID документа (или `step:...`, но в БД уходят загруженные документы ученика)
   - `teacher_id TEXT NOT NULL` — ID закреплённого учителя (есть индекс `student_documents_teacher_idx`)
   - `name TEXT NOT NULL` — имя файла
   - `size INTEGER NOT NULL DEFAULT 0` — размер в байтах
   - `data_url TEXT NOT NULL` — содержимое файла в Data URL (base64)
   - `uploaded_at TEXT NOT NULL` — дата загрузки (`YYYY-MM-DD`)
   - `PRIMARY KEY (student_id, doc_id)`

> Примечание: папка `migrations/auth/0001_auth.sql` не применяется, так как платформа использует собственную ролевую систему входа (ученик / учитель / методист / жюри / администратор `Admin011`) в `classroom_memory`.

---

## 2. Вариант А (рекомендуемый): создание базы в Neon

[Neon](https://neon.tech) — самый быстрый бесплатный Serverless PostgreSQL для Vercel.

1. Зарегистрируйтесь на **neon.tech** (можно через GitHub).
2. Нажмите **Create project**:
   - **Project name**: например `zhetysu-platform`
   - **Postgres version**: 16 или 17
   - **Region**: выберите ближайший к вашим пользователям или к серверу Vercel (например, `AWS Europe (Frankfurt)` — `eu-central-1`, или `Singapore`).
3. После создания проекта на дашборде нажмите кнопку **Connect**.
4. Включите переключатель **Connection pooling** (желательно **Pooled connection** — для serverless на Vercel это работает стабильнее при одновременных запросах).
5. Скопируйте строку подключения. Она выглядит так:
   ```text
   postgresql://neondb_owner:ПАРОЛЬ@ep-xxxx-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```

> В бесплатном тарифе Neon даёт 0.5 ГБ хранилища — для школьных проектов, аккаунтов, баллов и сотен документов этого достаточно.

---

## 3. Вариант Б: создание базы в Supabase

Если вы предпочитаете **Supabase**:

1. Создайте проект на [supabase.com](https://supabase.com).
2. Откройте **Connect** (вверху панели проекта) → выберите **Transaction pooler** (порт `6543`) или **Session pooler** (порт `5432`).
   > На Vercel лучше брать **Transaction pooler** (`...pooler.supabase.com:6543/postgres`), потому что serverless-функции Vercel не имеют IPv6 по умолчанию, а Direct Connection у Supabase часто только IPv6.
3. Скопируйте URI и подставьте пароль базы данных:
   ```text
   postgresql://postgres.PROJECT_REF:ВАШ_ПАРОЛЬ@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?sslmode=require
   ```
4. Если в пароле есть спецсимволы (`@`, `#`, `/`, `?`, `%`), закодируйте их в URL-формат (percent-encoding), или используйте пароль только из букв и цифр.

---

## 4. Подключение базы к Vercel

### Способ 1: вручную через Environment Variables (подходит и для Neon, и для Supabase)

1. Откройте ваш проект в **Vercel Dashboard**.
2. Перейдите в **Settings → Environment Variables**.
3. Добавьте переменную:
   - **Key**: `DATABASE_URL`
   - **Value**: вставьте вашу строку подключения из Neon или Supabase
   - **Environments**: отметьте **Production**, **Preview**, **Development**
4. Нажмите **Save**.
5. **Обязательно сделайте Redeploy!**
   Перейдите во вкладку **Deployments** → нажмите `⋮` на последнем деплое → **Redeploy** (без этого старая сборка не подхватит новую переменную).

### Способ 2: через Vercel Marketplace (интеграция Neon)

1. В Vercel откройте проект → **Storage** (или **Integrations**) → **Browse Marketplace** → **Neon**.
2. Подключите базу Neon — интеграция сама запишет `DATABASE_URL` в переменные проекта.
3. Запустите **Redeploy**, чтобы применились миграции `npm run build`.

---

## 5. Проверка, что база реально работает на Vercel

Откройте в браузере:
```text
https://ВАШ-ПРОЕКТ.vercel.app/api/health
```

Правильный ответ:
```json
{
  "ok": true,
  "db": "neon",
  "persistent": true,
  "tables": ["classroom_memory", "student_documents"],
  "features": {
    "aiCoach": false,
    "recoveryEmail": false
  }
}
```

Проверьте три поля:
- `"ok": true` — сервер успешно сделал `SELECT 1` в базе.
- `"db": "neon"` и `"persistent": true` — используется ваша внешняя PostgreSQL база, а не временный PGLite.
- `"tables": ["classroom_memory", "student_documents"]` — обе таблицы созданы.

---

## 6. Локальная работа с той же базой (`.env`)

Если хотите запускать сайт локально и видеть те же данные, что на Vercel (или создать отдельную ветку/базу в Neon для разработки):

1. Скопируйте шаблон переменных:
   ```bash
   cp .env.example .env
   ```
   *(На Windows в PowerShell: `Copy-Item .env.example .env`)*
2. Откройте `.env` и вставьте `DATABASE_URL`:
   ```env
   DATABASE_URL="postgresql://neondb_owner:ПАРОЛЬ@ep-xxxx-pooler.../neondb?sslmode=require"
   ```
3. Примените миграции вручную (проверка подключения):
   ```bash
   npm run db:migrate
   ```
   Вы должны увидеть:
   ```text
   [migrate] applied 0002_student_documents.sql
   [migrate] applied 0003_classroom_memory.sql
   [migrate] done — 2 migration(s) applied.
   ```
   При повторном запуске выведет `[migrate] up to date.`.
4. Запустите проект:
   ```bash
   npm run dev
   ```
   И проверьте `http://localhost:8080/api/health`.

> Никогда не удаляйте `.env` из `.gitignore` и не загружайте `.env` в GitHub — в нём лежит пароль от вашей базы!

---

## 7. Полезные SQL-запросы для управления базой

Вы можете выполнять эти запросы прямо в **Neon SQL Editor** (или **Supabase SQL Editor**, `psql`, DBeaver, pgAdmin).

### Проверить применённые миграции
```sql
SELECT * FROM _migrations ORDER BY applied_at;
```

### Посмотреть размер данных в таблицах
```sql
SELECT
  id,
  to_timestamp(saved_at / 1000.0) AS last_saved,
  pg_size_pretty(octet_length(blob)::bigint) AS memory_size
FROM classroom_memory;

SELECT
  count(*) AS total_docs,
  pg_size_pretty(coalesce(sum(octet_length(data_url)), 0)::bigint) AS docs_size
FROM student_documents;
```

### Посмотреть список всех зарегистрированных аккаунтов
```sql
SELECT
  acc->>'id'        AS id,
  acc->>'role'      AS role,
  acc->>'name'      AS name,
  acc->>'login'     AS login,
  acc->>'email'     AS email,
  acc->>'schoolId'  AS school_id,
  acc->>'teacherId' AS teacher_id
FROM classroom_memory,
     jsonb_array_elements((blob::jsonb)->'accounts') AS acc
WHERE id = 'main'
ORDER BY acc->>'role', acc->>'name';
```

### Посмотреть список школ и кодов приглашения
```sql
SELECT
  sch->>'id'          AS id,
  sch->>'name'        AS name,
  sch->>'code'        AS invite_code,
  sch->>'methodistId' AS methodist_id
FROM classroom_memory,
     jsonb_array_elements((blob::jsonb)->'schools') AS sch
WHERE id = 'main';
```

### Посмотреть загруженные документы учеников (без тяжёлого base64)
```sql
SELECT
  student_id,
  doc_id,
  teacher_id,
  name,
  round(size / 1024.0, 1) AS size_kb,
  uploaded_at
FROM student_documents
ORDER BY uploaded_at DESC;
```

### Удалить лишний документ вручную
```sql
DELETE FROM student_documents
WHERE student_id = 'ID_УЧЕНИКА' AND doc_id = 'ID_ДОКУМЕНТА';
```

### Сделать полный сброс данных (ОСТОРОЖНО — удалит все аккаунты, проекты и файлы!)
```sql
TRUNCATE TABLE student_documents;
DELETE FROM classroom_memory WHERE id = 'main';
```
После этого при открытии сайта заново создастся только встроенный аккаунт администратора (`Admin011` / `0111648`).

---

## 8. Резервное копирование (бэкап)

### Вариант 1: встроенные снимки в Neon
В Neon на вкладке **Branches / Restore** есть Point-in-Time Restore (откат базы на любой момент за последние 24 часа на Free-тарифе).

### Вариант 2: экспорт через `pg_dump`
```bash
pg_dump "ВАШ_DATABASE_URL" --format=custom --file=zhetysu-backup.dump
```
Восстановление:
```bash
pg_restore --clean --if-exists --no-owner --dbname="ВАШ_DATABASE_URL" zhetysu-backup.dump
```

---

## 9. Частые проблемы и решения

1. **`/api/health` показывает `"db": "pglite"` после деплоя на Vercel**
   - Причина: переменная `DATABASE_URL` не добавлена в **Settings → Environment Variables**, добавлена не для того окружения (нужен **Production**), или не был сделан **Redeploy** после сохранения переменной.
2. **Ошибка загрузки слишком большого документа на Vercel**
   - У обычных Serverless-функций Vercel жёсткий лимит тела HTTP-запроса — **4.5 МБ**. Фотографии в проекте автоматически сжимаются на клиенте (`canvas.toDataURL`), а обычные файлы ограничены в UI до 4 МБ (в base64 это ~5.3 МБ, поэтому файлы > ~3.2 МБ могут упереться в лимит Vercel 4.5 МБ). Рекомендуйте ученикам загружать PDF/DOCX до 3 МБ.
3. **Ошибка SSL при подключении к стороннему PostgreSQL**
   - В `src/lib/db.ts` и `scripts/migrate.mjs` уже настроена поддержка SSL как для Neon, так и для Supabase Pooler. Убедитесь, что в конце `DATABASE_URL` указано `?sslmode=require`.
4. **Не запускается `npm run db:migrate` на компьютере**
   - Проверьте, что файл называется ровно `.env` (а не `.env.txt`), лежит в корне проекта рядом с `package.json`, и внутри указана валидная строка `DATABASE_URL=...`.
