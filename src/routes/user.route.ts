import express, { Router } from "express";
import { changeUserPassword, createUser, softDeleteUser, editUser, getUser, getUsers, resetUserPassword, updateUserProfile } from "../controllers/user.controller";
import { verifyJWT } from "../middleware/authMiddleware";
import { authorizePermissions } from "../middleware/authorizeMiddleware";
import { validateData } from "../middleware/validationMiddleware";
import { UserSchema } from "../schemas/user.schema";

const router: Router = express.Router();

router.post("/change-password", verifyJWT, changeUserPassword);
router.post("/update-user-profile", verifyJWT, updateUserProfile);

router.use(verifyJWT, authorizePermissions());
router.get("/", getUsers);
router.post("/create", validateData(UserSchema), createUser);
router.get("/one/:id", getUser);
router.put("/:id/edit", validateData(UserSchema), editUser);
router.delete("/:id/delete", softDeleteUser);
router.post("/:id/reset-password", resetUserPassword);

export default router;
