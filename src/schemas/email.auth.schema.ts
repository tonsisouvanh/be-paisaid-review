import { z } from "zod";

export const signupSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const verifySchema = z.object({
  email: z.string().min(1, "Email or username is required"),
  code: z.string().length(6, "Verification code must be 6 digits"),
});

export const loginSchema = z.object({
  email: z.string().min(1, "Email or username is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const resendCodeSchema = z.object({
  email: z.string().min(1, "Email or username is required"),
});
