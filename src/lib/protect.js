// Build-time encryption for pages marked `protected: true`.
// The fully rendered page is encrypted and replaced by a lock screen that decrypts it in the browser.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deriveKey, encrypt, sitePassword } from './crypto.js';

export const PROTECTED_MARKER = '<meta name="x-protected" content="1">';

const template = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../_includes/lock-screen.html'), 'utf8')
  .replace(/^<!--[\s\S]*?-->\n/, '');

/**
 * @param {string} html   rendered page containing PROTECTED_MARKER
 * @param {object} site   content/_data/site.json
 */
export function protectPage(html, site) {
  const password = sitePassword();
  if (!password) {
    throw new Error('This site has password-protected pages, but SITE_PASSWORD is not set. '
      + 'Set it in the environment or in a .env file (see README.md).');
  }
  const { salt, iterations } = site.protected;
  const data = encrypt(deriveKey(password, salt, iterations), html.replace(PROTECTED_MARKER, ''));
  return template
    .replaceAll('%LANG%', site.lang)
    .replaceAll('%TITLE%', site.title)
    .replace('%PAYLOAD%', JSON.stringify({ salt, iterations, data }));
}
