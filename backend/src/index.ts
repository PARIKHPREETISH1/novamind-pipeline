import express from "express";
import cors from "cors";
import { config } from "./config";
import { requestLogger } from "./middleware/requestLogger";
import { errorHandler } from "./middleware/errorHandler";
import routes from "./routes";
import pino from "pino";

const logger = pino({ name: "server" });

const app = express();

// Middleware
app.use(cors({ origin: config.FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(requestLogger);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api", routes);

// Error handling (must be last)
app.use(errorHandler);

app.listen(config.PORT, () => {
  logger.info(`NovaMind API running on http://localhost:${config.PORT}`);
  logger.info(`Environment: ${config.NODE_ENV}`);
});

export default app;
