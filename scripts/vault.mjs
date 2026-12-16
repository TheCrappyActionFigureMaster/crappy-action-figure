#!/usr/bin/env node
// Keeps the password-protected posts in content/private/ encrypted in git.
//
//   npm run unlock   decrypt every *.md.enc into *.md (gitignored) so you can edit it
//   npm run lock     encrypt every *.md back into *.md.enc (commit these)
//   npm run vault:status
//
// The password comes from SITE_PASSWORD (environment variable or a local .env file).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deriveKey, encrypt, decrypt, sitePassword } from '../src/lib/crypto.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'content/private');
const ITERATIONS = 600000;
const HEADER = 'cafo-vault v1';

const [command = 'status', ...flags] = process.argv.slice(2);
const quiet = flags.includes('--quiet');
const say = (...a) => { if (!quiet) console.log(...a); };

function list() {
  const names = fs.existsSync(DIR) ? fs.readdirSync(DIR) : [];
  const plain = names.filter(n => n.endsWith('.md') && n !== 'README.md');
  const locked = names.filter(n => n.endsWith('.md.enc')).map(n => n.slice(0, -4));
  return [...new Set([...plain, ...locked])].sort().map(md => ({
    md, mdPath: path.join(DIR, md), encPath: path.join(DIR, md + '.enc'),
    hasPlain: plain.includes(md), hasLocked: locked.includes(md),
  }));
}

function readLocked(file) {
  const [header, saltLine, iterLine, ...data] = fs.readFileSync(file, 'utf8').trim().split('\n');
  if (header !== HEADER) throw new Error(`${path.relative(ROOT, file)} is not a vault file`);
  return { salt: saltLine.replace('salt: ', ''), iterations: Number(iterLine.replace('iterations: ', '')), data: data.join('') };
}

function writeLocked(file, salt, iterations, data) {
  const lines = data.match(/.{1,76}/g).join('\n');
  fs.writeFileSync(file, `${HEADER}\nsalt: ${salt}\niterations: ${iterations}\n${lines}\n`);
}

function open(file, password) {
  const v = readLocked(file);
  return decrypt(deriveKey(password, v.salt, v.iterations), v.data);
}

function requirePassword() {
  const pw = sitePassword(ROOT);
  if (!pw) {
    console.error('SITE_PASSWORD is not set. Put it in the environment or in a .env file:\n  SITE_PASSWORD=...');
    process.exit(1);
  }
  return pw;
}

const files = list();

if (command === 'unlock') {
  const todo = files.filter(f => f.hasLocked);
  if (!todo.length) process.exit(0);
  // Nothing to do (and no password needed) when every post is already decrypted, e.g. while editing locally.
  if (!sitePassword(ROOT) && todo.every(f => f.hasPlain)) process.exit(0);
  const pw = requirePassword();
  let written = 0;
  for (const f of todo) {
    let text;
    try { text = open(f.encPath, pw); } catch { console.error(`Wrong password (cannot decrypt ${f.md}.enc).`); process.exit(1); }
    if (!f.hasPlain) { fs.writeFileSync(f.mdPath, text); written++; }
    else if (fs.readFileSync(f.mdPath, 'utf8') !== text) say(`kept local edits in ${f.md} (run "npm run lock" to save them)`);
  }
  say(`unlocked ${written} post(s) into content/private/`);
} else if (command === 'lock') {
  const pw = requirePassword();
  // reuse the salt already in use so the key is derived only once
  const existing = files.find(f => f.hasLocked);
  const salt = existing ? readLocked(existing.encPath).salt : crypto.randomBytes(16).toString('base64');
  if (existing) {
    try { open(existing.encPath, pw); } catch { console.error('Wrong password: it does not open the posts that are already locked.'); process.exit(1); }
  }
  const key = deriveKey(pw, salt, ITERATIONS);
  let changed = 0;
  for (const f of files) {
    if (!f.hasPlain) { console.warn(`${f.md}.enc has no decrypted copy; delete it if the post was removed on purpose.`); continue; }
    const text = fs.readFileSync(f.mdPath, 'utf8');
    if (f.hasLocked && open(f.encPath, pw) === text) continue; // unchanged: keep the file byte-identical
    writeLocked(f.encPath, salt, ITERATIONS, encrypt(key, text));
    changed++;
    say(`locked ${f.md}`);
  }
  say(changed ? `${changed} file(s) encrypted. Commit the *.md.enc files.` : 'Everything is already locked.');
} else if (command === 'status') {
  const pw = sitePassword(ROOT);
  for (const f of files) {
    let state;
    if (!f.hasLocked) state = 'new (not locked yet)';
    else if (!f.hasPlain) state = 'locked';
    else if (!pw) state = 'locked + decrypted (set SITE_PASSWORD to compare)';
    else state = open(f.encPath, pw) === fs.readFileSync(f.mdPath, 'utf8') ? 'in sync' : 'edited (run npm run lock)';
    console.log(`${state.padEnd(28)} ${f.md}`);
  }
} else {
  console.error(`Unknown command "${command}". Use unlock, lock or status.`);
  process.exit(1);
}
