// Launches headless Chromium. On machines without the system libraries Chromium needs
// (libnss3 and friends, e.g. a bare WSL install), it falls back to a user-space copy in
// ~/.local/share/chromium-libs or the directory named by CHROMIUM_LIBS.
import { chromium } from 'playwright';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export async function launch() {
  const libs = process.env.CHROMIUM_LIBS || path.join(os.homedir(), '.local/share/chromium-libs');
  const env = { ...process.env };
  if (fs.existsSync(libs)) env.LD_LIBRARY_PATH = [libs, env.LD_LIBRARY_PATH].filter(Boolean).join(':');
  return chromium.launch({ env });
}
