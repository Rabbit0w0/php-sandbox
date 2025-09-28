import fs from 'fs/promises';
import fssync from 'fs';
import path from 'path';
import crypto from 'crypto';
import { CONFIG } from './config.js';

export function ensureRuntimeRoot() {
  if (!fssync.existsSync(CONFIG.RUNTIME_ROOT)) {
    fssync.mkdirSync(CONFIG.RUNTIME_ROOT, { recursive: true });
  }
}

export async function createWorkdir() {
  const id = crypto.randomBytes(8).toString('hex');
  const dir = path.join(CONFIG.RUNTIME_ROOT, id);
  await fs.mkdir(dir, { recursive: true });
  return { id, dir };
}

export async function cleanup(dir) {
  if (!CONFIG.KEEP_FILES && dir) {
    try { await fs.rm(dir, { recursive: true, force: true }); } catch {}
  }
}
