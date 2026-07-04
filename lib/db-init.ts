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
    
    isInitialized = true;
  } catch (error) {
    console.error('Failed to initialize additional DB tables/columns:', error);
  }
}
