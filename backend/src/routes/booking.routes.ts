import { Router } from "express";
import { createBookingBodySchema, validateBody } from "../validations/schemas.js";
import {
  getAllBookings,
  getBookingsByOwnerEmail,
  getBookingById,
  getBookingsByTenantEmail,
  createBooking,
  markBookingPaid,
  updateBookingStatus,
  getPaymentHistoryByEmail,
} from "../controllers/booking.controller.js";

const router: Router = Router();

router.get("/bookings", getAllBookings);
router.get("/bookings/owner/:email", getBookingsByOwnerEmail);
router.get("/bookings/single/:id", getBookingById);
router.get("/bookings/:email", getBookingsByTenantEmail);

router.post("/bookings", validateBody(createBookingBodySchema), createBooking);
router.patch("/bookings/:id/pay", markBookingPaid);
router.patch("/bookings/:id/status", updateBookingStatus);

router.get("/payment-history/:email", getPaymentHistoryByEmail);

export default router;
