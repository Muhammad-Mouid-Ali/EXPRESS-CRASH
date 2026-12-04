import mongoose from "mongoose";

// Connect to MongoDB
export const connectMongo = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log("MongoDB connected".cyan);
  } catch (error) {
    console.warn(
      `MongoDB not connected (${error.message}). Activity log is disabled.`
        .yellow,
    );
  }
};

export const isMongoConnected = () => mongoose.connection.readyState === 1;
