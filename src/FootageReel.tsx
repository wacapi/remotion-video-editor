import React from 'react';
import {
  AbsoluteFill,
  Img,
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
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

type PipMode =
  | 'full'
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center';

interface PipKeyframe {
  startFrame: number;
  mode: PipMode;
  accent?: string;
}

interface CaptionCue {
  startSec: number;
  endSec: number;
  text: string;
  highlight?: string;
  accent?: string;
}

const PIP_RECTS: Record<
  PipMode,
  { left: number; top: number; width: number; height: number; radius: number }
> = {
  full: { left: 0, top: 0, width: 1080, height: 1920, radius: 0 },
  'top-right': { left: 734, top: 104, width: 290, height: 290, radius: 40 },
  'top-left': { left: 56, top: 104, width: 290, height: 290, radius: 40 },
  'bottom-right': {
    left: 734,
    top: 1090,
    width: 290,
    height: 290,
    radius: 40,
  },
  'bottom-left': {
    left: 56,
    top: 1090,
    width: 290,
    height: 290,
    radius: 40,
  },
  'bottom-center': {
    left: 385,
    top: 1080,
    width: 310,
    height: 310,
    radius: 44,
  },
};

// Background dark tech canvas visible whenever speaker video shrinks into PiP box
const CanvasBackground: React.FC<{ accent?: string }> = ({
  accent = '#38bdf8',
}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 50% 34%, ${accent}2a 0%, #090e21 55%, #020617 100%)`,
      zIndex: 0,
    }}
  >
    <AbsoluteFill
      style={{
        backgroundImage:
          'linear-gradient(rgba(148,163,184,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.07) 1px, transparent 1px)',
        backgroundSize: '64px 64px',
      }}
    />
  </AbsoluteFill>
);

// Speaker video smoothly transitions between full-screen A-roll and rounded-square PiP box
const SpeakerVideoLayer: React.FC<{
  file: string;
  durationInFrames: number;
  keyframes: PipKeyframe[];
  mute?: boolean;
}> = ({ file, durationInFrames, keyframes, mute = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Determine current and previous keyframe for smooth spring morphing
  let currIdx = 0;
  for (let i = 0; i < keyframes.length; i++) {
    if (frame >= keyframes[i].startFrame) currIdx = i;
  }
  const curr = keyframes[currIdx];
  const prev = keyframes[Math.max(0, currIdx - 1)];

  const progress =
    currIdx === 0
      ? 1
      : spring({
          frame: frame - curr.startFrame,
          fps,
          config: { damping: 16, stiffness: 150, mass: 0.9 },
        });

  const fromR = PIP_RECTS[prev.mode];
  const toR = PIP_RECTS[curr.mode];

  const left = interpolate(progress, [0, 1], [fromR.left, toR.left]);
  const top = interpolate(progress, [0, 1], [fromR.top, toR.top]);
  const width = interpolate(progress, [0, 1], [fromR.width, toR.width]);
  const height = interpolate(progress, [0, 1], [fromR.height, toR.height]);
  const radius = interpolate(progress, [0, 1], [fromR.radius, toR.radius]);

  const isFullNow = curr.mode === 'full';
  const wasFull = prev.mode === 'full';
  const borderOpacity = isFullNow
    ? interpolate(progress, [0, 1], [wasFull ? 0 : 1, 0])
    : interpolate(progress, [0, 1], [wasFull ? 0 : 1, 1]);

  const accent = curr.accent ?? '#38bdf8';

  const subtleZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        borderRadius: radius,
        overflow: 'hidden',
        zIndex: isFullNow && progress > 0.5 ? 2 : 26,
        border:
          borderOpacity > 0.02 ? `5px solid ${accent}` : '0px solid transparent',
        boxShadow:
          borderOpacity > 0.02
            ? `0 24px 60px rgba(0,0,0,0.65), 0 0 36px ${accent}44`
            : 'none',
        backgroundColor: '#020617',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `scale(${isFullNow ? subtleZoom : 1.02})`,
        }}
      >
        <OffthreadVideo
          src={staticFile(`footage/${file}`)}
          muted={mute}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 25%',
          }}
        />
      </div>
      {/* Subtle readability gradient only while full-screen */}
      {isFullNow ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(2,6,23,0.42) 0%, transparent 25%, transparent 65%, rgba(2,6,23,0.78) 100%)',
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </div>
  );
};

// Kinetic TikTok caption bar positioned cleanly in the bottom safe zone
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
    config: { damping: 14, stiffness: 185 },
  });

  const accent = active.accent ?? '#facc15';
  const parts = active.highlight
    ? active.text.split(active.highlight)
    : [active.text];

  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        right: 52,
        bottom: 200,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 35,
      }}
    >
      <div
        style={{
          maxWidth: 940,
          padding: '22px 34px',
          borderRadius: 24,
          background: 'rgba(2, 6, 23, 0.88)',
          border: `2px solid ${accent}99`,
          boxShadow: '0 20px 50px rgba(0,0,0,0.55)',
          color: '#f8fafc',
          fontSize: 42,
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

const TopBadge: React.FC<{ text: string; color?: string }> = ({
  text,
  color = '#38bdf8',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  return (
    <div
      style={{
        position: 'absolute',
        top: 108,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 30,
        pointerEvents: 'none',
        opacity: pop,
        transform: `translateY(${interpolate(pop, [0, 1], [-22, 0])}px)`,
      }}
    >
      <div
        style={{
          padding: '14px 34px',
          borderRadius: 999,
          background: 'rgba(15, 23, 42, 0.9)',
          border: `2px solid ${color}`,
          color: '#f8fafc',
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: '0.03em',
          boxShadow: '0 14px 40px rgba(0,0,0,0.45)',
        }}
      >
        {text}
      </div>
    </div>
  );
};

// Hero stage container for motion graphics above/beside the PiP speaker box
const MotionStage: React.FC<{
  top?: number;
  bottom?: number;
  children: React.ReactNode;
}> = ({ top = 120, bottom = 520, children }) => (
  <div
    style={{
      position: 'absolute',
      top,
      bottom,
      left: 56,
      right: 56,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 12,
      fontFamily: FONT,
      color: '#f8fafc',
    }}
  >
    {children}
  </div>
);

// ---------- MOTION GRAPHIC SCENES ----------

const NoAfterEffectsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 140 } });
  const slashProgress = interpolate(frame, [10, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <MotionStage top={160} bottom={560}>
      <div
        style={{
          position: 'relative',
          width: 300,
          height: 300,
          borderRadius: 60,
          background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
          border: '6px solid #818cf8',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          transform: `scale(${interpolate(pop, [0, 1], [0.72, 1])})`,
          boxShadow: '0 30px 90px rgba(99,102,241,0.45)',
        }}
      >
        <div style={{ fontSize: 138, fontWeight: 900, color: '#c7d2fe' }}>
          Ae
        </div>
        <svg
          width="340"
          height="340"
          viewBox="0 0 340 340"
          style={{ position: 'absolute' }}
        >
          <line
            x1="32"
            y1="32"
            x2={32 + 276 * slashProgress}
            y2={32 + 276 * slashProgress}
            stroke="#ef4444"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <circle
            cx="170"
            cy="170"
            r="148"
            fill="none"
            stroke="#ef4444"
            strokeWidth="16"
            strokeDasharray={930}
            strokeDashoffset={930 * (1 - slashProgress)}
          />
        </svg>
      </div>
      <div
        style={{
          marginTop: 52,
          fontSize: 56,
          fontWeight: 900,
          color: '#f87171',
          letterSpacing: '0.02em',
          opacity: slashProgress,
        }}
      >
        NO AFTER EFFECTS
      </div>
    </MotionStage>
  );
};

const NoOverheatScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isCloudPhase = frame > 72;
  const shake = isCloudPhase ? 0 : Math.sin(frame * 1.3) * 6;
  const switchPop = spring({
    frame: Math.max(0, frame - 72),
    fps,
    config: { damping: 12, stiffness: 130 },
  });

  return (
    <MotionStage top={160} bottom={560}>
      {!isCloudPhase ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `translateX(${shake}px)`,
          }}
        >
          <svg width="340" height="250" viewBox="0 0 320 240">
            <rect
              x="44"
              y="26"
              width="232"
              height="148"
              rx="18"
              fill="#1e293b"
              stroke="#fb923c"
              strokeWidth="8"
            />
            <rect x="64" y="48" width="192" height="104" rx="8" fill="#7c2d12" />
            <rect
              x="84"
              y="88"
              width="152"
              height="24"
              rx="12"
              fill="#431407"
            />
            <rect
              x="84"
              y="88"
              width={interpolate(frame, [0, 65], [30, 152], {
                extrapolateRight: 'clamp',
              })}
              height="24"
              rx="12"
              fill="#ef4444"
            />
            <path d="M16 190 L304 190 L282 216 L38 216 Z" fill="#475569" />
          </svg>
          <div
            style={{
              marginTop: 42,
              fontSize: 50,
              fontWeight: 900,
              color: '#fb923c',
              textAlign: 'center',
            }}
          >
            Render Berat • Laptop Panas
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `scale(${interpolate(switchPop, [0, 1], [0.72, 1])})`,
          }}
        >
          <svg width="340" height="230" viewBox="0 0 320 220">
            <path
              d="M90 170 H238 A48 48 0 0 0 244 74 A68 68 0 0 0 118 56 A52 52 0 0 0 90 170 Z"
              fill="#0c4a6e"
              stroke="#38bdf8"
              strokeWidth="10"
            />
            <path
              d="M128 118 L152 142 L198 92"
              fill="none"
              stroke="#4ade80"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div
            style={{
              marginTop: 40,
              fontSize: 50,
              fontWeight: 900,
              color: '#38bdf8',
              textAlign: 'center',
            }}
          >
            Pindah ke Cloud • Adem
          </div>
        </div>
      )}
    </MotionStage>
  );
};

const GeminiMcpScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const dotX = interpolate(frame % 45, [0, 44], [0, 1]);

  return (
    <MotionStage top={160} bottom={560}>
      <div
        style={{
          fontSize: 30,
          color: '#38bdf8',
          fontWeight: 800,
          marginBottom: 42,
        }}
      >
        ALAT 01 / 03
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
        }}
      >
        <div
          style={{
            width: 270,
            padding: '38px 20px',
            borderRadius: 32,
            background: 'rgba(15, 23, 42, 0.92)',
            border: '3px solid #38bdf8',
            textAlign: 'center',
          }}
        >
          <svg width="88" height="88" viewBox="0 0 100 100">
            <path
              d="M50 8 C54 34, 66 46, 92 50 C66 54, 54 66, 50 92 C46 66, 34 54, 8 50 C34 46, 46 34, 50 8 Z"
              fill="#38bdf8"
            />
          </svg>
          <div style={{ fontSize: 38, fontWeight: 900, marginTop: 14 }}>
            Gemini
          </div>
        </div>

        <svg width="110" height="40" viewBox="0 0 110 40">
          <line
            x1="4"
            y1="20"
            x2="106"
            y2="20"
            stroke="#64748b"
            strokeWidth="6"
            strokeDasharray="10 10"
          />
          <circle cx={10 + 90 * dotX} cy="20" r="10" fill="#facc15" />
        </svg>

        <div
          style={{
            width: 270,
            padding: '38px 20px',
            borderRadius: 32,
            background: 'rgba(15, 23, 42, 0.92)',
            border: '3px solid #a78bfa',
            textAlign: 'center',
          }}
        >
          <svg width="88" height="88" viewBox="0 0 100 100">
            <rect
              x="16"
              y="16"
              width="68"
              height="68"
              rx="18"
              fill="none"
              stroke="#a78bfa"
              strokeWidth="8"
            />
            <circle cx="50" cy="50" r="14" fill="#c4b5fd" />
          </svg>
          <div style={{ fontSize: 34, fontWeight: 900, marginTop: 14 }}>
            GitHub MCP
          </div>
        </div>
      </div>
      <div
        style={{
          marginTop: 44,
          fontSize: 34,
          color: '#cbd5e1',
          fontWeight: 600,
        }}
      >
        Asisten AI langsung tulis & push kode
      </div>
    </MotionStage>
  );
};

const RemotionTimelineScene: React.FC = () => {
  const frame = useCurrentFrame();
  const playhead = interpolate(frame, [0, 100], [40, 680], {
    extrapolateRight: 'clamp',
  });

  return (
    <MotionStage top={160} bottom={560}>
      <div
        style={{
          fontSize: 30,
          color: '#a5b4fc',
          fontWeight: 800,
          marginBottom: 28,
        }}
      >
        ALAT 02 / 03
      </div>
      <div style={{ fontSize: 66, fontWeight: 900, marginBottom: 42 }}>
        Remotion
      </div>
      <div
        style={{
          position: 'relative',
          width: 780,
          padding: 36,
          borderRadius: 28,
          background: '#0f172a',
          border: '2px solid #6366f1',
          boxShadow: '0 24px 70px rgba(99,102,241,0.3)',
        }}
      >
        {[
          { label: 'VIDEO', w: '92%', color: '#38bdf8', left: '0%' },
          { label: 'MOTION', w: '68%', color: '#a78bfa', left: '16%' },
          { label: 'AUDIO', w: '88%', color: '#4ade80', left: '4%' },
        ].map((track) => (
          <div key={track.label} style={{ marginBottom: 22 }}>
            <div
              style={{
                fontSize: 20,
                color: '#94a3b8',
                marginBottom: 8,
                fontFamily: MONO,
              }}
            >
              {track.label}
            </div>
            <div
              style={{
                width: '100%',
                height: 44,
                borderRadius: 12,
                background: '#1e293b',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: track.left,
                  width: track.w,
                  height: '100%',
                  borderRadius: 12,
                  background: track.color,
                  opacity: 0.85,
                }}
              />
            </div>
          </div>
        ))}
        <div
          style={{
            position: 'absolute',
            top: 18,
            bottom: 18,
            left: playhead,
            width: 5,
            background: '#facc15',
            borderRadius: 99,
          }}
        />
      </div>
      <div
        style={{
          marginTop: 38,
          fontSize: 32,
          color: '#cbd5e1',
          fontFamily: MONO,
        }}
      >
        React + TypeScript → MP4
      </div>
    </MotionStage>
  );
};

const CloudActionsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const angle = frame * 4;
  const done = frame > 90;

  return (
    <MotionStage top={160} bottom={560}>
      <div
        style={{
          fontSize: 30,
          color: '#4ade80',
          fontWeight: 800,
          marginBottom: 30,
        }}
      >
        ALAT 03 / 03
      </div>
      <svg width="260" height="260" viewBox="0 0 260 260">
        <circle
          cx="130"
          cy="130"
          r="102"
          fill="rgba(22,163,74,0.14)"
          stroke={done ? '#4ade80' : '#38bdf8'}
          strokeWidth="10"
        />
        <g transform={`translate(130 130) rotate(${angle})`}>
          {Array.from({ length: 8 }).map((_, i) => (
            <rect
              key={i}
              x="-12"
              y="-68"
              width="24"
              height="24"
              rx="4"
              fill={done ? '#4ade80' : '#38bdf8'}
              transform={`rotate(${i * 45})`}
            />
          ))}
          <circle
            r="44"
            fill="#0f172a"
            stroke={done ? '#4ade80' : '#38bdf8'}
            strokeWidth="10"
          />
          <circle r="16" fill={done ? '#4ade80' : '#38bdf8'} />
        </g>
      </svg>
      <div style={{ fontSize: 56, fontWeight: 900, marginTop: 36 }}>
        GitHub Actions
      </div>
      <div
        style={{
          marginTop: 28,
          padding: '16px 38px',
          borderRadius: 999,
          background: done ? 'rgba(34,197,94,0.2)' : 'rgba(56,189,248,0.2)',
          border: `2px solid ${done ? '#4ade80' : '#38bdf8'}`,
          fontSize: 34,
          fontWeight: 800,
          color: done ? '#4ade80' : '#38bdf8',
        }}
      >
        {done ? '✓ Render Selesai di Cloud' : '⟳ Rendering ubuntu-latest...'}
      </div>
    </MotionStage>
  );
};

// Clip 3 Beat 1: Showcase user's uploaded Dropbox screenshot image in a sleek phone mockup!
const ScreenshotPromptScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const zoom = interpolate(frame, [0, 126], [1.0, 1.05], {
    extrapolateRight: 'clamp',
  });

  return (
    <MotionStage top={100} bottom={520}>
      <div
        style={{
          marginBottom: 24,
          padding: '12px 28px',
          borderRadius: 999,
          background: 'rgba(15, 23, 42, 0.92)',
          border: '2px solid #38bdf8',
          fontSize: 28,
          fontWeight: 800,
          color: '#38bdf8',
        }}
      >
        LANGKAH 1 • PROMPT KE GEMINI
      </div>

      <div
        style={{
          width: 600,
          height: 1020,
          borderRadius: 42,
          overflow: 'hidden',
          border: '6px solid #38bdf8',
          boxShadow: '0 30px 90px rgba(56,189,248,0.28)',
          backgroundColor: '#0f172a',
          transform: `scale(${interpolate(pop, [0, 1], [0.86, 1])})`,
        }}
      >
        <Img
          src={staticFile('footage/Screenshot_20261227_212923_Google.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            transform: `scale(${zoom})`,
          }}
        />
      </div>
    </MotionStage>
  );
};

// Clip 3 Beat 2: GitHub Repo Mockup (speaker PiP docks top-right!)
const RepoMockupScene: React.FC = () => {
  const frame = useCurrentFrame();
  const files = [
    'package.json',
    'src/Root.tsx',
    'src/FootageReel.tsx',
    '.github/workflows/render-on-star.yml',
  ];

  return (
    <MotionStage top={430} bottom={420}>
      <div
        style={{
          width: 900,
          padding: 46,
          borderRadius: 30,
          background: '#0f172a',
          border: '2px solid #22c55e',
          boxShadow: '0 26px 80px rgba(34,197,94,0.22)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 34,
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 900, color: '#38bdf8' }}>
            Remotion Repository
          </div>
          <div
            style={{
              padding: '8px 22px',
              borderRadius: 999,
              border: '2px solid #22c55e',
              color: '#4ade80',
              fontSize: 24,
              fontWeight: 800,
            }}
          >
            Public
          </div>
        </div>
        {files.map((f, i) => {
          const op = interpolate(frame, [10 + i * 24, 24 + i * 24], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <div
              key={f}
              style={{
                padding: '22px 26px',
                borderRadius: 16,
                background: '#1e293b',
                marginBottom: 16,
                fontFamily: MONO,
                fontSize: 29,
                color: '#e2e8f0',
                opacity: op,
                transform: `translateX(${interpolate(op, [0, 1], [-28, 0])}px)`,
              }}
            >
              <span style={{ color: '#4ade80', marginRight: 16 }}>✓</span>
              {f}
            </div>
          );
        })}
      </div>
    </MotionStage>
  );
};

// Clip 4 Beat 2: Animated Star Click -> MP4 Release (NO repo link text!)
const StarClickScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clicked = frame >= 36;
  const clickScale = clicked
    ? spring({ frame: frame - 36, fps, config: { damping: 9, stiffness: 180 } })
    : 1;
  const cursorX = interpolate(frame, [0, 32], [220, 48], {
    extrapolateRight: 'clamp',
  });
  const cursorY = interpolate(frame, [0, 32], [180, 34], {
    extrapolateRight: 'clamp',
  });
  const releaseReady = frame >= 95;
  const barPct = interpolate(frame, [42, 95], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <MotionStage top={170} bottom={560}>
      <div style={{ position: 'relative', marginBottom: 46 }}>
        {clicked
          ? Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              const d = interpolate(frame, [36, 68], [0, 190], {
                extrapolateRight: 'clamp',
              });
              const op = interpolate(frame, [36, 70], [1, 0], {
                extrapolateRight: 'clamp',
              });
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: i % 2 === 0 ? '#facc15' : '#38bdf8',
                    opacity: op,
                    transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px)`,
                  }}
                />
              );
            })
          : null}

        <div
          style={{
            padding: '34px 72px',
            borderRadius: 999,
            background: clicked
              ? 'linear-gradient(90deg, #eab308, #f59e0b)'
              : '#1e293b',
            color: clicked ? '#0f172a' : '#f8fafc',
            border: `4px solid ${clicked ? '#fde047' : '#64748b'}`,
            fontSize: 58,
            fontWeight: 900,
            transform: `scale(${clicked ? interpolate(clickScale, [0, 1], [0.88, 1.05]) : 1})`,
            boxShadow: clicked
              ? '0 24px 80px rgba(250,204,21,0.5)'
              : '0 16px 40px rgba(0,0,0,0.45)',
          }}
        >
          {clicked ? '★ Starred' : '☆ Star'}
        </div>

        {!clicked ? (
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            style={{
              position: 'absolute',
              right: -cursorX + 90,
              bottom: -cursorY + 30,
            }}
          >
            <path
              d="M4 2 L20 12 L13 13.5 L16.5 21 L13.5 22.2 L10 14.8 L4 19 Z"
              fill="#f8fafc"
              stroke="#020617"
              strokeWidth="1.5"
            />
          </svg>
        ) : null}
      </div>

      {clicked ? (
        <div
          style={{
            width: 780,
            padding: 36,
            borderRadius: 26,
            background: 'rgba(15,23,42,0.92)',
            border: `2px solid ${releaseReady ? '#4ade80' : '#38bdf8'}`,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 36,
              fontWeight: 900,
              color: releaseReady ? '#4ade80' : '#38bdf8',
              marginBottom: 20,
            }}
          >
            {releaseReady
              ? '✓ video.mp4 Ready di Releases!'
              : 'Rendering video.mp4...'}
          </div>
          <div
            style={{
              width: '100%',
              height: 18,
              borderRadius: 999,
              background: '#1e293b',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${barPct}%`,
                height: '100%',
                background: releaseReady
                  ? '#4ade80'
                  : 'linear-gradient(90deg, #38bdf8, #a78bfa)',
              }}
            />
          </div>
        </div>
      ) : null}
    </MotionStage>
  );
};

// ---------- MAIN COMPOSITION (55.2s / 1656f @ 30fps) ----------

export const FootageReel: React.FC<FootageReelProps> = ({
  muteClips = false,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#020617', fontFamily: FONT }}>
      {/* CLIP 1 (0.0–14.6s | 438f) — Hook */}
      <Sequence from={0} durationInFrames={438}>
        <AbsoluteFill>
          <CanvasBackground accent="#38bdf8" />

          <SpeakerVideoLayer
            file="20261227_192338.mp4"
            durationInFrames={438}
            mute={muteClips}
            keyframes={[
              { startFrame: 0, mode: 'full', accent: '#38bdf8' },
              { startFrame: 84, mode: 'bottom-right', accent: '#f87171' },
              { startFrame: 168, mode: 'bottom-left', accent: '#fb923c' },
              { startFrame: 321, mode: 'full', accent: '#4ade80' },
            ]}
          />

          <Sequence from={0} durationInFrames={84}>
            <TopBadge text="MOTION VIDEO TANPA RIBET" color="#38bdf8" />
          </Sequence>
          <Sequence from={84} durationInFrames={84}>
            <NoAfterEffectsScene />
          </Sequence>
          <Sequence from={168} durationInFrames={153}>
            <NoOverheatScene />
          </Sequence>
          <Sequence from={321} durationInFrames={117}>
            <TopBadge text="💬 Chat + 1 Klik Tombol" color="#4ade80" />
          </Sequence>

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
                text: 'Tanpa nunggu render berjam-jam & tanpa laptop panas.',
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
        </AbsoluteFill>
      </Sequence>

      {/* CLIP 2 (14.6–29.6s | 450f) — 3 Alat Utama */}
      <Sequence from={438} durationInFrames={450}>
        <AbsoluteFill>
          <CanvasBackground accent="#a78bfa" />

          <SpeakerVideoLayer
            file="20261227_192510.mp4"
            durationInFrames={450}
            mute={muteClips}
            keyframes={[
              { startFrame: 0, mode: 'full', accent: '#a78bfa' },
              { startFrame: 93, mode: 'bottom-center', accent: '#38bdf8' },
              { startFrame: 204, mode: 'bottom-right', accent: '#818cf8' },
              { startFrame: 309, mode: 'bottom-left', accent: '#4ade80' },
            ]}
          />

          <Sequence from={0} durationInFrames={93}>
            <TopBadge text="3 ALAT UTAMA" color="#a78bfa" />
          </Sequence>
          <Sequence from={93} durationInFrames={111}>
            <GeminiMcpScene />
          </Sequence>
          <Sequence from={204} durationInFrames={105}>
            <RemotionTimelineScene />
          </Sequence>
          <Sequence from={309} durationInFrames={141}>
            <CloudActionsScene />
          </Sequence>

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
                text: 'Pertama, Gemini terhubung ke GitHub MCP.',
                highlight: 'Gemini',
                accent: '#38bdf8',
              },
              {
                startSec: 7.15,
                endSec: 10.35,
                text: 'Kedua, Remotion di dalam repository GitHub.',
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
        </AbsoluteFill>
      </Sequence>

      {/* CLIP 3 (29.6–43.9s | 429f) — Screenshot Gemini + Repo Mockup */}
      <Sequence from={888} durationInFrames={429}>
        <AbsoluteFill>
          <CanvasBackground accent="#22c55e" />

          <SpeakerVideoLayer
            file="20261227_211707.mp4"
            durationInFrames={429}
            mute={muteClips}
            keyframes={[
              { startFrame: 0, mode: 'bottom-right', accent: '#38bdf8' },
              { startFrame: 126, mode: 'top-right', accent: '#22c55e' },
              { startFrame: 336, mode: 'full', accent: '#4ade80' },
            ]}
          />

          <Sequence from={0} durationInFrames={126}>
            <ScreenshotPromptScene />
          </Sequence>
          <Sequence from={126} durationInFrames={210}>
            <RepoMockupScene />
          </Sequence>
          <Sequence from={336} durationInFrames={93}>
            <TopBadge text="✓ SIAP LANGSUNG RENDER" color="#4ade80" />
          </Sequence>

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
        </AbsoluteFill>
      </Sequence>

      {/* CLIP 4 (43.9–55.2s | 339f) — Trigger ★ Star */}
      <Sequence from={1317} durationInFrames={339}>
        <AbsoluteFill>
          <CanvasBackground accent="#facc15" />

          <SpeakerVideoLayer
            file="20261227_211948.mp4"
            durationInFrames={339}
            mute={muteClips}
            keyframes={[
              { startFrame: 0, mode: 'full', accent: '#818cf8' },
              { startFrame: 108, mode: 'bottom-center', accent: '#facc15' },
            ]}
          />

          <Sequence from={0} durationInFrames={108}>
            <TopBadge text="⚡ Trigger: GitHub Actions" color="#818cf8" />
          </Sequence>
          <Sequence from={108} durationInFrames={231}>
            <StarClickScene />
          </Sequence>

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
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
