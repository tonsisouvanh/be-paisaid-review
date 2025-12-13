import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express, { type Express, type Request, type Response } from "express";
import fs from "fs";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import corsOptions from "./config/corOrigins.js";
import { config } from "./config/env.js";
import { logger } from "./lib/logger.js";
// Cron Jobs
import "./cron.js";
import { responseFormatter } from "./lib/responseFormatter.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { ErrorCodes } from "./config/errorCodes.js";
// import { globalApiRateLimit } from "./middleware/rateLimitMiddleware";
import routes from "./routes/index.js";
import { configureCloudinary } from "./config/cloudinary.js";

// Load environment variables
dotenv.config();

// ESM compatibility for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app: Express = express();
configureCloudinary();
// Enable trust proxy for correct IP detection behind load balancers/reverse proxies
app.set("trust proxy", 1);

/**
 * ==============================================================================
 * Middleware Configuration
 * ==============================================================================
 */

// Security Middleware
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false,
    frameguard: false, // Allow embedding
  })
);

// Logging with Morgan & Winston
const morganFormat = ":method :url :status :response-time ms";

app.use(
  morgan(morganFormat, {
    stream: {
      write: (message) => {
        const logObject = {
          method: message.split(" ")[0],
          url: message.split(" ")[1],
          status: message.split(" ")[2],
          responseTime: message.split(" ")[3],
        };
        logger.http(JSON.stringify(logObject));
      },
    },
  })
);

// CORS Config
app.use(cors(corsOptions));

// Body Parsing & Cookie Parser
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cookieParser());

// Custom Response Formatter
app.use(responseFormatter);

// Static Files
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Rate Limiting (Conditional)
// app.use(globalApiRateLimit);

/**
 * ==============================================================================
 * Routes
 * ==============================================================================
 */

// Health Check Route
app.get("/health", (req: Request, res: Response) => {
  logger.info("Health check endpoint called");
  logger.debug("Debug log: checking system vitals...");
  res.status(200).json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    version: process.env.npm_package_version || "1.0.0",
  });
});

// API Routes
app.use("/api/v1", routes);

// 404 Handler
app.all("*", (req: Request, res: Response) => {
  if (req.accepts("html")) {
    const filePath = path.join(__dirname, "views", "404.html");
    if (fs.existsSync(filePath)) {
      res.status(404).sendFile(filePath);
    } else {
      res.status(404).send("<h1>404 Not Found</h1><p>The requested resource was not found.</p>");
    }
  } else if (req.accepts("json")) {
    res.status(404).json({ message: "404 Not Found", errorCode: ErrorCodes.RESOURCE_NOT_FOUND });
  } else {
    res.status(404).type("txt").send("404 Not Found");
  }
});

// Global Error Handler
app.use(errorHandler);

/**
 * ==============================================================================
 * Server Startup & Graceful Shutdown
 * ==============================================================================
 */

const server = app.listen(config.port, () => {
  logger.info(`🚀 Server running on port ${config.port}`);
  logger.info(`To test locally: http://localhost:${config.port}/health`);
});

// Graceful Shutdown Logic
const shutdown = (signal: string) => {
  console.log(`\n${signal} received. Closing server...`);
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Global Catch-all for Uncaught Exceptions
process.on("uncaughtException", (error: Error) => {
  console.error("Uncaught Exception:", error);
  // Ideally, log the error to an external service and restart the process
  // process.exit(1); // Exit with failure (monitor tools like PM2 should restart it)
});

// Global Catch-all for Unhandled Rejections
process.on("unhandledRejection", (reason: any, promise: Promise<any>) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  // Ideally, log the error to an external service
});
