export const DEFAULT_PASSWORD = "unitel@2025";
export const OTP_EXPIRED = 1 * 60 * 1000;

/**
 * Defines the possible system actions, derived from your SYSTEM_ACTION object.
 * Example: "view" | "create" | "update" | ...
 */
export type PermissionAction = (typeof SYSTEM_ACTION)[keyof typeof SYSTEM_ACTION];

/**
 * Defines the possible resource names, derived from your AVAILABLE_RESOURCES array.
 * Example: "accounts" | "applications" | "attachments" | ...
 */
export type ResourceType = (typeof AVAILABLE_RESOURCES)[number];

/**
 * Represents a single permission string, combining a PermissionAction and a ResourceType.
 * Examples: "view:candidate_profiles" | "create:users" | "unpublish:posts"
 */
export type Permission = `${PermissionAction}:${ResourceType}`;

/**
 * SYSTEM_ACTION defines the various actions that can be performed in the system.
 * Using 'as const' ensures that these are treated as literal types.
 */
export const SYSTEM_ACTION = {
  VIEW: "view",
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  CLOSE: "close",
  PUBLISH: "publish",
  UNPUBLISH: "unpublish",
  EXPORT: "export",
  BLOCK: "block",
  ADVANCE: "advance",
  REJECT: "reject",
  SUBMIT: "submit",
  ASSIGN: "assign",
  MANAGE: "manage",
  REORDER: "reorder",
  APPROVE: "approve",
  ARCHIVE: "archive",
  RESTORE: "restore",
  INVITE: "invite",
} as const;

/**
 * AVAILABLE_RESOURCES defines all the resources (tables/entities) in your system
 * that can have permissions applied to them.
 * Using 'as const' ensures that these are treated as literal types.
 */
export const AVAILABLE_RESOURCES = [
  "accounts",
  "applications",
  "attachments",
  "audit_logs",
  "branches",
  "branch_departments",
  "candidate_profiles",
  "categories",
  "departments",
  "department_positions",
  "districts",
  "error_logs",
  "interviews",
  "menus",
  "notification",
  "permissions",
  "phone_verifications",
  "positions",
  "position_categories",
  "posts",
  "provinces",
  "report",
  "resources",
  "roles",
  "role_menus",
  "role_permissions",
  "tokens",
  "translation",
  "users",
  "files", // custom
  "candidates", // custom
] as const;

export const ROOT_PATH = {
  ROOT: "/unitel-cms",
};

export const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".JPG", ".JPEG", ".PNG"];
