import fs from "fs";
import path from "path";

// --- Configuration ---
const PRETTY_PRINT = true;
const BASE_URL = "http://localhost:8000/api/v1";
// We scan routes relative to the project root
const ROUTES_DIR = path.join(process.cwd(), "src", "routes");
const INDEX_ROUTE_FILE = path.join(ROUTES_DIR, "index.ts");
const OUTPUT_FILE = path.resolve(process.cwd(), "postman_collection.json");

// --- Helpers ---
const generateId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const getTimestamp = () => {
  return new Date().toISOString().replace(/[-T:]/g, "").slice(0, 12);
};

// --- Types ---
interface RouteInfo {
  method: string;
  path: string;
  fullPath: string;
  name: string;
}

interface Folder {
  name: string;
  routes: RouteInfo[];
}

interface RoutePrefixMap {
  [filename: string]: string; // e.g. "user.route.ts": "/users"
}

// --- Scanners ---

/**
 * 1. Parse index.ts to find the global prefixes
 * Matches: router.use("/users", userRoutes);
 * Matches: import userRoutes from "./user.route";
 */
const scanIndexForPrefixes = (): RoutePrefixMap => {
  if (!fs.existsSync(INDEX_ROUTE_FILE)) {
    console.error(`❌ Index route file not found: ${INDEX_ROUTE_FILE}`);
    return {};
  }

  const content = fs.readFileSync(INDEX_ROUTE_FILE, "utf-8");
  const prefixMap: RoutePrefixMap = {};

  // Step A: Find imports -> "import userRoutes from './user.route';"
  // Regex captures: 1=VariableName, 2=FilePath
  const importRegex = /import\s+(\w+)\s+from\s+["']\.\/(.*?)["']/g;
  const imports: Record<string, string> = {}; // { userRoutes: "user.route" }

  let importMatch;
  while ((importMatch = importRegex.exec(content)) !== null) {
    const varName = importMatch[1];
    let fileName = importMatch[2];

    // Fix: Handle ESM imports with .js extension by replacing with .ts
    if (fileName.endsWith(".js")) {
      fileName = fileName.replace(/\.js$/, ".ts");
    } else if (!fileName.endsWith(".ts")) {
      fileName += ".ts";
    }

    imports[varName] = fileName;
  }

  // Step B: Find usages -> "router.use('/users', userRoutes);"
  // Regex captures: 1=Path, 2=VariableName
  const useRegex = /router\.use\s*\(\s*["']([^"']+)["']\s*,\s*(\w+)\s*\)/g;

  let useMatch;
  while ((useMatch = useRegex.exec(content)) !== null) {
    const routePath = useMatch[1];
    const varName = useMatch[2];

    if (imports[varName]) {
      prefixMap[imports[varName]] = routePath;
    }
  }

  return prefixMap;
};

/**
 * 2. Scan a single route file for endpoints
 * Matches: router.get("/:id", ...
 * Matches: router.post("/", ...
 */
const scanRouteFile = (filename: string, prefix: string): RouteInfo[] => {
  const filePath = path.join(ROUTES_DIR, filename);
  if (!fs.existsSync(filePath)) return [];

  const content = fs.readFileSync(filePath, "utf-8");
  const routes: RouteInfo[] = [];

  // Regex to find methods: router.get(  or  router.post(
  // Captures: 1=Method, 2=Path
  const methodRegex = /router\.(get|post|put|delete|patch)\s*\(\s*["']([^"']*)["']/g;

  let match;
  while ((match = methodRegex.exec(content)) !== null) {
    const method = match[1].toUpperCase();
    const localPath = match[2]; // e.g. "/:id" or "/"

    // Construct full path
    // Remove trailing slash from prefix if needed, ensure generic slash logic
    const cleanPrefix = prefix.replace(/\/$/, "");
    const cleanLocal = localPath.replace(/\/$/, "");

    let fullPath = `${cleanPrefix}${cleanLocal}`;
    if (fullPath === "") fullPath = "/"; // Fallback to root if both are empty? Unlikely.

    // Generate a pretty name
    // e.g. "GET /users/:id" -> "Get User By Id" logic could go here, for now just simplistic
    // "GET users id"
    const nameParts = fullPath
      .split("/")
      .filter(Boolean)
      .map((p) => {
        if (p.startsWith(":")) return `By ${p.substring(1)}`; // :id -> By Id
        return p.charAt(0).toUpperCase() + p.slice(1);
      });
    const name = `${method} ${nameParts.join(" ")}`;

    routes.push({
      method,
      path: localPath,
      fullPath,
      name,
    });
  }

  return routes;
};

// ... imports
const SCHEMAS_DIR = path.join(process.cwd(), "src", "schemas");

// ... (keep scanIndexForPrefixes and scanRouteFile)

/**
 * 3. Scan Schema Directory for defaults
 * Returns a map of "ResourceName" -> { field: "type" }
 */
const scanSchemas = (): Record<string, Record<string, any>> => {
  if (!fs.existsSync(SCHEMAS_DIR)) return {};

  const files = fs.readdirSync(SCHEMAS_DIR).filter((f) => f.endsWith(".schema.ts"));
  const schemaMap: Record<string, Record<string, any>> = {};

  for (const file of files) {
    const content = fs.readFileSync(path.join(SCHEMAS_DIR, file), "utf-8");

    // Naive regex to find "export const [Name]Schema = z.object({"
    const schemaRegex = /export\s+const\s+(\w+)Schema\s*=\s*z\.object\(\s*\{([\s\S]*?)\}\s*\)/g;

    let match;
    while ((match = schemaRegex.exec(content)) !== null) {
      const schemaName = match[1]; // e.g. "Amenity"
      const bodyContent = match[2];

      const fields: Record<string, any> = {};

      // Parse fields: "name: z.string()..."
      // Capture key and naive validation chain
      const fieldRegex = /(\w+):\s*z\.([a-zA-Z0-9_]+)\(/g;
      let fieldMatch;
      while ((fieldMatch = fieldRegex.exec(bodyContent)) !== null) {
        const key = fieldMatch[1];
        const type = fieldMatch[2];

        // Basic defaults
        if (type === "string") fields[key] = "string";
        else if (type === "number" || type === "coerce") fields[key] = 0;
        else if (type === "boolean") fields[key] = true;
        else fields[key] = null;
      }

      schemaMap[schemaName] = fields;
    }
  }
  return schemaMap;
};

// ...

const run = () => {
  console.log("🚀 Starting Postman Collection Generator (Static Analysis)...");

  // 1. Get Prefixes
  const prefixMap = scanIndexForPrefixes();
  console.log("Found Prefixes:", prefixMap);

  // 2. Get Schemas
  const schemas = scanSchemas();
  // console.log("Found Schemas:", Object.keys(schemas));

  const folders: Folder[] = [];

  // 3. Scan Files
  for (const [filename, prefix] of Object.entries(prefixMap)) {
    const endpoints = scanRouteFile(filename, prefix);

    // Create Folder Name from filename (user.route.ts -> User)
    const folderName = filename.replace(".route.ts", "").charAt(0).toUpperCase() + filename.replace(".route.ts", "").slice(1);

    if (endpoints.length > 0) {
      folders.push({
        name: folderName,
        routes: endpoints,
      });
    }
  }

  // 4. Build JSON
  const packageJson = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "package.json"), "utf8"));
  const version = `${packageJson.version}-build.${getTimestamp()}`;

  const postmanCollection = {
    info: {
      _postman_id: generateId(),
      name: `Paisaid Jimoi API v${version}`,
      schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
    },
    item: folders.map((folder) => {
      // Find matching schema for this folder
      // e.g. folder="User" -> schemas["User"]
      // e.g. folder="Amenity" -> schemas["Amenity"]
      const defaultBody = schemas[folder.name] || {};

      return {
        name: folder.name,
        item: folder.routes.map((route) => {
          // Basic Body for POST/PUT
          const hasBody = ["POST", "PUT", "PATCH"].includes(route.method);

          let rawBody = "{\n  \n}";
          if (hasBody && Object.keys(defaultBody).length > 0) {
            rawBody = JSON.stringify(defaultBody, null, 2);
          }

          const requestBody = hasBody
            ? {
                mode: "raw",
                raw: rawBody,
                options: { raw: { language: "json" } },
              }
            : undefined;

          // ... (rest of route building)
          const headers = [
            {
              key: "Authorization",
              value: "Bearer {{access_token}}",
              type: "text",
            },
          ];

          return {
            name: route.name,
            request: {
              method: route.method,
              header: headers,
              body: requestBody,
              url: {
                raw: `{{base_url}}${route.fullPath}`,
                host: ["{{base_url}}"],
                path: route.fullPath.split("/").filter(Boolean),
              },
            },
          };
        }),
      };
    }),
    variable: [
      { key: "base_url", value: BASE_URL, type: "string" },
      { key: "access_token", value: "", type: "string" },
    ],
  };

  // 5. Write
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(postmanCollection, null, 2));
  console.log(`✅ Collection generated at: ${OUTPUT_FILE}`);
};

run();
