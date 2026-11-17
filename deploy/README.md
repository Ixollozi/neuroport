# Deploy — VPS + Docker

1. Copy `deploy/.env.example` → `deploy/.env` and set secrets.
2. `docker compose up -d --build`
3. Open `/uz/admin/login` with `ADMIN_BOOTSTRAP_*` credentials.
4. Point DNS / TLS certs into `deploy/certs` and enable HTTPS block in `nginx/neyroport.conf`.

## Restore

See root [README.md](../README.md#restore-postgres).

## Local DB only

```bash
docker compose -f docker-compose.dev.yml up -d
```

Then in `web/`: `npx prisma migrate deploy && npm run db:bootstrap`.
