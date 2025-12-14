# Getting Started

To start the backend, follow these steps:

1. **Clone the repository:**

   ```bash
   git clone the project
   cd be
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Set up environment variables:**
   create env files:

   ```
   1. .env
   ```

   ```
   2. .env.development.local
   ```

4. **Run database migrations:**

   ```bash
   npm run db:migrate:dev
   ```

   ```seed initial data
   npm run db:seed:dev
   ```

5. **Start the development server:**

   ```bash
   npm run dev
   ```

6. **localhost**
   `http://localhost:8000/api/v1`.

7. **Run with Docker**

   **Using Docker Compose (Recommended):**

   ```bash
   docker-compose up -d
   ```

   - API: http://localhost:8000
   - Uploads persistence: `./uploads` folder

   **Manual Build:**

   ```bash
   docker build -t be-paisaid-api .
   docker run -p 8000:8000 --env-file .env -v $(pwd)/uploads:/app/uploads be-paisaid-api
   ```

# 1. Rebuild and restart

docker compose up -d --build

# 2. Run migration again properly

docker compose exec api npm run db:deploy:prod
