// AES-256-GCM with a PBKDF2-SHA256 key, matching what the browser does in src/assets/js/unlock.js.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const keyCache = new Map();

/** Derive (and cache) the 32-byte key for a password + base64 salt. */
export function deriveKey(password, saltB64, iterations) {
  const id = `${saltB64}:${iterations}:${password}`;
  if (!keyCache.has(id)) {
    keyCache.set(id, crypto.pbkdf2Sync(password, Buffer.from(saltB64, 'base64'), iterations, 32, 'sha256'));
  }
  return keyCache.get(id);
}

/** Encrypt to base64(iv || ciphertext || tag), the layout WebCrypto's AES-GCM decrypt expects. */
export function encrypt(key, plaintext) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, body, cipher.getAuthTag()]).toString('base64');
}

/** Inverse of encrypt(). Throws if the key is wrong or the data was altered. */
export function decrypt(key, dataB64) {
  const data = Buffer.from(dataB64, 'base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, data.subarray(0, 12));
  decipher.setAuthTag(data.subarray(data.length - 16));
  return Buffer.concat([decipher.update(data.subarray(12, data.length - 16)), decipher.final()]).toString('utf8');
}

/**
 * The site password, from the SITE_PASSWORD environment variable or a local .env file.
 * Returns undefined when neither is set.
 */
export function sitePassword(root = process.cwd()) {
  if (process.env.SITE_PASSWORD) return process.env.SITE_PASSWORD;
  const envFile = path.join(root, '.env');
  if (!fs.existsSync(envFile)) return undefined;
  const line = fs.readFileSync(envFile, 'utf8').split(/\r?\n/).find(l => /^\s*SITE_PASSWORD\s*=/.test(l));
  return line?.replace(/^\s*SITE_PASSWORD\s*=\s*/, '').replace(/^(['"])(.*)\1$/, '$2');
}
