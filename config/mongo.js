import mongoose from "mongoose";
import Post from "../models/Post.js";

// Connect to MongoDB using MONGO_URI, e.g. mongodb://127.0.0.1:27017/express_crash
// MongoDB now stores everything (posts + activity log), so the app can't run without it.
export const connectMongo = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 3000,
  });
  console.log("MongoDB connected".cyan);

  // Seed a few posts the first time so the app isn't empty
  if ((await Post.countDocuments()) === 0) {
    await Post.insertMany([
      { title: "Post One" },
      { title: "Post Two" },
      { title: "Post Three" },
    ]);
  }
};

export const isMongoConnected = () => mongoose.connection.readyState === 1;
