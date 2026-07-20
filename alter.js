require('dotenv').config({path: '/app/applet/.env.example'});
const mysql = require('mysql2/promise');
async function run() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
  });
  try {
    await pool.query('ALTER TABLE user_servers ADD COLUMN warranty_claims INT DEFAULT 0');
    console.log("Column added");
  } catch(e) {
    console.log(e.message);
  }
  process.exit();
}
run();
