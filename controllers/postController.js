import pool from "../config/postgres.js";
import logActivity from "../utils/logActivity.js";

// Helper: build an error with an HTTP status for the error middleware
const httpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

// Helper: read and validate :id from the URL
const getId = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw httpError(400, `"${req.params.id}" is not a valid post id`);
  }
  return id;
};

// Helper: read and validate the title from the body
const getTitle = (req) => {
  const title = req.body?.title?.trim();
  if (!title) {
    throw httpError(400, "Please include a title");
  }
  return title;
};



// @desc  Get all posts
// @route GET /api/posts?limit=n
export const getPosts = async (req, res) => {
  const limit = parseInt(req.query.limit);

  const { rows } =
    !isNaN(limit) && limit > 0
      ? await pool.query("SELECT * FROM posts ORDER BY id LIMIT $1", [limit])
      : await pool.query("SELECT * FROM posts ORDER BY id");

  res.status(200).json(rows);
};

// @desc  Get single post
// @route GET /api/posts/:id
export const getPost = async (req, res) => {
  const id = getId(req);
  const { rows } = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);

  if (rows.length === 0) {
    throw httpError(404, `A post with the id of ${id} was not found`);
  }

  res.status(200).json(rows[0]);
};

// @desc  Create new post
// @route POST /api/posts
export const createPost = async (req, res) => {
  const title = getTitle(req);

  const { rows } = await pool.query(
    "INSERT INTO posts (title) VALUES ($1) RETURNING *",
    [title],
  );
  const post = rows[0];

  await logActivity(req, { action: "create", postId: post.id, after: post });
  res.status(201).json(post);
};

// @desc  Update a post
// @route PUT /api/posts/:id
export const updatePost = async (req, res) => {
  const id = getId(req);
  const title = getTitle(req);

  const existing = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);
  if (existing.rows.length === 0) {
    throw httpError(404, `A post with the id of ${id} was not found`);
  }

  const { rows } = await pool.query(
    "UPDATE posts SET title = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
    [title, id],
  );
  const post = rows[0];

  await logActivity(req, {
    action: "update",
    postId: id,
    before: existing.rows[0],
    after: post,
  });
  res.status(200).json(post);
};

// @desc  Delete a post
// @route DELETE /api/posts/:id
export const deletePost = async (req, res) => {
  const id = getId(req);

  const { rows } = await pool.query(
    "DELETE FROM posts WHERE id = $1 RETURNING *",
    [id],
  );
  if (rows.length === 0) {
    throw httpError(404, `A post with the id of ${id} was not found`);
  }

  await logActivity(req, { action: "delete", postId: id, before: rows[0] });
  res.status(200).json({ msg: `Post ${id} deleted`, post: rows[0] });
};
