/* by Stenly */
import { pool } from './db';

let isInitialized = false;

export async function initDb() {
  if (isInitialized) return;
  try {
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

    try {
      await pool.query('ALTER TABLE users ADD COLUMN balance INT DEFAULT 0');
    } catch (e: any) {}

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
      await pool.query('ALTER TABLE users ADD COLUMN otp_attempts INT DEFAULT 0');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN otp_lockout_until BIGINT NULL');
    } catch (e: any) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN otp_last_sent_at BIGINT NULL');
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

    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        session_token VARCHAR(255) NOT NULL UNIQUE,
        user_id INT NOT NULL,
        ip_address VARCHAR(100) NOT NULL,
        user_agent TEXT NOT NULL,
        device_name VARCHAR(100) DEFAULT 'Perangkat Tidak Dikenal',
        location VARCHAR(255) DEFAULT 'Lokasi Tidak Diketahui',
        isp VARCHAR(255) DEFAULT 'ISP Tidak Diketahui',
        risk_score INT DEFAULT 0,
        risk_status VARCHAR(50) DEFAULT 'aman',
        ai_criteria TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        is_active INT DEFAULT 1
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS security_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        event_type VARCHAR(100) NOT NULL,
        ip_address VARCHAR(100) NOT NULL,
        user_agent TEXT NOT NULL,
        severity VARCHAR(50) DEFAULT 'info',
        details TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_servers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        server_name VARCHAR(100) NOT NULL,
        pterodactyl_server_id INT NULL,
        pterodactyl_server_uuid VARCHAR(100) NULL,
        package_id VARCHAR(100) NOT NULL,
        package_name VARCHAR(100) NOT NULL,
        price INT NOT NULL,
        ram VARCHAR(50) NOT NULL,
        cpu VARCHAR(50) NOT NULL,
        disk VARCHAR(50) NOT NULL,
        node_version VARCHAR(20) NOT NULL,
        panel_url VARCHAR(255) NOT NULL,
        panel_username VARCHAR(150) NULL,
        panel_password VARCHAR(255) NULL,
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        expires_at TIMESTAMP NULL
      )
    `);
    
    try { await pool.query("ALTER TABLE user_servers ADD COLUMN warranty_claims INT DEFAULT 0"); } catch (e) {} try { await pool.query("ALTER TABLE user_servers ADD COLUMN warranty_active_until TIMESTAMP NULL"); } catch (e) {} 
    
    // Referral & coins system
    try {
      await pool.query('ALTER TABLE users ADD COLUMN coins INT DEFAULT 0');
    } catch (e) {}

    try {
      await pool.query('ALTER TABLE users ADD COLUMN invite_code VARCHAR(50) NULL UNIQUE');
    } catch (e) {}

    // Create invites table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS invites (
        id INT AUTO_INCREMENT PRIMARY KEY,
        referrer_id INT NOT NULL,
        referred_id INT NOT NULL,
        ip_address VARCHAR(100) NOT NULL,
        user_agent TEXT NOT NULL,
        device_fingerprint VARCHAR(255) NOT NULL,
        status VARCHAR(50) DEFAULT 'valid',
        suspicion_reason VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Ensure all users have a unique invite_code if NULL
    try {
      const [usersWithoutCode]: any = await pool.query('SELECT id FROM users WHERE invite_code IS NULL OR invite_code = ""');
      for (const u of usersWithoutCode) {
        const randCode = 'INV' + Math.floor(100000 + Math.random() * 900000);
        await pool.query('UPDATE users SET invite_code = ? WHERE id = ?', [randCode, u.id]);
      }
    } catch (e) {
      console.error('Failed to populate default invite_code:', e);
    }

    isInitialized = true;
  } catch (error) {
    console.error('Failed to initialize additional DB tables/columns:', error);
  }
}
