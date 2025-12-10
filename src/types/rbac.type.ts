export interface RoleQuery {
  page?: string;
  limit?: string;
  q?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

export interface PermissionQuery {
  page?: string;
  limit?: string;
  q?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

export interface CreateRolePayload {
  name: string;
  description?: string;
}

export interface UpdateRolePayload {
  name?: string;
  description?: string;
}

export interface CreatePermissionPayload {
  slug: string;
  description?: string;
}

export interface UpdatePermissionPayload {
  slug?: string;
  description?: string;
}

export interface AssignPermissionsPayload {
  permissionIds: number[];
}
