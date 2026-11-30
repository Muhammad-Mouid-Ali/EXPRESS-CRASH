import express, { raw } from "express";
import {
  createPost,
  deletePost,
  getPost,
  getPosts,
  updatePost,
} from "../controllers/postController.js";
const router = express.Router();

// const logger = (req, res, next) => {
//   console.log(
//     `${req.method} ${req.protocol}://${req.get("host")}${req.originalUrl}`,
//   );
//   next();
// };

// Get all posts
router.get("/", getPosts);

// Get single post
router.get("/:id", getPost);

//create new posts
router.post("/", createPost);

//update post
router.put("/:id", updatePost);

//delete post
router.delete("/:id", deletePost);

export default router;
