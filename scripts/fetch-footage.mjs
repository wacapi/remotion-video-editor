import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_FOLDER_URL =
  'https://www.dropbox.com/scl/fo/i8v2a9wf3q9qekco8zyeq/AIaZRm9yCmFHC6BgUiC0w7o?rlkey=2v95ych8q2b2e4wi6i6de4pnp&st=sgsss71w&dl=1';

const SCREENSHOT_NAME = 'Screenshot_20261227_212923_Google.jpg';
const SCREENSHOT_URL =
  'https://www.dropbox.com/scl/fi/1sommk4krv10xqkqjnt3k/Screenshot_20261227_212923_Google.jpg?rlkey=pokwbnr4d5mhmpvqmh2ayjgcl&st=u5bmt47o&dl=1';

const EXPECTED_FILES = [
  '20261227_192338.mp4',
  '20261227_192510.mp4',
  '20261227_211707.mp4',
  '20261227_211948.mp4',
];

const MEDIA_EXTS = new Set(['.mp4', '.jpg', '.jpeg', '.png']);

const ciOnly = process.argv.includes('--ci-only');
if (ciOnly && process.env.CI !== 'true') {
  process.exit(0);
}

const outDir = path.resolve(process.cwd(), 'public', 'footage');
fs.mkdirSync(outDir, { recursive: true });

const hasFile = (name, minBytes = 1000) => {
  const p = path.join(outDir, name);
  return fs.existsSync(p) && fs.statSync(p).size >= minBytes;
};

const allPresent = EXPECTED_FILES.every((f) => hasFile(f, 100000));

if (!allPresent) {
  const rawUrl = process.env.DROPBOX_FOOTAGE_URL || DEFAULT_FOLDER_URL;
  const downloadUrl = rawUrl.replace(/[?&]dl=0\b/, (m) =>
    m.startsWith('?') ? '?dl=1' : '&dl=1'
  );

  const zipPath = '/tmp/dropbox-footage.zip';
  console.log('Downloading footage folder ZIP from Dropbox...');
  execFileSync('curl', ['-fSL', '--retry', '3', '-o', zipPath, downloadUrl], {
    stdio: 'inherit',
  });

  console.log('Extracting media files to public/footage/...');
  try {
    execFileSync('unzip', ['-jo', zipPath, '-d', outDir], {
      stdio: 'inherit',
    });
  } catch (err) {
    // Dropbox folder ZIPs include a root "/" entry, causing unzip to exit with
    // status 1 or 2 ("mapname: conversion of failed") even when all files extracted.
    const stillMissing = EXPECTED_FILES.filter((f) => !hasFile(f, 100000));
    if (stillMissing.length > 0) {
      throw new Error(
        `unzip failed (status ${err.status}) and required files are missing: ${stillMissing.join(', ')}`
      );
    }
    console.warn(
      `Ignoring harmless Dropbox ZIP warning (unzip exit status ${err.status}); all required MP4 files extracted.`
    );
  }

  // Remove any non-media files that may have been inside the ZIP
  for (const file of fs.readdirSync(outDir)) {
    const ext = path.extname(file).toLowerCase();
    if (!MEDIA_EXTS.has(ext)) {
      fs.unlinkSync(path.join(outDir, file));
    }
  }

  if (fs.existsSync(zipPath)) {
    fs.unlinkSync(zipPath);
  }
} else {
  console.log('All Dropbox footage MP4 files are already present in public/footage.');
}

// Ensure the Google screenshot image is downloaded directly if not already present
const screenshotPath = path.join(outDir, SCREENSHOT_NAME);
if (!hasFile(SCREENSHOT_NAME, 1000)) {
  console.log(`Downloading ${SCREENSHOT_NAME} directly from Dropbox...`);
  execFileSync(
    'curl',
    ['-fSL', '--retry', '3', '-o', screenshotPath, SCREENSHOT_URL],
    { stdio: 'inherit' }
  );
}

const extracted = fs.readdirSync(outDir);
console.log(`Ready! Assets in public/footage (${extracted.length}):`, extracted);
