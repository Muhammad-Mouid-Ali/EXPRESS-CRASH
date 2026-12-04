import express from "express";
import { getActivity } from "../controllers/activityController.js";

const router = express.Router();

// Get recent activity from MongoDB
router.get("/", getActivity);

export default router;
