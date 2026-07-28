// by Stenly
import mysql from 'mysql2/promise';
import dbConfig from '@/db-config.json';

const globalForDb = globalThis as any;

export const pool =
  globalForDb.pool ??
  mysql.createPool({
    host: process.env.DB_HOST || dbConfig.host,
    port: Number(process.env.DB_PORT) || dbConfig.port || 3306,
    user: process.env.DB_USER || dbConfig.user,
    password: process.env.DB_PASSWORD || dbConfig.password,
    database: process.env.DB_NAME || dbConfig.database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.pool = pool;
}

