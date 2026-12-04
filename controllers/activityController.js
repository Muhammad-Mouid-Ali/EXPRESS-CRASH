import Activity from "../models/Activity.js";
import { isMongoConnected } from "../config/mongo.js";

// @desc  Get recent activity (newest first)
// @route GET /api/activity?limit=n&postId=n
export const getActivity = async (req, res) => {
  if (!isMongoConnected()) {
    const error = new Error("Activity log unavailable: MongoDB is not connected");
    error.status = 503;
    throw error;
  }

  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const filter = {};
  if (req.query.postId) 
    filter.postId = Number(req.query.postId);

  const activity = await Activity.find(filter).sort({ createdAt: -1 }).limit(limit);
  res.status(200).json(activity);
};
