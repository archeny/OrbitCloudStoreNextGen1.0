/* by Stenly */
import crypto from 'crypto';

const PEPPER = process.env.PEPPER_KEY || 'orbit_cloud_cryptographic_strong_pepper_883!';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password + PEPPER, salt, 120000, 64, 'sha512').toString('hex');
  return `pbkdf2:120000:${salt}:${hash}`;
}

export function secureCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (storedHash.startsWith('pbkdf2:')) {
    const parts = storedHash.split(':');
    if (parts.length !== 4) return false;
    const iterations = parseInt(parts[1], 10);
    const salt = parts[2];
    const originalHash = parts[3];
    const computedHash = crypto.pbkdf2Sync(password + PEPPER, salt, iterations, 64, 'sha512').toString('hex');
    return secureCompare(originalHash, computedHash);
  }
  const legacyHash = crypto.createHash('sha256').update(password).digest('hex');
  return secureCompare(legacyHash, storedHash);
}
