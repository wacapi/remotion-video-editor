import fs from 'node:fs/promises';
import path from 'node:path';

const API_URL =
  'https://api.github.com/repos/reactvideoeditor/remotion-templates/contents/templates';
const OUTPUT_DIR = path.resolve(process.cwd(), 'templates', 'rve');

async function main() {
  console.log(`Fetching template list from ${API_URL}...`);
  const res = await fetch(API_URL, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'remotion-video-editor-sync',
    },
  });

  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }

  const files = await res.json();
  const tsxFiles = files.filter((item) => item.type === 'file' && item.name.endsWith('.tsx'));

  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  let downloaded = 0;
  for (const file of tsxFiles) {
    const fileRes = await fetch(file.download_url, {
      headers: { 'User-Agent': 'remotion-video-editor-sync' },
    });
    if (!fileRes.ok) {
      console.warn(`Skipped ${file.name}: ${fileRes.status}`);
      continue;
    }
    const content = await fileRes.text();
    await fs.writeFile(path.join(OUTPUT_DIR, file.name), content, 'utf8');
    downloaded += 1;
  }

  console.log(`Synced ${downloaded} templates to ${OUTPUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
