import { NextFunction, Request, Response } from "express";
import { ChangePasswordSchema, ResetPasswordSchema } from "../schemas/user.schema.js";
import { changePasswordService, createNewUser, fetchAllUsers, fetchUserById, resetPasswordService, softRemoveUser, updateAvatarService, updateExistingUser } from "../services/user.service.js";
import { UserQuery } from "../types/user.type.js";

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query: UserQuery = req.query;
    const result = await fetchAllUsers(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = await fetchUserById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await createNewUser(req.body);
    const { passwordHash, ...safeUser } = result;
    res.status(201).json(safeUser);
  } catch (error) {
    next(error);
  }
};

export const editUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = await updateExistingUser(id, req.body);
    const { passwordHash, ...safeUser } = result;
    res.json(safeUser);
  } catch (error) {
    next(error);
  }
};

export const softDeleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await softRemoveUser(id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const changeUserPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { oldPassword, newPassword } = ChangePasswordSchema.parse(req.body);
    // Assuming user ID is attached to req.user by auth middleware
    const userId = (req as any).user?.userId || (req as any).user?.id; // Handle possible interface variations

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    await changePasswordService(userId, oldPassword, newPassword);
    res.json({ message: "Password changes successfully" });
  } catch (error) {
    next(error);
  }
};

export const resetUserPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { newPassword } = ResetPasswordSchema.parse(req.body);
    await resetPasswordService(id, newPassword);
    res.json({ message: "Password reset successfully" });
  } catch (error) {
    next(error);
  }
};

export const updateUserProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId || (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Security: Whitelist allowed fields. Prevent roleId/isActive escalation.
    const { fullName, avatar, bio, districtId } = req.body;
    const safeUpdateData = { fullName, avatar, bio, districtId };

    const result = await updateExistingUser(userId, safeUpdateData);
    const { passwordHash, ...safeUser } = result;
    res.json(safeUser);
  } catch (error) {
    next(error);
  }
};

export const uploadUserAvatar = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { avatar } = req.body;

    if (!avatar) {
      return res.status(400).json({ message: "Avatar URL is required" });
    }

    const userId = (req as any).user?.userId || (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const result = await updateAvatarService(userId, avatar);
    const { passwordHash, ...safeUser } = result;
    res.json(safeUser);
  } catch (error) {
    next(error);
  }
};
