# web — Next.js app

```bash
npm install
npm run db:dev    # embedded Postgres + migrate + bootstrap + seed
npm run dev
```

- Health: `/api/health`
- Admin: `/uz/admin/login`

Public design under `src/components/home`, `OriginPage`, `globals.css` is clone-critical — do not refactor for admin work.
