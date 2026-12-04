import mongoose from "mongoose";

// One document per change made to a post.
// "before" / "after" are free-form snapshots: MongoDB doesn't need a fixed
// schema for them, so if posts get new fields later, nothing here changes.
const activitySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ["create", "update", "delete"],
      required: true,
    },
    // References a document in the "posts" collection (like a foreign key)
    postId: { type: mongoose.Schema.Types.ObjectId, ref: "Post", required: true, index: true },
    before: { type: mongoose.Schema.Types.Mixed, default: null },
    after: { type: mongoose.Schema.Types.Mixed, default: null },
    meta: {
      ip: String,
      userAgent: String,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export default mongoose.model("Activity", activitySchema);
