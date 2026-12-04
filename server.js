import express from "express";
import path from "path";
import colors from "colors";
import { fileURLToPath } from "url";
import posts from "./routes/posts.js";
import activity from "./routes/activity.js";
import logger from "./middleware/logger.js";
import errorHandler from "./middleware/error.js";
import notFound from "./middleware/notFound.js";
import { initPostgres } from "./config/postgres.js";
import { connectMongo } from "./config/mongo.js";

const port = process.env.PORT || 8000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Logger middleware
app.use(logger);

// Static folder
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.use("/api/posts", posts);
app.use("/api/activity", activity);

// Error handlers
app.use(notFound);
app.use(errorHandler);

// Connect to the databases first, then start the server
const start = async () => {
  try {
    await initPostgres();
  } catch (error) {
    console.error(`Could not connect to PostgreSQL: ${error.message}`.red);
    process.exit(1);
  }

  await connectMongo();

  app.listen(port, () => console.log(`Server is running on port ${port}`.green));
};

start();
