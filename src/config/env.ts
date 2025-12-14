import dotenv from "dotenv";
import { z } from "zod";

// Load .env into process.env
dotenv.config();

const envSchema = z.object({
  // Server
  PORT: z.coerce.number().default(8000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),

  // Database
  SCHEMA_NAME: z.string().min(1, "SCHEMA_NAME is required"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  // Auth / JWT
  JWT_ACCESS_SECRET: z.string().min(1, "JWT_ACCESS_SECRET is required"),
  JWT_REFRESH_SECRET: z.string().min(1, "JWT_REFRESH_SECRET is required"),
  JWT_ACCESS_EXPIRY: z.string().default("15m"),
  JWT_REFRESH_EXPIRY: z.string().default("7d"),
  CLEAR_TOKEN_SECRET: z.string().min(1, "CLEAR_TOKEN_SECRET is required"),

  // Application
  APP_TYPE: z.string().default("cms"),

  // Email
  EMAIL_USER: z.string().min(1, "EMAIL_USER is required"),
  EMAIL_PASS: z.string().min(1, "EMAIL_PASS is required"),

  // Domain
  BASE_DOMAIN: z.string().default("paisaid.com.la"),

  // Other app constants
  MAX_LOGIN_RECORD: z.coerce.number().default(10),
  SEED_PASSWORD: z.string().default("password"),

  // Cloudinary
  CLOUDINARY_URL: z.string().min(1, "CLOUDINARY_URL is required"),
  CLOUDINARY_CLOUD_NAME: z.string().min(1, "CLOUDINARY_CLOUD_NAME is required"),
  CLOUDINARY_API_KEY: z.string().min(1, "CLOUDINARY_API_KEY is required"),
  CLOUDINARY_API_SECRET: z.string().min(1, "CLOUDINARY_API_SECRET is required"),
  CLOUDINARY_UPLOAD_FOLDER: z.string().default("uploads"),
});

// Validate env vars
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:", JSON.stringify(parsed.error.format(), null, 2));
  process.exit(1);
}

export const env = parsed.data;

// Export as 'config' to maintain compatibility with existing imports
export const config = {
  port: env.PORT,
  nodeEnv: env.NODE_ENV,
  schemaName: env.SCHEMA_NAME,
  databaseUrl: env.DATABASE_URL,
  jwtAccessSecret: env.JWT_ACCESS_SECRET,
  jwtRefreshSecret: env.JWT_REFRESH_SECRET,
  jwtAccessExpiry: env.JWT_ACCESS_EXPIRY,
  jwtRefreshExpiry: env.JWT_REFRESH_EXPIRY,
  clearTokenSecret: env.CLEAR_TOKEN_SECRET,
  appType: env.APP_TYPE,
  emailUser: env.EMAIL_USER,
  emailPass: env.EMAIL_PASS,
  baseDomain: env.BASE_DOMAIN,
  maxLoginRecord: env.MAX_LOGIN_RECORD,
  seedPassword: env.SEED_PASSWORD,
  cloudinaryUrl: env.CLOUDINARY_URL,
  cloudinaryCloudName: env.CLOUDINARY_CLOUD_NAME,
  cloudinaryApiKey: env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: env.CLOUDINARY_API_SECRET,
  cloudinaryUploadFolder: env.CLOUDINARY_UPLOAD_FOLDER,
};
