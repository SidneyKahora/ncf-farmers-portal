import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getPool, sql } from '../db.js';

/** Normalises Kenyan numbers: 0712 345 678 / +254712345678 / 712345678 -> 254712345678 */
export function normalisePhone(raw = '') {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.startsWith('254')) return digits;
  if (digits.startsWith('0')) return `254${digits.slice(1)}`;
  if (digits.length === 9) return `254${digits}`;
  return digits;
}

// Pre-computed hash so response time is similar whether or not the phone exists
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

export async function login(req, res, next) {
  try {
    const { phone, password } = req.body || {};
    if (!phone || !password) {
      return res.status(400).json({ message: 'Phone number and password are required.' });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input('phone', sql.VarChar(20), normalisePhone(phone))
      .query('SELECT FarmerID, FullName, Phone, County, PasswordHash FROM dbo.Farmers WHERE Phone = @phone');

    const farmer = result.recordset[0];
    const ok = await bcrypt.compare(password, farmer ? farmer.PasswordHash : DUMMY_HASH);

    if (!farmer || !ok) {
      return res.status(401).json({ message: 'Incorrect phone number or password.' });
    }

    const token = jwt.sign({ sub: farmer.FarmerID }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    });

    res.json({
      token,
      farmer: {
        id: farmer.FarmerID,
        fullName: farmer.FullName,
        phone: farmer.Phone,
        county: farmer.County,
      },
    });
  } catch (err) {
    next(err);
  }
}
