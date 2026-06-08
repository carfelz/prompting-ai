import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

// Load environment variables before importing other local modules
dotenv.config();

import authRouter from "./routes/auth";
import settingsRouter from "./routes/settings";
import promptsRouter from "./routes/prompts";
import { setupSwagger } from "./utils/swagger";

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Mount routes
app.use("/api/auth", authRouter);
app.use("/api/settings", settingsRouter);
app.use("/api/prompts", promptsRouter);

// Host Swagger OpenAPI docs
setupSwagger(app);

// Simple Healthcheck
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date() });
});

interface CustomError extends Error {
  status?: number;
}

// Global Error Handler
app.use((err: CustomError, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error.",
  });
  void _next;
});

app.listen(PORT, () => {
  console.log(`🚀 Monolith backend running on http://localhost:${PORT}`);
  console.log(`📚 Swagger documentation available on http://localhost:${PORT}/api-docs`);
});

export default app;
