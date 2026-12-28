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

const REQUEST_HEADERS = {
  Accept: '*/*',
  'User-Agent':
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
};

// Fallback manifest used when /manifest returns HTTP 403/5xx in CI
const FALLBACK_ASSETS = [
  {
    name: 'narasi_workbook_angka_huruf.wav',
    folder: '',
    url: 'https://assetmcp.wacapi.com/narasi_workbook_angka_huruf.wav',
    size_bytes: 3118124,
  },
  {
    name: 'workbook-angka-huruf/b-roll/anak_belajar_tablet.jpg',
    folder: 'workbook-angka-huruf/b-roll',
    url: 'https://assetmcp.wacapi.com/workbook-angka-huruf/b-roll/anak_belajar_tablet.jpg',
    fallback_url:
      'https://images.pexels.com/photos/4145073/pexels-photo-4145073.jpeg?auto=compress&cs=tinysrgb&w=1080',
    size_bytes: 78480,
  },
  {
    name: 'workbook-angka-huruf/b-roll/balok_angka_edukasi.jpg',
    folder: 'workbook-angka-huruf/b-roll',
    url: 'https://assetmcp.wacapi.com/workbook-angka-huruf/b-roll/balok_angka_edukasi.jpg',
    fallback_url:
      'https://images.pexels.com/photos/311269/pexels-photo-311269.jpeg?auto=compress&cs=tinysrgb&w=1080',
    size_bytes: 86321,
  },
  {
    name: 'workbook-angka-huruf/b-roll/anak_belajar_huruf.jpg',
    folder: 'workbook-angka-huruf/b-roll',
    url: 'https://assetmcp.wacapi.com/workbook-angka-huruf/b-roll/anak_belajar_huruf.jpg',
    fallback_url:
      'https://images.pexels.com/photos/8087860/pexels-photo-8087860.jpeg?auto=compress&cs=tinysrgb&w=1080',
    size_bytes: 75440,
  },
  {
    name: 'workbook-angka-huruf/b-roll/anak_latihan_menulis.jpg',
    folder: 'workbook-angka-huruf/b-roll',
    url: 'https://assetmcp.wacapi.com/workbook-angka-huruf/b-roll/anak_latihan_menulis.jpg',
    fallback_url:
      'https://images.pexels.com/photos/13779221/pexels-photo-13779221.jpeg?auto=compress&cs=tinysrgb&w=1080',
    size_bytes: 76176,
  },
  {
    name: 'workbook-angka-huruf/b-roll/anak_mewarnai_kreatif.jpg',
    folder: 'workbook-angka-huruf/b-roll',
    url: 'https://assetmcp.wacapi.com/workbook-angka-huruf/b-roll/anak_mewarnai_kreatif.jpg',
    fallback_url:
      'https://images.pexels.com/photos/8466780/pexels-photo-8466780.jpeg?auto=compress&cs=tinysrgb&w=1080',
    size_bytes: 79492,
  },
];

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
  const response = await fetch(url, {
    redirect: 'follow',
    headers: REQUEST_HEADERS,
  });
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

async function loadAssetsFromManifest() {
  console.log(`[fetch-footage] Fetching asset manifest from ${MANIFEST_URL}...`);
  const res = await fetch(MANIFEST_URL, {
    headers: {
      ...REQUEST_HEADERS,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch manifest: HTTP ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  return Array.isArray(data?.assets) ? data.assets : [];
}

async function main() {
  let allAssets = [];
  let usedFallback = false;

  try {
    allAssets = await loadAssetsFromManifest();
  } catch (err) {
    console.warn(`[fetch-footage] Manifest unavailable (${err?.message || err}). Using fallback asset list.`);
    allAssets = FALLBACK_ASSETS;
    usedFallback = true;
  }

  const fallbackByName = new Map(FALLBACK_ASSETS.map((a) => [a.name, a]));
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

  console.log(
    `[fetch-footage] Found ${assets.length} asset(s)${usedFallback ? ' (fallback)' : ''}. Syncing to public/footage/...`
  );

  let syncedCount = 0;
  for (const asset of assets) {
    const relativeName = asset.name || asset.filename || path.basename(new URL(asset.url).pathname);
    const destPath = resolveSafeTarget(OUTPUT_DIR, relativeName);

    if (
      fs.existsSync(destPath) &&
      typeof asset.size_bytes === 'number' &&
      fs.statSync(destPath).size === asset.size_bytes
    ) {
      console.log(`[fetch-footage] Up to date: ${relativeName}`);
      syncedCount++;
      continue;
    }

    const fallbackUrl = asset.fallback_url || fallbackByName.get(relativeName)?.fallback_url;
    console.log(`[fetch-footage] Downloading: ${relativeName}`);
    try {
      await downloadFile(asset.url, destPath);
      syncedCount++;
    } catch (err) {
      if (fallbackUrl) {
        console.warn(`[fetch-footage] Primary URL failed for ${relativeName} (${err?.message}). Trying fallback URL...`);
        await downloadFile(fallbackUrl, destPath);
        syncedCount++;
      } else {
        console.warn(`[fetch-footage] Warning: Failed to download ${relativeName} (${err?.message || err}).`);
        if (!isCiOnly) {
          throw err;
        }
      }
    }
  }

  console.log(`[fetch-footage] Done. Synced ${syncedCount}/${assets.length} asset(s) to public/footage/.`);
}

main().catch((err) => {
  console.error('[fetch-footage] Error:', err?.message || err);
  process.exit(1);
});
