# Chefco backend

Express 5 + TypeScript API. Requires Node 22.9 or newer.

```
npm install
cp .env.example .env   # then set MONGODB_URI
npm run dev
```

The API runs on http://localhost:4000. Check it at `GET /api/health`.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start with reload on change |
| `npm run build` | Compile to `dist/` |
| `npm start` | Run the compiled server |
| `npm test` | Run the tests |
| `npm run typecheck` | Type-check source and tests |

To add an endpoint, create a router in `src/routes/` and mount it in `src/routes/index.ts`.
