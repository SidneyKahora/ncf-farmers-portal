import sql from 'mssql';
import 'dotenv/config';

const config = {
  server: process.env.DB_SERVER,
  port: Number(process.env.DB_PORT || 1433),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: process.env.DB_ENCRYPT !== 'false',
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERT === 'true',
  },
  pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
};

let poolPromise;

/** Returns a single shared connection pool (created lazily). */
export function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(config)
      .connect()
      .then((pool) => {
        console.log('✔ Connected to MS SQL Server');
        pool.on('error', (err) => console.error('SQL pool error:', err));
        return pool;
      })
      .catch((err) => {
        poolPromise = undefined; // allow retry on next request
        throw err;
      });
  }
  return poolPromise;
}

export { sql };
