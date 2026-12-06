import { Router } from "express";
import { issueJwtToken } from "../controllers/auth.controller.js";
import { jwtBodySchema, validateBody } from "../validations/schemas.js";

const router: Router = Router();

router.post("/jwt", validateBody(jwtBodySchema), issueJwtToken);

export default router;
