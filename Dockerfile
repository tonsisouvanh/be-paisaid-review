# Stage 1: Builder
FROM node:22-bookworm-slim AS builder

WORKDIR /app

# Install dependencies needed for build (including devDependencies)
COPY package.json package-lock.json ./
RUN npm ci

# Copy source code and prisma schema
COPY prisma ./prisma
COPY src ./src
COPY tsconfig.json ./
COPY prisma.config.ts ./

# Generate Prisma Client
# We ensure the generated files are placed in src/generated/client as per schema
# We provide a dummy DATABASE_URL because prisma.config.ts requires it to be present during load
RUN DATABASE_URL="mysql://dummy:dummy@localhost:3306/dummy" npx prisma generate

# Compile TypeScript
RUN npx tsc

# Replicate the build script's copy step for the generated client
# mkdir -p dist/generated && cp -r src/generated/client dist/generated/client
# Replicate the build script's copy step for the generated client
# We need to match the 'dist/src' structure because of rootDir="."
RUN mkdir -p dist/src/generated && cp -r src/generated/client dist/src/generated/client

# Stage 2: Runner
FROM node:22-bookworm-slim AS runner

WORKDIR /app

# Install production dependencies only
COPY package.json package-lock.json ./
RUN npm ci --only=production

# Install OpenSSL for Prisma
RUN apt-get update -y && apt-get install -y openssl ca-certificates

# Copy compiled code from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/src ./src
COPY --from=builder /app/prisma.config.ts ./

# Set permissions for the entire app directory so 'node' user can write (logs, node_modules, etc.)
RUN chown -R node:node /app

# Set user to non-root for security
USER node

# Expose the port
EXPOSE 8000

# Start the application
CMD ["npm", "start"]
