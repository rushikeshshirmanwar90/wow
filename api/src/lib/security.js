import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash, randomInt } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(scryptCb);
const OPTS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(password) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await scrypt(password, salt, 64, OPTS)).toString('hex')}`;
}
const DUMMY = await hashPassword(randomBytes(16).toString('hex'));
/** Always does the same work, so timing does not reveal whether an account exists. */
export async function verifyPassword(password, stored) {
  const [salt, hash] = (stored ?? DUMMY).split(':');
  const actual = await scrypt(password, Buffer.from(salt, 'hex'), 64, OPTS);
  return timingSafeEqual(actual, Buffer.from(hash, 'hex')) && Boolean(stored);
}
export const newToken = () => randomBytes(32).toString('base64url');
export const hashToken = (t) => createHash('sha256').update(t).digest('hex');
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const publicId = (prefix, n = 10) => `${prefix}-${Array.from({ length: n }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')}`;
