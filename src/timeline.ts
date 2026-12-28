import { staticFile } from "remotion";

export interface CaptionWord {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface CaptionPhrase {
  id: string;
  startFrame: number;
  endFrame: number;
  words: CaptionWord[];
}

// Keep accepting the previous mode name in saved timeline props.
export type PipMode = "full" | "top-left" | "circle-top-left";

export interface PipKeyframe {
  startFrame: number;
  mode: PipMode;
  label?: string;
}

export type OverlayType =
  | "hook-headline"
  | "no-after-effects"
  | "no-overheat-cloud"
  | "chat-one-click"
  | "three-tools-intro"
  | "gemini-mcp"
  | "remotion-timeline"
  | "github-actions-gear"
  | "screenshot-prompt"
  | "repo-mockup"
  | "ready-to-render"
  | "trigger-intro"
  | "star-click-render"
  | "outro-cta";

export interface ClipOverlay {
  id: string;
  type: OverlayType;
  startFrame: number;
  durationInFrames: number;
  headline?: string;
  subLabel?: string;
  screenshotUrl?: string;
}

export interface ClipTimeline {
  id: string;
  fileName: string;
  videoUrl: string;
  startFrame: number;
  durationInFrames: number;
  objectPosition: string;
  pipKeyframes: PipKeyframe[];
  overlays: ClipOverlay[];
}

export interface PaletteConfig {
  canvas: string;
  surface: string;
  maroon: string;
  accent: string;
  accentDark: string;
  ivory: string;
  muted: string;
}

export interface TimelineConfig {
  id: "MainVideo";
  title: string;
  width: 1080;
  height: 1920;
  fps: 30;
  durationInFrames: number;
  palette: PaletteConfig;
  screenshotUrl: string;
  clips: ClipTimeline[];
  captions: CaptionPhrase[];
}

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

const localFootage = (fileName: string) => staticFile(`footage/${fileName}`);
const SCREENSHOT_URL = localFootage("Screenshot_20261227_212923_Google.jpg");

function buildPhrase(
  id: string,
  startFrame: number,
  endFrame: number,
  rawText: string
): CaptionPhrase {
  const tokens = rawText.trim().split(/\s+/);
  const totalFrames = Math.max(tokens.length, endFrame - startFrame);
  const totalWeight = tokens.reduce(
    (sum, token) => sum + Math.max(2, token.length),
    0
  );

  let cursor = startFrame;
  const words: CaptionWord[] = tokens.map((token, idx) => {
    const isLast = idx === tokens.length - 1;
    const share = Math.max(
      2,
      Math.round((Math.max(2, token.length) / totalWeight) * totalFrames)
    );
    const wordStart = cursor;
    const wordEnd = isLast
      ? endFrame
      : Math.min(endFrame - (tokens.length - 1 - idx), wordStart + share);
    cursor = wordEnd + 1;
    return {
      text: token,
      startFrame: wordStart,
      endFrame: Math.max(wordStart, wordEnd),
    };
  });

  return {
    id,
    startFrame,
    endFrame,
    words,
  };
}

// Total durasi potongan TikTok dari 4 klip asli:
// 1. 20261227_192338.mp4 -> 438f (14.6s) | durasi asli 15.74s
// 2. 20261227_192510.mp4 -> 450f (15.0s) | durasi asli 15.55s
// 3. 20261227_211707.mp4 -> 429f (14.3s) | durasi asli 15.76s
// 4. 20261227_211948.mp4 -> 339f (11.3s) | durasi asli 12.36s
// Total = 1656 frame (55.2 detik @ 30fps)
export const MAIN_VIDEO_TIMELINE: TimelineConfig = {
  id: "MainVideo",
  title: "Bikin Motion Video Otomatis: Gemini + GitHub MCP + Remotion",
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 1656,
  palette: {
    canvas: "#0B0B0D",
    surface: "#18181C",
    maroon: "#591821",
    accent: "#FF4D57",
    accentDark: "#A61B2B",
    ivory: "#F5F0E8",
    muted: "#A8A3AB",
  },
  screenshotUrl: SCREENSHOT_URL,
  clips: [
    {
      id: "clip-1-hook",
      fileName: "20261227_192338.mp4",
      videoUrl: localFootage("20261227_192338.mp4"),
      startFrame: 0,
      durationInFrames: 438,
      objectPosition: "50% 24%",
      pipKeyframes: [
        { startFrame: 0, mode: "full" },
        { startFrame: 84, mode: "top-left", label: "TANPA AE" },
        { startFrame: 168, mode: "top-left", label: "CLOUD RENDER" },
        { startFrame: 321, mode: "full" },
      ],
      overlays: [
        {
          id: "ov-hook",
          type: "hook-headline",
          startFrame: 0,
          durationInFrames: 84,
          subLabel: "WORKFLOW BARU",
          headline: "MOTION VIDEO TANPA RIBET",
        },
        {
          id: "ov-no-ae",
          type: "no-after-effects",
          startFrame: 84,
          durationInFrames: 84,
          subLabel: "TANPA SOFTWARE BERAT",
          headline: "NO AFTER EFFECTS",
        },
        {
          id: "ov-overheat",
          type: "no-overheat-cloud",
          startFrame: 168,
          durationInFrames: 153,
          subLabel: "RINGAN & CEPAT",
          headline: "RENDER DI CLOUD",
        },
        {
          id: "ov-chat",
          type: "chat-one-click",
          startFrame: 321,
          durationInFrames: 117,
          subLabel: "SERBA OTOMATIS",
          headline: "CHAT + 1 KLIK",
        },
      ],
    },
    {
      id: "clip-2-tools",
      fileName: "20261227_192510.mp4",
      videoUrl: localFootage("20261227_192510.mp4"),
      startFrame: 438,
      durationInFrames: 450,
      objectPosition: "50% 24%",
      pipKeyframes: [
        { startFrame: 0, mode: "full" },
        { startFrame: 93, mode: "top-left", label: "ALAT 01 / 03" },
        { startFrame: 204, mode: "top-left", label: "ALAT 02 / 03" },
        { startFrame: 309, mode: "top-left", label: "ALAT 03 / 03" },
      ],
      overlays: [
        {
          id: "ov-three-tools",
          type: "three-tools-intro",
          startFrame: 0,
          durationInFrames: 93,
          subLabel: "RAHASIANYA",
          headline: "3 ALAT UTAMA",
        },
        {
          id: "ov-gemini-mcp",
          type: "gemini-mcp",
          startFrame: 93,
          durationInFrames: 111,
          subLabel: "01 / 03 • AI CONNECTOR",
          headline: "GEMINI ↔ GITHUB MCP",
        },
        {
          id: "ov-remotion",
          type: "remotion-timeline",
          startFrame: 204,
          durationInFrames: 105,
          subLabel: "02 / 03 • REACT VIDEO",
          headline: "REMOTION",
        },
        {
          id: "ov-actions",
          type: "github-actions-gear",
          startFrame: 309,
          durationInFrames: 141,
          subLabel: "03 / 03 • CLOUD CI",
          headline: "GITHUB ACTIONS",
        },
      ],
    },
    {
      id: "clip-3-build",
      fileName: "20261227_211707.mp4",
      videoUrl: localFootage("20261227_211707.mp4"),
      startFrame: 888,
      durationInFrames: 429,
      objectPosition: "50% 24%",
      pipKeyframes: [
        { startFrame: 0, mode: "top-left", label: "LANGKAH 1" },
        { startFrame: 126, mode: "top-left", label: "REPO OTOMATIS" },
        { startFrame: 336, mode: "full" },
      ],
      overlays: [
        {
          id: "ov-screenshot",
          type: "screenshot-prompt",
          startFrame: 0,
          durationInFrames: 126,
          subLabel: "PROMPT KE GEMINI",
          screenshotUrl: SCREENSHOT_URL,
        },
        {
          id: "ov-repo",
          type: "repo-mockup",
          startFrame: 126,
          durationInFrames: 210,
          subLabel: "PUBLIC REPOSITORY",
          headline: "STRUKTUR SIAP PAKAI",
        },
        {
          id: "ov-ready",
          type: "ready-to-render",
          startFrame: 336,
          durationInFrames: 93,
          subLabel: "LENGKAP & VALID",
          headline: "SIAP DIRENDER",
        },
      ],
    },
    {
      id: "clip-4-trigger",
      fileName: "20261227_211948.mp4",
      videoUrl: localFootage("20261227_211948.mp4"),
      startFrame: 1317,
      durationInFrames: 339,
      objectPosition: "50% 24%",
      pipKeyframes: [
        { startFrame: 0, mode: "full" },
        { startFrame: 108, mode: "top-left", label: "TRIGGER" },
      ],
      overlays: [
        {
          id: "ov-trigger-intro",
          type: "trigger-intro",
          startFrame: 0,
          durationInFrames: 108,
          subLabel: "OTOMATISASI",
          headline: "GITHUB ACTIONS",
        },
        {
          id: "ov-star",
          type: "star-click-render",
          startFrame: 108,
          durationInFrames: 162,
          subLabel: "KLIK BINTANG",
          headline: "STAR → RENDER",
        },
        {
          id: "ov-outro",
          type: "outro-cta",
          startFrame: 270,
          durationInFrames: 69,
          subLabel: "SELAMAT MENCOBA",
          headline: "SESIMPEL ITU",
        },
      ],
    },
  ],
  // Transkrip suara asli per frasa pendek (3-7 kata) & highlight per kata
  captions: [
    // Clip 1 (0 - 438)
    buildPhrase("c-1a", 5, 86, "Bikin motion video keren"),
    buildPhrase("c-1b", 87, 170, "tanpa buka After Effects!"),
    buildPhrase("c-1c", 177, 249, "Tanpa nunggu render berjam-jam"),
    buildPhrase("c-1d", 250, 321, "dan tanpa bikin laptop panas."),
    buildPhrase("c-1e", 329, 379, "Sekarang cukup lewat chat"),
    buildPhrase("c-1f", 380, 429, "dan klik satu tombol aja!"),

    // Clip 2 (438 - 888)
    buildPhrase("c-2a", 440, 533, "Rahasianya: kombinasi tiga alat ini!"),
    buildPhrase("c-2b", 539, 591, "Pertama, Gemini yang terhubung"),
    buildPhrase("c-2c", 592, 644, "ke GitHub MCP."),
    buildPhrase("c-2d", 653, 700, "Kedua, ada Remotion"),
    buildPhrase("c-2e", 701, 749, "di dalam repository GitHub."),
    buildPhrase("c-2f", 753, 815, "Ketiga, GitHub Actions"),
    buildPhrase("c-2g", 816, 879, "untuk render di cloud!"),

    // Clip 3 (888 - 1317)
    buildPhrase("c-3a", 899, 954, "Langkah pertama,"),
    buildPhrase("c-3b", 955, 1014, "cukup kasih instruksi lewat Gemini."),
    buildPhrase("c-3c", 1019, 1122, "Dengan GitHub Custom MCP,"),
    buildPhrase("c-3d", 1123, 1224, "Gemini langsung bikin public repo lengkap."),
    buildPhrase("c-3e", 1232, 1308, "Struktur Remotion-nya udah siap dirender!"),

    // Clip 4 (1317 - 1656)
    buildPhrase("c-4a", 1317, 1372, "Untuk rendernya,"),
    buildPhrase("c-4b", 1373, 1427, "saya kasih trigger di GitHub Actions."),
    buildPhrase("c-4c", 1433, 1512, "Cukup kasih BINTANG di repo,"),
    buildPhrase("c-4d", 1513, 1586, "videonya langsung ter-render!"),
    buildPhrase("c-4e", 1602, 1650, "Sesimpel itu! Selamat mencoba."),
  ],
};
