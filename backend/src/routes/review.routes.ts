import { Router } from "express";
import { createReviewBodySchema, validateBody } from "../validations/schemas.js";
import {
  getAllReviews,
  getReviewsByTenantEmail,
  getReviewsByProperty,
  createReview,
} from "../controllers/review.controller.js";

const router: Router = Router();

router.get("/reviews", getAllReviews);
router.get("/reviews/tenant/:email", getReviewsByTenantEmail);
router.get("/reviews/property/:propertyId", getReviewsByProperty);
router.post("/reviews", validateBody(createReviewBodySchema), createReview);

export default router;
