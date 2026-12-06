import { Router } from "express";
import { updateUserRoleBodySchema, validateBody } from "../validations/schemas.js";
import {
  getAdminStats,
  getAdminUsers,
  updateUserRole,
} from "../controllers/admin.controller.js";

const router: Router = Router();

router.get("/admin/stats", getAdminStats);
router.get("/admin/users", getAdminUsers);
router.patch("/admin/users/:id/role", validateBody(updateUserRoleBodySchema), updateUserRole);

export default router;
