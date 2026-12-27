import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_FOLDER_URL =
  'https://www.dropbox.com/scl/fo/i8v2a9wf3q9qekco8zyeq/AIaZRm9yCmFHC6BgUiC0w7o?rlkey=2v95ych8q2b2e4wi6i6de4pnp&st=sgsss71w&dl=1';

const EXPECTED_FILES = [
  '20261227_192338.mp4',
  '20261227_192510.mp4',
  '20261227_211707.mp4',
  '20261227_211948.mp4',
];

const ciOnly = process.argv.includes('--ci-only');
if (ciOnly && process.env.CI !== 'true') {
  process.exit(0);
}

const outDir = path.resolve(process.cwd(), 'public', 'footage');
fs.mkdirSync(outDir, { recursive: true });

const allPresent = EXPECTED_FILES.every((f) => {
  const p = path.join(outDir, f);
  return fs.existsSync(p) && fs.statSync(p).size > 100000;
});

if (allPresent) {
  console.log('All Dropbox footage files are already present in public/footage.');
  process.exit(0);
}

const rawUrl = process.env.DROPBOX_FOOTAGE_URL || DEFAULT_FOLDER_URL;
const downloadUrl = rawUrl.replace(/[?&]dl=0\b/, (m) =>
  m.startsWith('?') ? '?dl=1' : '&dl=1'
);

const zipPath = '/tmp/dropbox-footage.zip';
console.log('Downloading footage folder ZIP from Dropbox...');
execFileSync('curl', ['-fSL', '--retry', '3', '-o', zipPath, downloadUrl], {
  stdio: 'inherit',
});

console.log('Extracting MP4 files to public/footage/...');
execFileSync('unzip', ['-jo', zipPath, '*.mp4', '-d', outDir], {
  stdio: 'inherit',
});

if (fs.existsSync(zipPath)) {
  fs.unlinkSync(zipPath);
}

const extracted = fs.readdirSync(outDir).filter((f) => f.endsWith('.mp4'));
console.log(`Ready! Extracted ${extracted.length} MP4 files:`, extracted);

const missing = EXPECTED_FILES.filter((f) => !extracted.includes(f));
if (missing.length > 0) {
  console.warn('Warning: missing expected footage files:', missing);
}
