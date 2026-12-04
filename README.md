# Express Crash: MongoDB-only version (branch `mongodb-only`)

A small Express 5 REST API where **everything is stored in MongoDB** using Mongoose.
This branch is for learning CRUD with MongoDB.

> The `main` branch has the other version: posts in **PostgreSQL**, activity log in MongoDB.
> Switch with `git checkout main` / `git checkout mongodb-only` (run `npm install` after switching).

| Collection   | What it stores |
|--------------|----------------|
| `posts`      | The posts: `_id`, `title`, `createdAt`, `updatedAt` |
| `activities` | One document per create/update/delete, with before/after snapshots |

## CRUD: Mongoose vs SQL

| Operation | Mongoose (this branch) | SQL (`main` branch) |
|-----------|------------------------|---------------------|
| Create    | `Post.create({ title })` | `INSERT INTO posts (title) VALUES ($1) RETURNING *` |
| Read all  | `Post.find().sort({ createdAt: 1 }).limit(n)` | `SELECT * FROM posts ORDER BY id LIMIT $1` |
| Read one  | `Post.findById(id)` | `SELECT * FROM posts WHERE id = $1` |
| Update    | `post.title = title; await post.save()` | `UPDATE posts SET title = $1 WHERE id = $2` |
| Delete    | `Post.findByIdAndDelete(id)` | `DELETE FROM posts WHERE id = $1 RETURNING *` |

## Setup

1. Start MongoDB, either installed locally or with Docker: `docker compose up -d`
2. Copy `.env.example` to `.env`. It uses a separate database, `express_crash_mongo`, so this
   branch's data doesn't mix with the `main` branch's `express_crash` database.
3. `npm install`, then `npm run dev`
4. Open http://localhost:8000. Three starter posts are added on first start.

## API

| Method | Route | Description |
|--------|-------|-------------|
| GET    | `/api/posts?limit=n` | All posts (optional limit) |
| GET    | `/api/posts/:id` | Single post (`id` is a 24-character ObjectId) |
| POST   | `/api/posts` | Create, body `{ "title": "..." }` |
| PUT    | `/api/posts/:id` | Update, body `{ "title": "..." }` |
| DELETE | `/api/posts/:id` | Delete |
| GET    | `/api/activity?limit=n&postId=<id>` | Recent activity |
