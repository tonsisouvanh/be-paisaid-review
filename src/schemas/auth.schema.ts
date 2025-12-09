import { z } from "zod";

export const userRegistrationSchema = z.object({
  username: z.string(),
  email: z.string().email(),
  password: z.string().min(8),
});

export const userSigninSchema = z.object({
  username: z.string(),
  password: z.string().min(8),
});

export const providerLoginSchema = z.object({
  provider: z.enum(["google", "facebook"], { message: "Provider is required" }),
  providerId: z.string().nonempty("Provider ID is required"),
  email: z.string().email("Invalid email format"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  avatar: z.string().url("Invalid avatar URL").optional(),
});
