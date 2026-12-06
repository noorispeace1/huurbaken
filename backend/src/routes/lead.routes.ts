import { Router } from "express";
import { createLead, getAllLeads, updateLeadStatus } from "../controllers/lead.controller.js";
import {
  createLeadBodySchema,
  updateLeadStatusBodySchema,
  validateBody,
} from "../validations/schemas.js";

const router: Router = Router();

router.get("/leads", getAllLeads);
router.post("/leads", validateBody(createLeadBodySchema), createLead);
router.patch("/leads/:id/status", validateBody(updateLeadStatusBodySchema), updateLeadStatus);

export default router;
