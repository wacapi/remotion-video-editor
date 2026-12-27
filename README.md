# Remotion Video Editor Starter

Public starter repository untuk membuat video secara programatis menggunakan [Remotion](https://www.remotion.dev/), terintegrasi dengan koleksi 81 template MIT dari [`reactvideoeditor/remotion-templates`](https://github.com/reactvideoeditor/remotion-templates), lengkap dengan panduan workflow GitHub Actions yang merender video menjadi artifact saat **owner** memberi star pada repository ini.

## Struktur Project

- `package.json` — konfigurasi Remotion `4.0.551` & script utama
- `src/index.ts` — entry point Remotion (`registerRoot`)
- `src/Root.tsx` — daftar composition (`MainVideo`, `TitleIntro`, `LowerThird`, `StatCounter`, `EndCard`)
- `src/MainVideo.tsx` — composition utama 1080p (`1920x1080`, `30fps`, `6 detik`)
- `src/templates/` — komponen starter bawaan yang siap dirender tanpa dependensi tambahan
- `scripts/sync-rve-templates.mjs` — script untuk mengunduh seluruh 81 template MIT dari `reactvideoeditor/remotion-templates` ke `templates/rve/`

## Menjalankan secara Lokal

```bash
npm install
npm run dev              # Membuka Remotion Studio
npm run render           # Merender MainVideo ke out/video.mp4
npm run sync-templates   # Mengunduh 81 template dari reactvideoeditor/remotion-templates
npm run typecheck        # Memeriksa tipe TypeScript
```

## Menambahkan GitHub Actions

Tambahkan file berikut ke `.github/workflows/render-on-star.yml` untuk merender video secara otomatis saat owner (`wacapi`) memberi star pada repository:

```yaml
name: Render Video on Owner Star

on:
  watch:
    types: [started]
  workflow_dispatch:
    inputs:
      composition:
        description: 'Remotion composition ID to render'
        required: false
        default: 'MainVideo'
        type: string
      output_name:
        description: 'Output MP4 file name'
        required: false
        default: 'video.mp4'
        type: string

permissions:
  contents: read

jobs:
  render:
    name: Render Remotion Video
    runs-on: ubuntu-latest
    if: >-
      github.event_name == 'workflow_dispatch' ||
      (github.event_name == 'watch' && github.event.sender.login == github.repository_owner)

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '22'

      - name: Install dependencies
        run: npm install

      - name: Ensure headless browser for Remotion
        run: npx remotion browser ensure

      - name: Render video
        env:
          COMPOSITION: ${{ inputs.composition || 'MainVideo' }}
          OUTPUT_NAME: ${{ inputs.output_name || 'video.mp4' }}
        run: |
          mkdir -p out
          npx remotion render "$COMPOSITION" "out/$OUTPUT_NAME" --codec=h264 --concurrency=2

      - name: Upload rendered video artifact
        uses: actions/upload-artifact@v4
        with:
          name: rendered-video-${{ github.run_number }}
          path: out/*.mp4
          retention-days: 14
```
