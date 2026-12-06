import { Router } from "express";
import { toggleFavoriteBodySchema, validateBody } from "../validations/schemas.js";
import {
  getFavoriteIdsByUser,
  getFavoritesByUser,
  toggleFavorite,
} from "../controllers/favorite.controller.js";

const router: Router = Router();

router.get("/favorites/ids/:userId", getFavoriteIdsByUser);
router.get("/favorites/:userId", getFavoritesByUser);
router.post("/favorites", validateBody(toggleFavoriteBodySchema), toggleFavorite);

export default router;
