import { pool } from './db';

let isInitialized = false;

export async function initDb() {
  if (isInitialized) return;
  try {
    // 1. Create topups table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS topups (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        order_id VARCHAR(100) NOT NULL UNIQUE,
        amount INT NOT NULL,
        fee INT DEFAULT 0,
        total_payment INT NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        payment_method VARCHAR(50) DEFAULT 'qris',
        qr_string TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        completed_at TIMESTAMP NULL
      )
    `);

    // 2. Add balance column to users if not exists
    try {
      await pool.query('ALTER TABLE users ADD COLUMN balance INT DEFAULT 0');
    } catch (e: any) {
      // Column might already exist, which is expected on subsequent runs
    }

    try {
      await pool.query('ALTER TABLE users ADD COLUMN verified INT DEFAULT 0');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN city VARCHAR(150) NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN address TEXT NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN phone VARCHAR(50) NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN verification_code VARCHAR(10) NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN verification_code_expires BIGINT NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN reset_token VARCHAR(255) NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN reset_token_expires BIGINT NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN nik VARCHAR(30) NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN occupation VARCHAR(150) NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN purpose TEXT NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN province VARCHAR(150) NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN verification_analysis TEXT NULL');
    } catch (e: any) {}
    
    try {
      await pool.query('ALTER TABLE users ADD COLUMN verification_status VARCHAR(50) DEFAULT \'unverified\'');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN verification_submitted_at BIGINT NULL');
    } catch (e: any) {}

    // Create notifications table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        type VARCHAR(50) DEFAULT 'info',
        is_read INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    isInitialized = true;
  } catch (error) {
    console.error('Failed to initialize additional DB tables/columns:', error);
  }
}
