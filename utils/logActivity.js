import Activity from "../models/Activity.js";

// Save an activity entry in MongoDB.
// Never throws: a logging failure shouldn't break the actual request.
const logActivity = async (req, { action, postId, before = null, after = null }) => {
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
