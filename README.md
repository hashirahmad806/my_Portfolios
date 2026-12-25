# Hashir Ahmad · portfolio

| Folder | What it is |
|---|---|
| [`frontend/`](frontend/README.md) | The website: Astro, TypeScript, Three.js |
| [`backend/`](backend) | Express API for the contact form, GitHub activity and downloads |
| [`studio/`](studio/README.md) | Sanity editor for posts, projects, achievements, photo and CV |

## Run locally

```bash
cd backend && npm install && npm run dev    # needs backend/.env, see below
cd frontend && npm install && npm run dev   # http://localhost:4321
```

`backend/.env`: `PORT=5000`, `MONGO_URI`, `NODE_ENV`, `FRONTEND_URL=http://localhost:4321`, `JWT_SECRET`.

## Deploy

- **Website:** root directory `frontend`, build `npm run build`, output `dist`.
  Set `VITE_API_URL` (or `PUBLIC_API_URL`) to the backend address ending in `/api`,
  and `PUBLIC_SANITY_PROJECT_ID` to read content from Sanity.
- **Backend:** root directory `backend`, start `node server.js`, with the variables above.

The files in `frontend/public/` (CV and certificates) are also served by `GET /api/download/...`,
so keep them where they are.

## API

| Route | Use |
|---|---|
| `POST /api/contact` | send a message |
| `GET /api/github` | GitHub activity |
| `GET /api/download/cv`, `/certificate`, `/cert/:filename` | documents |
| `GET /api/projects` | project list |
| `GET /api/health` | health check |

## Licence

MIT © Hashir Ahmad
