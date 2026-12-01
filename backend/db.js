import mysql from 'mysql2/promise';
import 'dotenv/config';

const host = process.env.DB_HOST || '127.0.0.1';
const isLocal = host === '127.0.0.1' || host === 'localhost';

/**
 * One shared connection pool for local XAMPP MySQL/MariaDB or TiDB Cloud.
 * Usage: const [rows] = await db.execute('SELECT ... WHERE Phone = ?', [phone]);
 */
export const db = mysql.createPool({
  host,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'NCF_FarmerNetwork',
  ssl: isLocal ? undefined : { minVersion: 'TLSv1.2', rejectUnauthorized: true },
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  timezone: 'Z', // JS Dates are read/written as UTC...
});

// ...so make every pooled connection use UTC too. TIMESTAMP columns are stored in UTC internally,
// so the PHP CRM still sees them in its own time zone.
db.pool.on('connection', (connection) => {
  connection.query("SET time_zone = '+00:00'");
});

/** Logs once at start-up so a wrong password/port is obvious. */
export async function checkConnection() {
  try {
    await db.query('SELECT 1');
    console.log(`✔ Connected to MySQL (${process.env.DB_NAME || 'NCF_FarmerNetwork'})`);
  } catch (err) {
    console.error(`✖ Cannot connect to MySQL: ${err.message}`);
  }
}