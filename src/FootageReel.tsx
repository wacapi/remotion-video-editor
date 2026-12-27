import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface FootageReelProps {
  muteClips?: boolean;
}

const FONT =
  'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

interface CaptionCue {
  startSec: number;
  endSec: number;
  text: string;
  highlight?: string;
  accent?: string;
}

// Kinetic TikTok caption bar positioned safely above bottom UI controls
const CaptionOverlay: React.FC<{ cues: CaptionCue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const active = cues.find((c) => t >= c.startSec && t <= c.endSec);
  if (!active) return null;

  const localFrame = Math.max(0, Math.round((t - active.startSec) * fps));
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const accent = active.accent ?? '#facc15';
  const parts = active.highlight
    ? active.text.split(active.highlight)
    : [active.text];

  return (
    <div
      style={{
        position: 'absolute',
        left: 56,
        right: 56,
        bottom: 240,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth: 940,
          padding: '22px 36px',
          borderRadius: 24,
          background: 'rgba(2, 6, 23, 0.82)',
          border: `2px solid ${accent}88`,
          boxShadow: '0 20px 50px rgba(0,0,0,0.55)',
          color: '#f8fafc',
          fontSize: 44,
          fontWeight: 800,
          lineHeight: 1.28,
          textAlign: 'center',
          transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px) scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
          opacity: pop,
        }}
      >
        {active.highlight && parts.length === 2 ? (
          <>
            {parts[0]}
            <span style={{ color: accent }}>{active.highlight}</span>
            {parts[1]}
          </>
        ) : (
          active.text
        )}
      </div>
    </div>
  );
};

// Reusable floating popup card synced to spoken phrase
const FloatingCard: React.FC<{
  startSec: number;
  endSec: number;
  top?: number;
  borderColor?: string;
  children: React.ReactNode;
}> = ({ startSec, endSec, top = 140, borderColor = '#38bdf8', children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startF = Math.round(startSec * fps);
  const endF = Math.round(endSec * fps);
  if (frame < startF || frame > endF) return null;

  const enter = spring({
    frame: frame - startF,
    fps,
    config: { damping: 13, stiffness: 150 },
  });
  const exit = interpolate(frame, [endF - 10, endF], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 56,
        right: 56,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: enter * exit,
        transform: `translateY(${interpolate(enter, [0, 1], [-36, 0])}px) scale(${interpolate(enter, [0, 1], [0.88, 1])})`,
      }}
    >
      <div
        style={{
          padding: '22px 34px',
          borderRadius: 24,
          background: 'rgba(15, 23, 42, 0.88)',
          border: `2px solid ${borderColor}`,
          boxShadow: `0 18px 50px rgba(0, 0, 0, 0.5)`,
          color: '#f8fafc',
          textAlign: 'center',
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Wrapper with Ken Burns motion zoom/pan + crisp cut flash
const MotionClip: React.FC<{
  file: string;
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
  mute?: boolean;
  children?: React.ReactNode;
}> = ({
  file,
  durationInFrames,
  zoomFrom = 1.0,
  zoomTo = 1.07,
  panX = 0,
  mute = false,
  children,
}) => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const translateX = interpolate(frame, [0, durationInFrames], [0, panX], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle transition punch at start & fade at end
  const flashOpacity = interpolate(frame, [0, 6], [0.28, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const clipFadeOut = interpolate(
    frame,
    [durationInFrames - 6, durationInFrames],
    [1, 0.15],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#020617',
        overflow: 'hidden',
        fontFamily: FONT,
        opacity: clipFadeOut,
      }}
    >
      <AbsoluteFill
        style={{
          transform: `scale(${scale}) translateX(${translateX}px)`,
        }}
      >
        <OffthreadVideo
          src={staticFile(`footage/${file}`)}
          muted={mute}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </AbsoluteFill>

      {/* Top & bottom readability vignettes */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(2,6,23,0.62) 0%, transparent 26%, transparent 62%, rgba(2,6,23,0.82) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Quick white punch flash on clip transition */}
      <AbsoluteFill
        style={{
          backgroundColor: '#ffffff',
          opacity: flashOpacity,
          pointerEvents: 'none',
        }}
      />

      {children}
    </AbsoluteFill>
  );
};

// TikTok-style sleek top progress bar
const TopProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div
      style={{
        position: 'absolute',
        top: 52,
        left: 44,
        right: 44,
        height: 8,
        borderRadius: 999,
        background: 'rgba(255, 255, 255, 0.25)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${(frame / durationInFrames) * 100}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #38bdf8, #a78bfa, #facc15)',
        }}
      />
    </div>
  );
};

const PulsingStarCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < 3.6 || t > 9.4) return null;

  const pop = spring({
    frame: frame - Math.round(3.6 * fps),
    fps,
    config: { damping: 10, stiffness: 160 },
  });
  const pulse = 1 + Math.sin(frame / 6) * 0.05;

  return (
    <div
      style={{
        position: 'absolute',
        top: 155,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          padding: '28px 64px',
          borderRadius: 999,
          background: 'linear-gradient(90deg, #eab308, #f59e0b)',
          color: '#0f172a',
          fontSize: 54,
          fontWeight: 900,
          transform: `scale(${interpolate(pop, [0, 1], [0.65, 1]) * pulse})`,
          boxShadow: '0 22px 70px rgba(250, 204, 21, 0.55)',
        }}
      >
        ★ STAR REPO
      </div>
    </div>
  );
};

export const FootageReel: React.FC<FootageReelProps> = ({
  muteClips = false,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#020617', fontFamily: FONT }}>
      {/* CLIP 1 (0.0s – 14.6s | 438f) — Hook: Tanpa After Effects */}
      <Sequence from={0} durationInFrames={438}>
        <MotionClip
          file="20261227_192338.mp4"
          durationInFrames={438}
          zoomFrom={1.0}
          zoomTo={1.08}
          panX={-12}
          mute={muteClips}
        >
          <FloatingCard startSec={0.2} endSec={5.6} borderColor="#f87171">
            <div style={{ fontSize: 28, color: '#f87171', fontWeight: 800 }}>
              MOTION VIDEO KEREN
            </div>
            <div
              style={{
                fontSize: 46,
                fontWeight: 900,
                marginTop: 8,
                textDecoration: 'line-through',
                textDecorationColor: '#ef4444',
                textDecorationThickness: 6,
              }}
            >
              After Effects
            </div>
          </FloatingCard>

          <FloatingCard startSec={5.9} endSec={10.7} borderColor="#fb923c">
            <div style={{ fontSize: 36, fontWeight: 800 }}>
              ✕ Render berjam-jam
            </div>
            <div style={{ fontSize: 36, fontWeight: 800, marginTop: 10 }}>
              ✕ Laptop panas
            </div>
          </FloatingCard>

          <FloatingCard startSec={10.9} endSec={14.4} borderColor="#38bdf8">
            <div style={{ fontSize: 42, fontWeight: 900, color: '#38bdf8' }}>
              💬 Chat + 1 Klik Tombol
            </div>
          </FloatingCard>

          <CaptionOverlay
            cues={[
              {
                startSec: 0.15,
                endSec: 5.65,
                text: 'Bikin motion video keren tanpa buka After Effects!',
                highlight: 'tanpa buka After Effects!',
                accent: '#f87171',
              },
              {
                startSec: 5.9,
                endSec: 10.7,
                text: 'Tanpa nunggu render berjam-jam & tanpa bikin laptop panas.',
                highlight: 'laptop panas',
                accent: '#fb923c',
              },
              {
                startSec: 10.95,
                endSec: 14.3,
                text: 'Sekarang cukup lewat chat & klik satu tombol aja!',
                highlight: 'satu tombol aja!',
                accent: '#38bdf8',
              },
            ]}
          />
        </MotionClip>
      </Sequence>

      {/* CLIP 2 (14.6s – 29.6s | 450f) — 3 Alat Rahasia */}
      <Sequence from={438} durationInFrames={450}>
        <MotionClip
          file="20261227_192510.mp4"
          durationInFrames={450}
          zoomFrom={1.07}
          zoomTo={1.0}
          panX={12}
          mute={muteClips}
        >
          <FloatingCard startSec={0.1} endSec={3.1} borderColor="#a78bfa">
            <div style={{ fontSize: 42, fontWeight: 900, color: '#c4b5fd' }}>
              3 ALAT UTAMA
            </div>
          </FloatingCard>

          <FloatingCard startSec={3.3} endSec={6.9} borderColor="#38bdf8">
            <div style={{ fontSize: 28, color: '#38bdf8', fontWeight: 800 }}>
              01 / 03
            </div>
            <div style={{ fontSize: 46, fontWeight: 900, marginTop: 6 }}>
              Gemini + GitHub MCP
            </div>
          </FloatingCard>

          <FloatingCard startSec={7.1} endSec={10.3} borderColor="#818cf8">
            <div style={{ fontSize: 28, color: '#818cf8', fontWeight: 800 }}>
              02 / 03
            </div>
            <div style={{ fontSize: 46, fontWeight: 900, marginTop: 6 }}>
              Remotion (React Video)
            </div>
          </FloatingCard>

          <FloatingCard startSec={10.5} endSec={14.7} borderColor="#4ade80">
            <div style={{ fontSize: 28, color: '#4ade80', fontWeight: 800 }}>
              03 / 03
            </div>
            <div style={{ fontSize: 46, fontWeight: 900, marginTop: 6 }}>
              GitHub Actions (Cloud)
            </div>
          </FloatingCard>

          <CaptionOverlay
            cues={[
              {
                startSec: 0.05,
                endSec: 3.15,
                text: 'Rahasianya: kombinasi 3 alat ini!',
                highlight: '3 alat ini!',
                accent: '#c084fc',
              },
              {
                startSec: 3.35,
                endSec: 6.85,
                text: 'Pertama, Gemini yang terhubung ke GitHub MCP.',
                highlight: 'Gemini + GitHub MCP',
                accent: '#38bdf8',
              },
              {
                startSec: 7.15,
                endSec: 10.35,
                text: 'Kedua, ada Remotion di dalam repository GitHub.',
                highlight: 'Remotion',
                accent: '#818cf8',
              },
              {
                startSec: 10.5,
                endSec: 14.7,
                text: 'Ketiga, GitHub Actions untuk render di cloud!',
                highlight: 'render di cloud!',
                accent: '#4ade80',
              },
            ]}
          />
        </MotionClip>
      </Sequence>

      {/* CLIP 3 (29.6s – 43.9s | 429f) — Langkah 1: Gemini bikin repo */}
      <Sequence from={888} durationInFrames={429}>
        <MotionClip
          file="20261227_211707.mp4"
          durationInFrames={429}
          zoomFrom={1.0}
          zoomTo={1.08}
          panX={-10}
          mute={muteClips}
        >
          <FloatingCard startSec={0.3} endSec={4.2} borderColor="#38bdf8">
            <div style={{ fontSize: 26, color: '#38bdf8', fontWeight: 800 }}>
              LANGKAH 1
            </div>
            <div style={{ fontSize: 38, fontWeight: 800, marginTop: 6 }}>
              “Buat repo Remotion...”
            </div>
          </FloatingCard>

          <FloatingCard startSec={4.4} endSec={11.2} borderColor="#22c55e">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                justifyContent: 'center',
              }}
            >
              <span style={{ fontSize: 32, fontWeight: 900 }}>
                wacapi/remotion-video-editor
              </span>
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: '#4ade80',
                  border: '1px solid #22c55e',
                  padding: '4px 14px',
                  borderRadius: 999,
                }}
              >
                Public
              </span>
            </div>
            <div
              style={{
                fontSize: 26,
                color: '#cbd5e1',
                marginTop: 12,
                fontFamily: 'ui-monospace, SFMono-Regular, monospace',
              }}
            >
              ✓ package.json  •  ✓ src/Root.tsx
            </div>
          </FloatingCard>

          <FloatingCard startSec={11.4} endSec={14.0} borderColor="#4ade80">
            <div style={{ fontSize: 42, fontWeight: 900, color: '#4ade80' }}>
              ✓ Siap Langsung Render
            </div>
          </FloatingCard>

          <CaptionOverlay
            cues={[
              {
                startSec: 0.35,
                endSec: 4.2,
                text: 'Langkah pertama, cukup kasih instruksi lewat Gemini.',
                highlight: 'instruksi lewat Gemini',
                accent: '#38bdf8',
              },
              {
                startSec: 4.35,
                endSec: 11.2,
                text: 'Dengan GitHub Custom MCP, Gemini langsung bikin public repo lengkap.',
                highlight: 'public repo lengkap',
                accent: '#4ade80',
              },
              {
                startSec: 11.45,
                endSec: 14.0,
                text: 'Struktur Remotion-nya udah siap dirender!',
                highlight: 'siap dirender!',
                accent: '#facc15',
              },
            ]}
          />
        </MotionClip>
      </Sequence>

      {/* CLIP 4 (43.9s – 55.2s | 339f) — Trigger Star di GitHub Action */}
      <Sequence from={1317} durationInFrames={339}>
        <MotionClip
          file="20261227_211948.mp4"
          durationInFrames={339}
          zoomFrom={1.06}
          zoomTo={1.0}
          panX={10}
          mute={muteClips}
        >
          <FloatingCard startSec={0.0} endSec={3.5} borderColor="#818cf8">
            <div style={{ fontSize: 40, fontWeight: 900, color: '#a5b4fc' }}>
              ⚡ Trigger: GitHub Actions
            </div>
          </FloatingCard>

          <PulsingStarCard />

          <FloatingCard startSec={9.5} endSec={11.2} borderColor="#38bdf8">
            <div style={{ fontSize: 30, fontWeight: 800, color: '#38bdf8' }}>
              github.com/wacapi/remotion-video-editor
            </div>
          </FloatingCard>

          <CaptionOverlay
            cues={[
              {
                startSec: 0.0,
                endSec: 3.65,
                text: 'Untuk rendernya, saya kasih trigger di GitHub Actions.',
                highlight: 'GitHub Actions',
                accent: '#818cf8',
              },
              {
                startSec: 3.85,
                endSec: 8.95,
                text: 'Cukup kasih BINTANG di repo, videonya langsung ter-render!',
                highlight: 'BINTANG di repo',
                accent: '#facc15',
              },
              {
                startSec: 9.5,
                endSec: 11.1,
                text: 'Sesimpel itu! Selamat mencoba 🚀',
                highlight: 'Sesimpel itu!',
                accent: '#4ade80',
              },
            ]}
          />
        </MotionClip>
      </Sequence>

      <TopProgressBar />
    </AbsoluteFill>
  );
};
