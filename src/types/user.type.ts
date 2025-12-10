export interface UserQuery {
  page?: string;
  limit?: string;
  q?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
  isActive?: string; // "true" | "false"
  roleId?: string;
}
