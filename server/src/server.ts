import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import app from "./app.js";
import connectDB from "./config/database.js";

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  await connectDB();
  console.log("🔑 GEMINI_API_KEY loaded:", Boolean(process.env.GEMINI_API_KEY));

  app.listen(PORT, () => {
    console.log(`🚀 FinSight AI Backend running on http://localhost:${PORT}`);
  });
};

startServer();
