import fs from "fs";
import path from "path";

// Helper to generate a Postman Item ID
const generateId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

// Read package.json for version
const packageJson = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "package.json"), "utf8"));
// Add build timestamp (YYYYMMDDHHmm)
const buildTimestamp = new Date().toISOString().replace(/[-T:]/g, "").slice(0, 12);
const APP_VERSION = `${packageJson.version}-build.${buildTimestamp}`;

// Base structure of a Postman Collection (v2.1)
const postmanCollection = {
  info: {
    _postman_id: generateId(),
    name: `Paisaid Jimoi API v${APP_VERSION}`,
    version: APP_VERSION,
    description: `Auto-generated Postman collection for Paisaid Jimoi API (v${APP_VERSION})`,
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
  },
  item: [] as any[],
  variable: [
    {
      key: "base_url",
      value: "http://localhost:8000/api/v1",
      type: "string",
    },
    {
      access_token: "",
      type: "string",
    },
    {
      refresh_token: "",
      type: "string",
    },
    {
      userId: "",
      type: "string",
    },
  ],
};

// Define route metadata manually or parse via regex/AST for a "practical" approach
// Since AST parsing is complex in a single script, we will define a schema-based generator config.
// This is often more practical than trying to parse arbitrary Express code accurately.

type ApiEndpoint = {
  name: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  path: string;
  description?: string;
  folder: string;
  body?: any;
  auth?: boolean;
};

const apiEndpoints: ApiEndpoint[] = [
  // --- Auth Routes ---
  {
    name: "Register",
    method: "POST",
    path: "/auth/register",
    folder: "Auth",
    description: "Register a new user",
    body: {
      username: "newuser",
      password: "password123",
      fullName: "New User",
    },
  },
  {
    name: "Login (Cookie)",
    method: "POST",
    path: "/auth/login",
    folder: "Auth",
    description: "Login and receive HttpOnly Cookies",
    body: {
      username: "admin",
      password: "password",
    },
  },
  {
    name: "Login (No Cookie / Token)",
    method: "POST",
    path: "/auth/login/token",
    folder: "Auth",
    description: "Login and receive Tokens in body",
    body: {
      username: "admin",
      password: "password",
    },
  },
  {
    name: "Refresh Token",
    method: "POST",
    path: "/auth/refresh-token",
    folder: "Auth",
    auth: true,
    body: {
      refreshToken: "{{refresh_token}}", // Example variable
    },
  },
  {
    name: "Logout",
    method: "POST",
    path: "/auth/logout",
    folder: "Auth",
    auth: true,
  },
  {
    name: "Get Me",
    method: "GET",
    path: "/auth/me",
    folder: "Auth",
    auth: true,
  },

  // --- User Routes ---
  {
    name: "Get Users",
    method: "GET",
    path: "/users",
    folder: "Users",
    auth: true,
  },
  {
    name: "Get One User",
    method: "GET",
    path: "/users/one/:id",
    folder: "Users",
    auth: true,
  },
  {
    name: "Create User",
    method: "POST",
    path: "/users/create",
    folder: "Users",
    auth: true,
    body: {
      username: "user2",
      password: "password123",
      fullName: "User Two",
      roleId: 2,
      districtId: 1,
    },
  },
  {
    name: "Update User",
    method: "PUT",
    path: "/users/:id/edit",
    folder: "Users",
    auth: true,
    body: {
      fullName: "Updated Name",
    },
  },
  {
    name: "Change Password",
    method: "POST",
    path: "/users/change-password",
    folder: "Users",
    auth: true,
    body: {
      currentPassword: "oldpassword",
      newPassword: "newpassword",
    },
  },
  {
    name: "Delete User",
    method: "DELETE",
    path: "/users/:id/delete",
    folder: "Users",
    auth: true,
  },

  // --- Upload Routes ---
  {
    name: "Upload Single",
    method: "POST",
    path: "/upload",
    folder: "Upload",
    auth: true,
    description: "Upload form-data file (requires Postman UI to attach file)",
    body: null, // Postman handles form-data manually usually
  },

  // --- RBAC Routes ---
  // Roles
  {
    name: "Get All Roles",
    method: "GET",
    path: "/rbac/roles",
    folder: "RBAC",
    auth: true,
  },
  {
    name: "Get Role By ID",
    method: "GET",
    path: "/rbac/roles/:id",
    folder: "RBAC",
    auth: true,
  },
  {
    name: "Create Role",
    method: "POST",
    path: "/rbac/roles",
    folder: "RBAC",
    auth: true,
    body: {
      name: "New Role",
      description: "Description of the role",
    },
  },
  {
    name: "Update Role",
    method: "PUT",
    path: "/rbac/roles/:id",
    folder: "RBAC",
    auth: true,
    body: {
      description: "Updated description",
    },
  },
  {
    name: "Delete Role",
    method: "DELETE",
    path: "/rbac/roles/:id",
    folder: "RBAC",
    auth: true,
  },

  // Permissions
  {
    name: "Get All Permissions",
    method: "GET",
    path: "/rbac/permissions",
    folder: "RBAC",
    auth: true,
  },
  {
    name: "Get Permission By ID",
    method: "GET",
    path: "/rbac/permissions/:id",
    folder: "RBAC",
    auth: true,
  },
  {
    name: "Create Permission",
    method: "POST",
    path: "/rbac/permissions",
    folder: "RBAC",
    auth: true,
    body: {
      slug: "resource:action",
      description: "Permission description",
    },
  },
  {
    name: "Update Permission",
    method: "PUT",
    path: "/rbac/permissions/:id",
    folder: "RBAC",
    auth: true,
    body: {
      description: "Updated description",
    },
  },
  {
    name: "Delete Permission",
    method: "DELETE",
    path: "/rbac/permissions/:id",
    folder: "RBAC",
    auth: true,
  },

  // Assignments
  {
    name: "Get Role Permissions",
    method: "GET",
    path: "/rbac/roles/:roleId/permissions",
    folder: "RBAC",
    auth: true,
  },
  {
    name: "Assign Permissions to Role",
    method: "POST",
    path: "/rbac/roles/:roleId/permissions",
    folder: "RBAC",
    auth: true,
    body: {
      permissionIds: [1, 2, 3],
    },
  },
];

// Combine into folders
const foldersMap: Record<string, any[]> = {};

apiEndpoints.forEach((endpoint) => {
  if (!foldersMap[endpoint.folder]) {
    foldersMap[endpoint.folder] = [];
  }

  const item = {
    name: endpoint.name,
    request: {
      method: endpoint.method,
      header: endpoint.auth
        ? [
            {
              key: "Authorization",
              value: "Bearer {{access_token}}",
              type: "text",
            },
          ]
        : [],
      url: {
        raw: "{{base_url}}" + endpoint.path,
        host: ["{{base_url}}"],
        path: endpoint.path
          .split("/")
          .filter((p) => p !== "")
          .map((p) => (p.startsWith(":") ? p : p)),
      },
      body: endpoint.body
        ? {
            mode: "raw",
            raw: JSON.stringify(endpoint.body, null, 2),
            options: {
              raw: {
                language: "json",
              },
            },
          }
        : undefined,
      description: endpoint.description,
    },
  };

  foldersMap[endpoint.folder].push(item);
});

// Construct Collection Items
for (const [folderName, items] of Object.entries(foldersMap)) {
  postmanCollection.item.push({
    name: folderName,
    item: items,
  });
}

// Write to file
const outputPath = path.resolve(process.cwd(), "postman_collection.json");
fs.writeFileSync(outputPath, JSON.stringify(postmanCollection, null, 2));

console.log(`✅ Postman collection generated at: ${outputPath}`);
