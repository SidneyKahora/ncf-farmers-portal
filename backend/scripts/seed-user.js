/**
 * Creates (or resets) a portal login.
 *   npm run seed:user -- <phone> <password> [Farmer|Admin] ["Full Name"]
 * e.g. npm run seed:user -- 0700000001 "Farmer@123" Farmer "Grace Wanjiru"
 *      npm run seed:user -- 0000000000 "a-strong-password" Admin "Marketing Admin"
 */
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { normalisePhone } from '../controllers/authController.js';

const [phoneArg, password, roleArg = 'Admin', nameArg] = process.argv.slice(2);

if (!phoneArg || !password || !['Farmer', 'Admin'].includes(roleArg)) {
  console.error('Usage: npm run seed:user -- <phone> <password> [Farmer|Admin] ["Full Name"]');
  process.exit(1);
}

const phone = normalisePhone(phoneArg);
const fullName = nameArg || (roleArg === 'Admin' ? 'Marketing Admin' : 'Farmer');

try {
  await db.execute(
    `INSERT INTO Farmers (FullName, Phone, PasswordHash, Role)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE PasswordHash = VALUES(PasswordHash), Role = VALUES(Role)`,
    [fullName, phone, bcrypt.hashSync(password, 12), roleArg]
  );
  console.log(`✔ ${roleArg} login ready. Phone ${phone} (sign in as ${phoneArg}).`);
} catch (err) {
  console.error(`✖ ${err.message}`);
  process.exitCode = 1;
} finally {
  await db.end();
}
