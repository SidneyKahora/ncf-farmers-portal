import 'dotenv/config';
import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import routes from './routes/index.js';
import { checkConnection } from './db.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || 'http://localhost:5173' }));
app.use(express.json({ limit: '50kb' }));
app.use('/uploads', express.static(path.resolve('uploads')));

// Brute-force protection on login
app.use(
  '/api/auth/login',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many login attempts. Please try again in a few minutes.' },
  })
);

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', routes);

app.use((_req, res) => res.status(404).json({ message: 'Not found.' }));

// Central error handler: never leak SQL details to the client
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on our side. Please try again.' });
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Farmer Portal API listening on :${port}`);
  checkConnection();
});