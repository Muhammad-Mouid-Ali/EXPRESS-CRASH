import mongoose from "mongoose";
import Activity from "../models/Activity.js";

// @desc  Get recent activity (newest first)
// @route GET /api/activity?limit=n&postId=<id>
export const getActivity = async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const filter = {};

  if (req.query.postId) {
    if (!mongoose.isValidObjectId(req.query.postId)) {
      const error = new Error(`"${req.query.postId}" is not a valid post id`);
      error.status = 400;
      throw error;
    }
    filter.postId = req.query.postId;
  }

  const activity = await Activity.find(filter).sort({ createdAt: -1 }).limit(limit);
  res.status(200).json(activity);
};
