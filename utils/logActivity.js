import Activity from "../models/Activity.js";
import { isMongoConnected } from "../config/mongo.js";

// Save an activity entry in MongoDB.
const logActivity = async (req, { action, postId, before = null, after = null }) => {
  if (!isMongoConnected()) return;

  try {
    await Activity.create({
      action,
      postId,
      before,
      after,
      meta: { ip: req.ip, userAgent: req.get("user-agent") },
    });
  } catch (error) {
    console.error(`Failed to log activity: ${error.message}`.red);
  }
};

export default logActivity;
