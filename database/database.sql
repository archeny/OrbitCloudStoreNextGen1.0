-- by Stenly

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  fullname VARCHAR(100) NOT NULL,
  role VARCHAR(20) DEFAULT 'client',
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
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);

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
  completed_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_topups_order ON topups(order_id);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  is_read INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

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
  is_active INT DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_sessions_token ON user_sessions(session_token);

CREATE TABLE IF NOT EXISTS security_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  event_type VARCHAR(100) NOT NULL,
  ip_address VARCHAR(100) NOT NULL,
  user_agent TEXT NOT NULL,
  severity VARCHAR(50) DEFAULT 'info',
  details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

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
  expires_at TIMESTAMP NULL, warranty_claims INT DEFAULT 0, warranty_active_until TIMESTAMP NULL, 
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
