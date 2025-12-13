import { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { Permission, SUPER_ADMIN_ROLE } from "../config/permissions.js";

export const authorizePermissions = (...requiredPermissions: Permission[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
      const { userId, roleId } = req.user || {}; // From requireAuth or requireRefreshToken
      if (!roleId || !userId) {
        return res.status(403).json({
          message: "Forbidden: No role assigned",
          errorCode: "FORBIDDEN_NO_ROLE_ASSIGNED",
        });
      }

      // Fetch user's role and its permissions
      const role = await prisma.role.findFirst({
        where: {
          users: {
            some: {
              id: userId,
            },
          },
        },
        include: {
          permissions: {
            include: { permission: true },
          },
        },
      });
      if (!role) {
        return res.status(403).json({
          message: "Forbidden: Role not found",
          errorCode: "FORBIDDEN_ROLE_NOT_FOUND",
        });
      }

      // Admin bypass (optional)
      const roleName = role.name.toLowerCase().trim().replace(" ", "_");
      if (roleName === SUPER_ADMIN_ROLE) {
        return next();
      }

      // Extract user's permissions
      const userPermissions = role.permissions.map((rp: any) => rp.permission.slug);
      // Check if all required permissions are present
      const hasAccess = requiredPermissions.length > 0 ? requiredPermissions.every((perm) => userPermissions.includes(perm)) : true;
      if (!hasAccess) {
        return res.status(403).json({
          message: "Forbidden: Insufficient permissions",
          errorCode: "FORBIDDEN_INSUFFICIENT_PERMISSION",
        });
      }

      next();
    } catch (error) {
      console.error("Authorization error:", error);
      res.status(500).json({ message: "Server error" });
    }
  };
};

/**
 * Middleware to authorize access based on user roles.
 *
 * @param allowedRoles An array of role names (e.g., ['admin', 'recruiter', 'viewer']) that are allowed to access the route.
 */
export const authorizeRoles = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
      const { userId, roleId } = req.user || {}; // Destructure with default empty object for safety
      if (!userId || !roleId) {
        return res.status(401).json({
          message: "Unauthorized: Authentication required",
          errorCode: "AUTH_REQUIRED",
        });
      }

      // If roleName is already available on req.user (e.g., from JWT payload)
      // This is the most efficient method if your JWT includes the roleName.
      if (req.user.role && allowedRoles.includes(req.user.role.toLowerCase())) {
        return next();
      }

      // Fetch role from the database if roleName is not on req.user
      // This is necessary if only roleId is available and you need the name.
      const userRole = await prisma.role.findUnique({
        where: { id: roleId },
        select: { name: true }, // Only fetch the name
      });

      if (!userRole) {
        return res.status(403).json({
          message: "Forbidden: User role not found",
          errorCode: "FORBIDDEN_USER_ROLE_NOT_FOUND",
        });
      }

      // Convert to lowercase for case-insensitive comparison
      const currentUserRoleName = userRole.name.toLowerCase();

      if (!allowedRoles.includes(currentUserRoleName)) {
        return res.status(403).json({
          message: `Forbidden: Only users with roles [${allowedRoles.join(", ")}] can access this resource.`,
          errorCode: "FORBIDDEN_UNAUTHORIZED_ROLE",
        });
      }

      // If the role is allowed, proceed to the next middleware/route handler
      next();
    } catch (error) {
      console.error("Role authorization error:", error);
      res.status(500).json({ message: "Server error during role authorization" });
    }
  };
};
