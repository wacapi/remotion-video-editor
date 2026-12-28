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

export type SceneLayout =
  | "full-a-roll"
  | "cutaway-typography"
  | "a-roll-card"
  | "cutaway-diagram"
  | "cutaway-climax"
  | "outro-cta";

export type VisualCueType =
  | "hook-frame"
  | "stats-cards"
  | "workflow-steps"
  | "pip-screenshot"
  | "climax-sticker"
  | "cta-card";

export interface TimelineScene {
  id: string;
  layout: SceneLayout;
  startFrame: number;
  durationInFrames: number;
  videoUrl: string;
  videoSourceStartFrame: number;
  muteVideo?: boolean;
  objectPosition?: string;
  headline: string;
  subLabel?: string;
  badgeText?: string;
  visualCue: VisualCueType;
  cards?: Array<{
    title: string;
    detail: string;
    tag?: string;
  }>;
  screenshotUrl?: string;
}

export interface TimelineConfig {
  id: "MainVideo";
  title: string;
  width: 1080;
  height: 1920;
  fps: 30;
  durationInFrames: number;
  palette: {
    canvas: "#0B0B0D";
    surface: "#18181C";
    maroon: "#591821";
    accent: "#FF4D57";
    accentDark: "#A61B2B";
    ivory: "#F5F0E8";
    muted: "#A8A3AB";
  };
  assets: {
    speakerClips: Array<{
      name: string;
      url: string;
      sizeBytes: number;
      estimatedDurationSec: number;
    }>;
    screenshot: {
      name: string;
      url: string;
      sizeBytes: number;
    };
  };
  scenes: TimelineScene[];
  captions: CaptionPhrase[];
}

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const MAIN_VIDEO_TIMELINE: TimelineConfig = {
  id: "MainVideo",
  title: "Alur Kerja Video Vertikal Remotion + MCP",
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 1440, // 48 detik @ 30 fps
  palette: {
    canvas: "#0B0B0D",
    surface: "#18181C",
    maroon: "#591821",
    accent: "#FF4D57",
    accentDark: "#A61B2B",
    ivory: "#F5F0E8",
    muted: "#A8A3AB",
  },
  assets: {
    speakerClips: [
      {
        name: "20261227_192338.mp4",
        url: "https://assetmcp.wacapi.com/20261227_192338.mp4",
        sizeBytes: 20593336,
        estimatedDurationSec: 12,
      },
      {
        name: "20261227_192510.mp4",
        url: "https://assetmcp.wacapi.com/20261227_192510.mp4",
        sizeBytes: 20351812,
        estimatedDurationSec: 12,
      },
      {
        name: "20261227_211707.mp4",
        url: "https://assetmcp.wacapi.com/20261227_211707.mp4",
        sizeBytes: 20613599,
        estimatedDurationSec: 12,
      },
      {
        name: "20261227_211948.mp4",
        url: "https://assetmcp.wacapi.com/20261227_211948.mp4",
        sizeBytes: 16217497,
        estimatedDurationSec: 12,
      },
    ],
    screenshot: {
      name: "Screenshot_20261227_212923_Google.jpg",
      url: "https://assetmcp.wacapi.com/Screenshot_20261227_212923_Google.jpg",
      sizeBytes: 279180,
    },
  },
  scenes: [
    {
      id: "scene-hook",
      layout: "full-a-roll",
      startFrame: 0,
      durationInFrames: 240, // 00:00 - 00:08
      videoUrl: "https://assetmcp.wacapi.com/20261227_192338.mp4",
      videoSourceStartFrame: 0,
      objectPosition: "50% 25%",
      headline: "BIKIN VIDEO OTOMATIS",
      subLabel: "REMOTION + MCP",
      badgeText: "HOOK",
      visualCue: "hook-frame",
    },
    {
      id: "scene-cutaway-typo",
      layout: "cutaway-typography",
      startFrame: 240,
      durationInFrames: 180, // 00:08 - 00:14
      videoUrl: "https://assetmcp.wacapi.com/20261227_192338.mp4",
      videoSourceStartFrame: 240,
      muteVideo: true,
      objectPosition: "50% 20%",
      headline: "SATU TIMELINE",
      subLabel: "AUDIO TERJAGA",
      badgeText: "CUTAWAY",
      visualCue: "stats-cards",
      cards: [
        {
          title: "1080×1920 @ 30fps",
          detail: "Kanvas vertikal siap render",
          tag: "FORMAT",
        },
        {
          title: "Audio Kontinu",
          detail: "Tanpa reset saat pindah ke PiP",
          tag: "SYNC",
        },
      ],
    },
    {
      id: "scene-a-roll-cards",
      layout: "a-roll-card",
      startFrame: 420,
      durationInFrames: 270, // 00:14 - 00:23
      videoUrl: "https://assetmcp.wacapi.com/20261227_192510.mp4",
      videoSourceStartFrame: 0,
      objectPosition: "50% 25%",
      headline: "ASET DARI MCP",
      subLabel: "ASSETMCP.WACAPI.COM",
      badgeText: "A-ROLL",
      visualCue: "workflow-steps",
      cards: [
        {
          title: "4 Klip Pembicara",
          detail: "Footage utama & cutaway tersinkron",
          tag: "VIDEO",
        },
        {
          title: "1 Referensi Layar",
          detail: "Tangkapan layar pendukung visual",
          tag: "IMAGE",
        },
      ],
    },
    {
      id: "scene-cutaway-diagram",
      layout: "cutaway-diagram",
      startFrame: 690,
      durationInFrames: 270, // 00:23 - 00:32
      videoUrl: "https://assetmcp.wacapi.com/20261227_211707.mp4",
      videoSourceStartFrame: 0,
      objectPosition: "50% 20%",
      headline: "ARSITEKTUR PIP",
      subLabel: "REFERENSI + DIAGRAM",
      badgeText: "DIAGRAM",
      visualCue: "pip-screenshot",
      screenshotUrl:
        "https://assetmcp.wacapi.com/Screenshot_20261227_212923_Google.jpg",
    },
    {
      id: "scene-climax",
      layout: "cutaway-climax",
      startFrame: 960,
      durationInFrames: 210, // 00:32 - 00:39
      videoUrl: "https://assetmcp.wacapi.com/20261227_211948.mp4",
      videoSourceStartFrame: 0,
      objectPosition: "50% 20%",
      headline: "SIAP RENDER",
      subLabel: "MAINVIDEO",
      badgeText: "KLIMAKS",
      visualCue: "climax-sticker",
    },
    {
      id: "scene-outro",
      layout: "outro-cta",
      startFrame: 1170,
      durationInFrames: 270, // 00:39 - 00:48
      videoUrl: "https://assetmcp.wacapi.com/20261227_211948.mp4",
      videoSourceStartFrame: 270,
      muteVideo: true,
      objectPosition: "50% 22%",
      headline: "CEK & RENDER",
      subLabel: "REMOTION STUDIO",
      badgeText: "OUTRO",
      visualCue: "cta-card",
      cards: [
        {
          title: "npm run typecheck",
          detail: "Pastikan tipe & timeline valid",
          tag: "STEP 1",
        },
        {
          title: "Preview MainVideo",
          detail: "Verifikasi hook, PiP, dan caption",
          tag: "STEP 2",
        },
      ],
    },
  ],
  captions: [
    {
      id: "c-1",
      startFrame: 10,
      endFrame: 110,
      words: [
        { text: "Ini", startFrame: 10, endFrame: 24 },
        { text: "cara", startFrame: 25, endFrame: 42 },
        { text: "rakit", startFrame: 43, endFrame: 62 },
        { text: "video", startFrame: 63, endFrame: 84 },
        { text: "vertikal", startFrame: 85, endFrame: 110 },
      ],
    },
    {
      id: "c-2",
      startFrame: 115,
      endFrame: 235,
      words: [
        { text: "dari", startFrame: 115, endFrame: 132 },
        { text: "aset", startFrame: 133, endFrame: 155 },
        { text: "MCP", startFrame: 156, endFrame: 185 },
        { text: "di", startFrame: 186, endFrame: 198 },
        { text: "Remotion.", startFrame: 199, endFrame: 235 },
      ],
    },
    {
      id: "c-3",
      startFrame: 248,
      endFrame: 410,
      words: [
        { text: "Cutaway", startFrame: 248, endFrame: 282 },
        { text: "hitam-merah", startFrame: 283, endFrame: 332 },
        { text: "dengan", startFrame: 333, endFrame: 358 },
        { text: "PiP", startFrame: 359, endFrame: 382 },
        { text: "bulat.", startFrame: 383, endFrame: 410 },
      ],
    },
    {
      id: "c-4",
      startFrame: 430,
      endFrame: 680,
      words: [
        { text: "Kartu", startFrame: 430, endFrame: 465 },
        { text: "putih", startFrame: 466, endFrame: 505 },
        { text: "gading", startFrame: 506, endFrame: 555 },
        { text: "menjaga", startFrame: 556, endFrame: 605 },
        { text: "kontras", startFrame: 606, endFrame: 680 },
      ],
    },
    {
      id: "c-5",
      startFrame: 700,
      endFrame: 950,
      words: [
        { text: "Audio", startFrame: 700, endFrame: 745 },
        { text: "tetap", startFrame: 746, endFrame: 790 },
        { text: "mulus", startFrame: 791, endFrame: 845 },
        { text: "saat", startFrame: 846, endFrame: 890 },
        { text: "pindah", startFrame: 891, endFrame: 950 },
      ],
    },
    {
      id: "c-6",
      startFrame: 970,
      endFrame: 1160,
      words: [
        { text: "Satu", startFrame: 970, endFrame: 1010 },
        { text: "komposisi", startFrame: 1011, endFrame: 1075 },
        { text: "MainVideo", startFrame: 1076, endFrame: 1125 },
        { text: "siap.", startFrame: 1126, endFrame: 1160 },
      ],
    },
    {
      id: "c-7",
      startFrame: 1180,
      endFrame: 1410,
      words: [
        { text: "Cek", startFrame: 1180, endFrame: 1225 },
        { text: "typecheck,", startFrame: 1226, endFrame: 1295 },
        { text: "preview", startFrame: 1296, endFrame: 1355 },
        { text: "Studio,", startFrame: 1356, endFrame: 1410 },
      ],
    },
  ],
};
