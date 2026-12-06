import { Router } from "express";
import authRoutes from "./auth.routes.js";
import propertyRoutes from "./property.routes.js";
import bookingRoutes from "./booking.routes.js";
import favoriteRoutes from "./favorite.routes.js";
import reviewRoutes from "./review.routes.js";
import adminRoutes from "./admin.routes.js";
import notificationRoutes from "./notification.routes.js";
import leadRoutes from "./lead.routes.js";

const router: Router = Router();

router.use(authRoutes);
router.use(propertyRoutes);
router.use(bookingRoutes);
router.use(favoriteRoutes);
router.use(reviewRoutes);
router.use(adminRoutes);
router.use(notificationRoutes);
router.use(leadRoutes);

export default router;
