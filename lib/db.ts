// by Stenly
import mysql from 'mysql2/promise';
import dbConfig from '@/db-config.json';

const globalForDb = globalThis as any;

export const pool =
  globalForDb.pool ??
  mysql.createPool({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.pool = pool;
}
