import mongoose from "mongoose";

// The Mongo version of the Postgres "posts" table.
// No CREATE TABLE needed: the "posts" collection is created on the first insert.
const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please include a title"],
      trim: true,
      maxlength: [255, "Title can't be longer than 255 characters"],
    },
  },
  {
    // Adds createdAt and updatedAt automatically (like DEFAULT NOW() in SQL)
    timestamps: true,
    // When sent as JSON: include "id" (a string copy of _id) and hide "__v"
    toJSON: { virtuals: true, versionKey: false },
  },
);

export default mongoose.model("Post", postSchema);
