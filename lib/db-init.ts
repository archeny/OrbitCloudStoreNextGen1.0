/* by Stenly */
import { pool } from './db';

let isInitialized = false;

export async function initDb() {
  if (isInitialized) return;
  try {
    // 1. Get existing tables in the database to avoid redundant queries
    const [tableRows]: any = await pool.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = DATABASE()
    `);
    const existingTables = new Set<string>(
      tableRows.map((r: any) => r.TABLE_NAME.toLowerCase())
    );

    // 2. Create 'users' table if not exists
    if (!existingTables.has('users')) {
      await pool.query(`
        CREATE TABLE users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(100) NOT NULL UNIQUE,
          email VARCHAR(255) NOT NULL UNIQUE,
          password_hash VARCHAR(255) NULL,
          fullname VARCHAR(255) NOT NULL,
          role VARCHAR(50) DEFAULT 'user',
          balance INT DEFAULT 0,
          verified INT DEFAULT 0,
          city VARCHAR(150) NULL,
          address TEXT NULL,
          phone VARCHAR(50) NULL,
          verification_code VARCHAR(10) NULL,
          verification_code_expires BIGINT NULL,
          otp_attempts INT DEFAULT 0,
          otp_lockout_until BIGINT NULL,
          otp_last_sent_at BIGINT NULL,
          reset_token VARCHAR(255) NULL,
          reset_token_expires BIGINT NULL,
          nik VARCHAR(30) NULL,
          occupation VARCHAR(150) NULL,
          purpose TEXT NULL,
          province VARCHAR(150) NULL,
          verification_analysis TEXT NULL,
          verification_status VARCHAR(50) DEFAULT 'unverified',
          verification_submitted_at BIGINT NULL,
          coins INT DEFAULT 0,
          invite_code VARCHAR(50) NULL UNIQUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      existingTables.add('users');
    }

    // 3. Get existing columns for the 'users' table
    let existingUserColumns = new Set<string>();
    if (existingTables.has('users')) {
      const [columnRows]: any = await pool.query(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'users' AND TABLE_SCHEMA = DATABASE()
      `);
      existingUserColumns = new Set<string>(
        columnRows.map((r: any) => r.COLUMN_NAME.toLowerCase())
      );
    }

    // 3. Get existing columns for 'user_servers'
    let existingServerColumns = new Set<string>();
    if (existingTables.has('user_servers')) {
      const [colServerRows]: any = await pool.query(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'user_servers' AND TABLE_SCHEMA = DATABASE()
      `);
      existingServerColumns = new Set<string>(
        colServerRows.map((r: any) => r.COLUMN_NAME.toLowerCase())
      );
    }

    // 4. Create 'topups' table if not exists
    if (!existingTables.has('topups')) {
      await pool.query(`
        CREATE TABLE topups (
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
    }

    // 5. Add columns to 'users' table if they do not exist
    if (existingTables.has('users')) {
      const columnsToAdd = [
        { name: 'balance', def: 'INT DEFAULT 0' },
        { name: 'verified', def: 'INT DEFAULT 0' },
        { name: 'city', def: 'VARCHAR(150) NULL' },
        { name: 'address', def: 'TEXT NULL' },
        { name: 'phone', def: 'VARCHAR(50) NULL' },
        { name: 'verification_code', def: 'VARCHAR(10) NULL' },
        { name: 'verification_code_expires', def: 'BIGINT NULL' },
        { name: 'otp_attempts', def: 'INT DEFAULT 0' },
        { name: 'otp_lockout_until', def: 'BIGINT NULL' },
        { name: 'otp_last_sent_at', def: 'BIGINT NULL' },
        { name: 'reset_token', def: 'VARCHAR(255) NULL' },
        { name: 'reset_token_expires', def: 'BIGINT NULL' },
        { name: 'nik', def: 'VARCHAR(30) NULL' },
        { name: 'occupation', def: 'VARCHAR(150) NULL' },
        { name: 'purpose', def: 'TEXT NULL' },
        { name: 'province', def: 'VARCHAR(150) NULL' },
        { name: 'verification_analysis', def: 'TEXT NULL' },
        { name: 'verification_status', def: "VARCHAR(50) DEFAULT 'unverified'" },
        { name: 'verification_submitted_at', def: 'BIGINT NULL' },
        { name: 'coins', def: 'INT DEFAULT 0' },
        { name: 'invite_code', def: 'VARCHAR(50) NULL UNIQUE' }
      ];

      for (const col of columnsToAdd) {
        if (!existingUserColumns.has(col.name.toLowerCase())) {
          try {
            await pool.query(`ALTER TABLE users ADD COLUMN ${col.name} ${col.def}`);
          } catch (e) {}
        }
      }
    }

    // 6. Create 'notifications' table if not exists
    if (!existingTables.has('notifications')) {
      await pool.query(`
        CREATE TABLE notifications (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          title VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          type VARCHAR(50) DEFAULT 'info',
          is_read INT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
    }

    // 7. Create 'user_sessions' table if not exists
    if (!existingTables.has('user_sessions')) {
      await pool.query(`
        CREATE TABLE user_sessions (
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
    }

    // 8. Create 'security_logs' table if not exists
    if (!existingTables.has('security_logs')) {
      await pool.query(`
        CREATE TABLE security_logs (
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
    }

    // 9. Create 'user_servers' table if not exists
    if (!existingTables.has('user_servers')) {
      await pool.query(`
        CREATE TABLE user_servers (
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
    }

    // 10. Add columns to 'user_servers' table if they do not exist
    if (existingTables.has('user_servers')) {
      const serverCols = [
        { name: 'warranty_claims', def: 'INT DEFAULT 0' },
        { name: 'warranty_active_until', def: 'TIMESTAMP NULL' },
        { name: 'is_free_tier', def: 'INT DEFAULT 0' }
      ];
      for (const col of serverCols) {
        if (!existingServerColumns.has(col.name.toLowerCase())) {
          try {
            await pool.query(`ALTER TABLE user_servers ADD COLUMN ${col.name} ${col.def}`);
          } catch (e) {}
        }
      }
    }

    // 11. Create 'invites' table if not exists
    if (!existingTables.has('invites')) {
      await pool.query(`
        CREATE TABLE invites (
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
    }

    // 12. Ensure all users have a unique invite_code if NULL
    try {
      const [usersWithoutCode]: any = await pool.query('SELECT id FROM users WHERE invite_code IS NULL OR invite_code = ""');
      for (const u of usersWithoutCode) {
        const randCode = 'INV' + Math.floor(100000 + Math.random() * 900000);
        await pool.query('UPDATE users SET invite_code = ? WHERE id = ?', [randCode, u.id]);
      }
    } catch (e) {
      console.error('Failed to populate default invite_code:', e);
    }

    // 13. Create 'github_accounts' table if not exists
    if (!existingTables.has('github_accounts')) {
      await pool.query(`
        CREATE TABLE github_accounts (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL UNIQUE,
          github_id VARCHAR(100) NOT NULL,
          github_username VARCHAR(100) NOT NULL,
          github_email VARCHAR(255) NULL,
          avatar_url VARCHAR(500) NULL,
          access_token TEXT NULL,
          refresh_token TEXT NULL,
          scope VARCHAR(255) NULL,
          status VARCHAR(50) DEFAULT 'connected',
          connected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
    }

    // 14. Create 'github_repos' table if not exists
    if (!existingTables.has('github_repos')) {
      await pool.query(`
        CREATE TABLE github_repos (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          repo_name VARCHAR(255) NOT NULL,
          repo_url VARCHAR(500) NOT NULL,
          branch VARCHAR(100) DEFAULT 'main',
          framework VARCHAR(100) DEFAULT 'Next.js',
          status VARCHAR(50) DEFAULT 'running',
          auto_deploy INT DEFAULT 1,
          environment VARCHAR(50) DEFAULT 'production',
          last_commit_hash VARCHAR(100) NULL,
          last_commit_msg TEXT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
    }

    isInitialized = true;
  } catch (error) {
    console.error('Failed to initialize additional DB tables/columns:', error);
  }
}
