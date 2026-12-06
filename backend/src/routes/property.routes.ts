import { Router } from "express";
import { verifyToken } from "../middleware/auth.js";
import { createPropertyBodySchema, validateBody } from "../validations/schemas.js";
import {
  getPublicProperties,
  getAllProperties,
  getPropertiesByOwner,
  getPropertyById,
  createProperty,
  handleLegacyPropertiesEndpoint,
  updateProperty,
  approveProperty,
  rejectProperty,
  deleteProperty,
} from "../controllers/property.controller.js";

const router: Router = Router();

router.get("/properties/public", getPublicProperties);
router.get("/properties/owner/:email", getPropertiesByOwner);
router.get("/properties/:id", getPropertyById);
router.get("/properties", getAllProperties);
router.get("/property/:id", getPropertyById);

router.post("/property", verifyToken, validateBody(createPropertyBodySchema), createProperty);
router.post("/api/properties", handleLegacyPropertiesEndpoint);

router.put("/properties/:id", updateProperty);
router.patch("/properties/approve/:id", approveProperty);
router.patch("/properties/reject/:id", rejectProperty);
router.delete("/properties/:id", deleteProperty);

export default router;
