import mongoose from "mongoose";
import Post from "../models/Post.js";
import logActivity from "../utils/logActivity.js";

// Helper: build an error with an HTTP status for the error middleware
const httpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

// Helper: MongoDB ids are 24-character hex strings (ObjectIds), not numbers
const getId = (req) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw httpError(400, `"${id}" is not a valid post id`);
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

// Note: in Express 5, errors thrown inside async handlers are passed
// to the error middleware automatically, so no try/catch is needed here.

// @desc  Get all posts                       (READ many)
// @route GET /api/posts?limit=n
export const getPosts = async (req, res) => {
  const limit = parseInt(req.query.limit);

  // SQL: SELECT * FROM posts ORDER BY created_at LIMIT n
  let query = Post.find().sort({ createdAt: 1 });
  if (!isNaN(limit) && limit > 0) query = query.limit(limit);

  const posts = await query;
  res.status(200).json(posts);
};

// @desc  Get single post                     (READ one)
// @route GET /api/posts/:id
export const getPost = async (req, res) => {
  const id = getId(req);

  // SQL: SELECT * FROM posts WHERE id = $1
  const post = await Post.findById(id);
  if (!post) {
    throw httpError(404, `A post with the id of ${id} was not found`);
  }

  res.status(200).json(post);
};

// @desc  Create new post                     (CREATE)
// @route POST /api/posts
export const createPost = async (req, res) => {
  const title = getTitle(req);

  // SQL: INSERT INTO posts (title) VALUES ($1) RETURNING *
  const post = await Post.create({ title });

  await logActivity(req, { action: "create", postId: post._id, after: post.toJSON() });
  res.status(201).json(post);
};

// @desc  Update a post                       (UPDATE)
// @route PUT /api/posts/:id
export const updatePost = async (req, res) => {
  const id = getId(req);
  const title = getTitle(req);

  // Load the document, keep a copy of the old version for the log, then change and save it
  const post = await Post.findById(id);
  if (!post) {
    throw httpError(404, `A post with the id of ${id} was not found`);
  }
  const before = post.toJSON();

  // SQL: UPDATE posts SET title = $1, updated_at = NOW() WHERE id = $2
  post.title = title;
  await post.save(); // runs the schema validation and bumps updatedAt

  await logActivity(req, { action: "update", postId: post._id, before, after: post.toJSON() });
  res.status(200).json(post);
};

// @desc  Delete a post                       (DELETE)
// @route DELETE /api/posts/:id
export const deletePost = async (req, res) => {
  const id = getId(req);

  // SQL: DELETE FROM posts WHERE id = $1 RETURNING *
  const post = await Post.findByIdAndDelete(id);
  if (!post) {
    throw httpError(404, `A post with the id of ${id} was not found`);
  }

  await logActivity(req, { action: "delete", postId: post._id, before: post.toJSON() });
  res.status(200).json({ msg: `Post ${id} deleted`, post });
};
