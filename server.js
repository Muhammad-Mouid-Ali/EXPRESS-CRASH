import express from "express";
import path from "path";
import posts from "./routes/posts.js";
import logger from "./middleware/logger.js";
import errorHandler from "./middleware/error.js";
import notFound from "./middleware/notFound.js";
import { fileURLToPath } from "url";

const port = process.env.PORT || 8000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

//Logger Middleware
app.use(logger);

// //static folder
app.use(express.static(path.join(__dirname, "public")));

//route
app.use("/api/posts", posts);

//error handler
app.use(notFound);
app.use(errorHandler);

app.listen(8000, () => console.log(`Server is running on port ${port}`));
