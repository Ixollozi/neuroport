# NeyroPort Uzbekistan

Пересборка [neyroport.ru](https://neyroport.ru/) под рынок Узбекистана.

Приложение: [`web/`](web/README.md). Публичный UI — 1:1 clone; админка и API — отдельно (см. `AGENTS.md`).

## Local development

```bash
cd web
cp .env.example .env   # if needed
npm install

# Postgres without Docker (Windows OK even under Admin):
npm run db:dev

# or Docker:
# docker compose -f ../deploy/docker-compose.dev.yml up -d
# npx prisma migrate deploy && npm run db:bootstrap && npm run db:seed-content

npm run dev
```

Check: http://localhost:3000/api/health → `{"ok":true,"db":true}`

- Site: http://localhost:3000 → `/uz` (also `/ru`)
- Admin: `/uz/admin/login` (`ADMIN_BOOTSTRAP_*` from `.env`)
- Smoke: `npm run smoke`

### Env (never commit secrets)

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Postgres connection |
| `SESSION_SECRET` | iron-session cookie (≥32 chars) |
| `ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD` | first admin upsert |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | lead notify (optional) |
| `NOTIFY_WEBHOOK_URL` | alternate lead webhook (optional) |
| `LOG_LEVEL` | pino level |

Contacts and CMS content come from Postgres with fallback to `web/src/content/site.ts`.

## Production (VPS + Docker)

```bash
cd deploy
cp .env.example .env   # fill SESSION_SECRET, DB password, admin bootstrap
docker compose up -d --build
```

Stack: `web` (Next), `db` (Postgres 16), `nginx` (TLS/headers/body limit on `/api/leads`), `backup` (cron).

### Restore Postgres

```bash
docker compose exec -T db pg_restore -U neyroport -d neyroport --clean --if-exists < backups/db/neyroport_YYYYMMDD_HHMMSS.dump
```

### Restore media

```bash
tar -xzf backups/media/media_YYYYMMDD_HHMMSS.tar.gz -C /path/to/public/media
```

Logrotate sample: `deploy/logrotate/neyroport`.
