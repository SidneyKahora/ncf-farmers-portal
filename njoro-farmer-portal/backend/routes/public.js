import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getPublicTenders, submitPitch } from '../controllers/publicController.js';

const router = Router();

const limiter = (windowMs, max, message) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { message } });

// Reads are cheap, but still capped so the endpoint can't be hammered
router.get(
  '/tenders',
  limiter(60 * 1000, 60, 'Too many requests. Please slow down.'),
  getPublicTenders
);

// Writes are strict: 5 pitches per IP per hour
router.post(
  '/pitch',
  limiter(60 * 60 * 1000, 5, 'You have sent several pitches in a short time. Please try again later.'),
  submitPitch
);

export default router;
