# Express Crash: PostgreSQL + MongoDB

A small Express 5 REST API that uses two databases, each for what it's good at:

| Database   | What it stores | Why |
|------------|----------------|-----|
| PostgreSQL | `posts` table (id, title, created_at, updated_at) | Fixed structure, unique ids, constraints: relational data |
| MongoDB    | `activities` collection: one document per create/update/delete, with before/after snapshots | Append-only log, flexible shape, no migrations needed when posts change |

The posts API works even if MongoDB is down; only the activity log is disabled.

## Setup

1. Start the databases, either installed locally or with Docker:
   ```
   docker compose up -d
   ```
2. Copy `.env.example` to `.env` and adjust the connection strings if needed.
   If Postgres isn't from Docker, create the database first: `CREATE DATABASE express_crash;`
3. Install and run:
   ```
   npm install
   npm run dev
   ```
4. Open http://localhost:8000. The `posts` table is created and seeded on first start.

## API

| Method | Route | Description |
|--------|-------|-------------|
| GET    | `/api/posts?limit=n` | All posts (optional limit) |
| GET    | `/api/posts/:id` | Single post |
| POST   | `/api/posts` | Create, body `{ "title": "..." }` |
| PUT    | `/api/posts/:id` | Update, body `{ "title": "..." }` |
| DELETE | `/api/posts/:id` | Delete |
| GET    | `/api/activity?limit=n&postId=n` | Recent activity from MongoDB |
