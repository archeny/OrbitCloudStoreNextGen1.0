/* by Stenly */
import { pool } from './db';

export async function logSecurityEvent(
  userId: number | null,
  eventType: string,
  ipAddress: string,
  userAgent: string,
  severity: 'info' | 'warning' | 'danger',
  details: string
) {
  try {
    await pool.execute(
      'INSERT INTO security_logs (user_id, event_type, ip_address, user_agent, severity, details) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, eventType, ipAddress, userAgent, severity, details]
    );
  } catch (error) {
    console.error(error);
  }
}
