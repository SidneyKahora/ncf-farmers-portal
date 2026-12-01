import { getPool, sql } from '../db.js';
import { normalisePhone } from './authController.js';

const MAX_QTY_KG = 1_000_000;
const MAX_PITCHES_PER_PHONE_PER_DAY = 5;

/** Trim, collapse whitespace and cap length. */
const clean = (value, max) =>
  String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, max);

/** GET /api/public/tenders - open tenders, no login, no farmer-specific data. */
export async function getPublicTenders(_req, res, next) {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT PostID, CropName, PricePerKg, ExpectedDurationDays, ImageURL
      FROM dbo.PostedContracts
      WHERE Status = 'Open'
      ORDER BY CreatedAt DESC
    `);

    res.set('Cache-Control', 'public, max-age=60');
    res.json(result.recordset);
  } catch (err) {
    next(err);
  }
}

/** POST /api/public/pitch  { crop, quantityKg, location, phone, fullName? } */
export async function submitPitch(req, res, next) {
  try {
    const body = req.body || {};

    // Honeypot: real users never see or fill this field. Pretend success so bots learn nothing.
    if (body.website) {
      return res.status(201).json({ message: 'Thank you! Our team will review your produce.' });
    }

    const crop = clean(body.crop, 100);
    const location = clean(body.location, 150);
    const fullName = clean(body.fullName, 150) || null;
    const quantityKg = Number(body.quantityKg);
    const phone = normalisePhone(body.phone);

    if (crop.length < 2) {
      return res.status(400).json({ message: 'Tell us which crop you grow.' });
    }
    if (!Number.isFinite(quantityKg) || quantityKg <= 0 || quantityKg > MAX_QTY_KG) {
      return res.status(400).json({ message: 'Enter a realistic quantity in kilograms.' });
    }
    if (location.length < 2) {
      return res.status(400).json({ message: 'Tell us where your farm is located.' });
    }
    if (!/^254[71]\d{8}$/.test(phone)) {
      return res.status(400).json({ message: 'Enter a valid Kenyan phone number, e.g. 0712 345 678.' });
    }

    const pool = await getPool();

    // Per-phone daily cap, on top of the per-IP rate limit
    const recent = await pool
      .request()
      .input('phone', sql.VarChar(20), phone)
      .query(`
        SELECT COUNT(*) AS n
        FROM dbo.ProducePitches
        WHERE Phone = @phone AND SubmittedAt > DATEADD(HOUR, -24, SYSUTCDATETIME())
      `);

    if (recent.recordset[0].n >= MAX_PITCHES_PER_PHONE_PER_DAY) {
      return res.status(429).json({ message: 'You have submitted several pitches today. Please try again tomorrow.' });
    }

    const inserted = await pool
      .request()
      .input('fullName', sql.NVarChar(150), fullName)
      .input('crop', sql.NVarChar(100), crop)
      .input('qty', sql.Decimal(12, 2), quantityKg)
      .input('location', sql.NVarChar(150), location)
      .input('phone', sql.VarChar(20), phone)
      .query(`
        INSERT INTO dbo.ProducePitches (FullName, CropName, QuantityKg, Location, Phone)
        OUTPUT INSERTED.PitchID
        VALUES (@fullName, @crop, @qty, @location, @phone)
      `);

    res.status(201).json({
      message: 'Thank you! Our team will review your produce and contact you.',
      pitchId: inserted.recordset[0].PitchID,
    });
  } catch (err) {
    next(err);
  }
}
