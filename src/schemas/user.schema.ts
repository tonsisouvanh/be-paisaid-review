import { z } from "zod";

export const UserSchema = z.object({
  fullName: z.string().min(1, { message: "Full name is required" }).max(100, { message: "Full name must be 100 characters or less" }),
  username: z.string().min(1, { message: "Username is required" }).max(50, { message: "Username must be 50 characters or less" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }).optional(),
  rank: z.string().max(50).optional().nullable(),
  roleId: z.number().int({ message: "Role ID must be an integer" }).optional().nullable(),
  districtId: z.number().int({ message: "District ID must be an integer" }).optional().nullable(),
  isActive: z.boolean().optional(),
  avatar: z.string().optional().nullable(),
});

export const ChangePasswordSchema = z.object({
  oldPassword: z.string().min(1, "Old password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

export const ResetPasswordSchema = z.object({
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});
