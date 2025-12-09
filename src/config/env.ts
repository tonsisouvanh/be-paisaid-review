import dotenv from "dotenv";

// Load .env into process.env
dotenv.config();

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`❌ Missing required env var: ${key}`);
  }
  return value;
}

export const config = {
  // Server
  port: parseInt(requireEnv("PORT", "8000"), 10),
  nodeEnv: requireEnv("NODE_ENV", "development"),

  // Database
  schemaName: requireEnv("SCHEMA_NAME"),
  databaseUrl: requireEnv("DATABASE_URL"),

  // Auth / JWT
  jwtAccessSecret: requireEnv("JWT_ACCESS_SECRET"),
  jwtRefreshSecret: requireEnv("JWT_REFRESH_SECRET"),
  jwtAccessExpiry: requireEnv("JWT_ACCESS_EXPIRY", "15m"),
  jwtRefreshExpiry: requireEnv("JWT_REFRESH_EXPIRY", "7d"),
  clearTokenSecret: requireEnv("CLEAR_TOKEN_SECRET"),

  // Application
  appType: requireEnv("APP_TYPE", "cms"),

  // Email
  emailUser: requireEnv("EMAIL_USER"),
  emailPass: requireEnv("EMAIL_PASS"),

  // Domain
  baseDomain: requireEnv("BASE_DOMAIN", "unitel.com.la"),

  // Other app constants
  maxLoginRecord: parseInt(requireEnv("MAX_LOGIN_RECORD", "10"), 10),
};
