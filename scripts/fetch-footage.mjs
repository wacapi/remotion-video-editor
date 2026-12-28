import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const isCiOnly = process.argv.includes('--ci-only');
if (isCiOnly && process.env.CI !== 'true') {
  console.log('[fetch-footage] Skipping outside CI environment (--ci-only).');
  process.exit(0);
}

const MANIFEST_URL = (
  process.env.ASSETS_MANIFEST_URL || 'https://assetmcp.wacapi.com/manifest'
).trim();
const FOLDER_FILTER = (process.env.ASSETS_FOLDER || '').trim().replace(/^\/+|\/+$/g, '').toLowerCase();
const OUTPUT_DIR = path.resolve(process.cwd(), 'public', 'footage');

function resolveSafeTarget(baseDir, relativeName) {
  const cleaned = String(relativeName || '')
    .replaceAll('\\', '/')
    .replace(/^\/+/, '');
  const segments = cleaned
    .split('/')
    .filter((seg) => seg !== '' && seg !== '.');

  if (segments.length === 0 || segments.some((seg) => seg === '..')) {
    throw new Error(`Invalid asset path: ${relativeName}`);
  }

  const target = path.resolve(baseDir, ...segments);
  const normalizedBase = path.resolve(baseDir) + path.sep;
  if (!target.startsWith(normalizedBase)) {
    throw new Error(`Path traversal blocked: ${relativeName}`);
  }
  return target;
}

function matchesFolder(asset, filter) {
  if (!filter) return true;
  const folder = String(asset.folder || '').replaceAll('\\', '/').replace(/^\/+|\/+$/g, '').toLowerCase();
  return folder === filter || folder.startsWith(`${filter}/`);
}

async function downloadFile(url, destPath) {
  const response = await fetch(url, { redirect: 'follow' });
  if (!response.ok || !response.body) {
    throw new Error(`HTTP ${response.status} downloading ${url}`);
  }

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const tempPath = `${destPath}.part`;

  try {
    await pipeline(Readable.fromWeb(response.body), fs.createWriteStream(tempPath));
    fs.renameSync(tempPath, destPath);
  } catch (err) {
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    throw err;
  }
}

async function main() {
  console.log(`[fetch-footage] Fetching asset manifest from ${MANIFEST_URL}...`);
  const res = await fetch(MANIFEST_URL, {
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch manifest: HTTP ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  const allAssets = Array.isArray(data?.assets) ? data.assets : [];
  const assets = allAssets.filter((asset) => {
    if (!asset || typeof asset.url !== 'string' || !/^https?:\/\//i.test(asset.url)) {
      return false;
    }
    return matchesFolder(asset, FOLDER_FILTER);
  });

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  if (assets.length === 0) {
    const scope = FOLDER_FILTER ? ` in folder "${FOLDER_FILTER}"` : '';
    console.log(`[fetch-footage] No hosted assets found${scope}. Exiting cleanly.`);
    return;
  }

  console.log(`[fetch-footage] Found ${assets.length} asset(s). Syncing to public/footage/...`);

  for (const asset of assets) {
    const relativeName = asset.name || asset.filename || path.basename(new URL(asset.url).pathname);
    const destPath = resolveSafeTarget(OUTPUT_DIR, relativeName);

    if (
      fs.existsSync(destPath) &&
      typeof asset.size_bytes === 'number' &&
      fs.statSync(destPath).size === asset.size_bytes
    ) {
      console.log(`[fetch-footage] Up to date: ${relativeName}`);
      continue;
    }

    console.log(`[fetch-footage] Downloading: ${relativeName}`);
    await downloadFile(asset.url, destPath);
  }

  console.log(`[fetch-footage] Done. Synced ${assets.length} asset(s) to public/footage/.`);
}

main().catch((err) => {
  console.error('[fetch-footage] Error:', err?.message || err);
  process.exit(1);
});
