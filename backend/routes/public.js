import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getPublicTenders, registerFarmer } from '../controllers/publicController.js';

const router = Router();

const limiter = (windowMs, max, message) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { message } });

// Reads are cheap, but still capped so the endpoint can't be hammered
router.get(
  '/tenders',
  limiter(60 * 1000, 60, 'Too many requests. Please slow down.'),
  getPublicTenders
);

// Writes are strict: 5 registrations per IP per hour
router.post(
  '/register',
  limiter(60 * 60 * 1000, 5, 'You have sent several registrations in a short time. Please try again later.'),
  registerFarmer
);

export default router;
