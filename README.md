# taba3Job

Track every job and internship application from wishlist to offer.

- **Backend**: Express 5, Mongoose, JWT in an httpOnly cookie, zod validation, helmet, rate limiting.
- **Frontend**: React 19, Redux Toolkit, Tailwind CSS 4, axios, React Router. Built by Vite and served by nginx.
- **Database**: MongoDB 8.

## Run with Docker

```bash
cp .env.example .env   # then fill in the values (a JWT_SECRET generator command is inside)
docker compose up -d --build
```

App: http://localhost:8080 (port set by `APP_PORT`).

nginx serves the SPA and proxies `/api` to the backend, so the session cookie stays first-party
(`SameSite=Strict`, `HttpOnly`). The backend and database are not exposed publicly; MongoDB is bound to
`127.0.0.1` only.

Optional database UI: `docker compose --profile tools up -d mongo-express` then http://localhost:8081.

**Before exposing it on the internet:** serve it over HTTPS, set `COOKIE_SECURE=true`, use strong
MongoDB credentials, and remove the MongoDB port mapping.

## Local development

```bash
docker compose up -d mongodb
cd backend  && npm install && npm run dev    # http://localhost:3000, reads backend/.env
cd frontend && npm install && npm run dev    # http://localhost:5173, proxies /api to :3000
```

## API

Every route except `register`, `login`, `logout` and `health` requires the session cookie.

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/health` | Liveness and database status |
| POST | `/api/auth/register` | `{ name, email, password }` |
| POST | `/api/auth/login` | `{ email, password }` |
| POST | `/api/auth/logout` | Clears the cookie |
| GET | `/api/auth/me` | Current user |
| GET | `/api/applications` | `?status=&type=&q=&sort=recent\|applied\|company\|oldest&page=&limit=` |
| GET | `/api/applications/stats` | Counts by status and type |
| POST | `/api/applications` | Create |
| GET | `/api/applications/:id` | Read one |
| PATCH | `/api/applications/:id` | Update any fields, including `status` (status changes are logged in `history`) |
| DELETE | `/api/applications/:id` | Delete |

Application fields: `type` (`job` \| `internship`), `company`, `position`, `location`, `workMode`
(`onsite` \| `remote` \| `hybrid`), `link`, `description`, `compensation`, `status`
(`wishlist` \| `applied` \| `interview` \| `offer` \| `rejected`), `appliedAt`.
