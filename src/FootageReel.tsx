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
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

interface CaptionCue {
  startSec: number;
  endSec: number;
  text: string;
  highlight?: string;
  accent?: string;
}

// ---------- SHARED UI ----------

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
        zIndex: 40,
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
        bottom: 220,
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
          background: 'rgba(2, 6, 23, 0.86)',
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

const CutawayShell: React.FC<{
  accent?: string;
  children: React.ReactNode;
}> = ({ accent = '#38bdf8', children }) => {
  const frame = useCurrentFrame();
  const flash = interpolate(frame, [0, 6], [0.35, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, ${accent}28 0%, #090d1f 55%, #020617 100%)`,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '120px 64px 360px 64px',
        fontFamily: FONT,
        color: '#f8fafc',
        zIndex: 20,
      }}
    >
      {/* Subtle tech grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          pointerEvents: 'none',
        }}
      />
      {children}
      <AbsoluteFill
        style={{
          backgroundColor: '#ffffff',
          opacity: flash,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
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
        top: 118,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 30,
        pointerEvents: 'none',
        opacity: pop,
        transform: `translateY(${interpolate(pop, [0, 1], [-24, 0])}px)`,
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

// ---------- CUTAWAY SCENES (CUSTOM ANIMATED SVG) ----------

// Clip 1 Beat 2 (2.8–5.6s): No After Effects
const NoAfterEffectsCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 140 } });
  const slashProgress = interpolate(frame, [10, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <CutawayShell accent="#ef4444">
      <div
        style={{
          position: 'relative',
          width: 280,
          height: 280,
          borderRadius: 56,
          background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
          border: '6px solid #818cf8',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
          boxShadow: '0 30px 90px rgba(99,102,241,0.4)',
        }}
      >
        <div style={{ fontSize: 132, fontWeight: 900, color: '#c7d2fe' }}>
          Ae
        </div>
        {/* Animated Red Slash */}
        <svg
          width="320"
          height="320"
          viewBox="0 0 320 320"
          style={{ position: 'absolute' }}
        >
          <line
            x1="28"
            y1="28"
            x2={28 + 264 * slashProgress}
            y2={28 + 264 * slashProgress}
            stroke="#ef4444"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <circle
            cx="160"
            cy="160"
            r="140"
            fill="none"
            stroke="#ef4444"
            strokeWidth="16"
            strokeDasharray={880}
            strokeDashoffset={880 * (1 - slashProgress)}
          />
        </svg>
      </div>
      <div
        style={{
          marginTop: 56,
          fontSize: 54,
          fontWeight: 900,
          color: '#f87171',
          letterSpacing: '0.02em',
          opacity: slashProgress,
        }}
      >
        NO AFTER EFFECTS
      </div>
    </CutawayShell>
  );
};

// Clip 1 Beat 3 (5.6–10.7s): Hot Laptop -> Cool Cloud
const NoOverheatCutaway: React.FC = () => {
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
    <CutawayShell accent={isCloudPhase ? '#38bdf8' : '#f97316'}>
      {!isCloudPhase ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `translateX(${shake}px)`,
          }}
        >
          <svg width="320" height="240" viewBox="0 0 320 240">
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
              fontSize: 48,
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
          <svg width="320" height="220" viewBox="0 0 320 220">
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
              fontSize: 48,
              fontWeight: 900,
              color: '#38bdf8',
              textAlign: 'center',
            }}
          >
            Pindah ke Cloud • Adem
          </div>
        </div>
      )}
    </CutawayShell>
  );
};

// Clip 2 Beat 2 (17.7–21.4s): Gemini <-> GitHub MCP
const GeminiMcpCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const dotX = interpolate(frame % 45, [0, 44], [0, 1]);

  return (
    <CutawayShell accent="#38bdf8">
      <div style={{ fontSize: 30, color: '#38bdf8', fontWeight: 800, marginBottom: 42 }}>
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
        {/* Gemini Node */}
        <div
          style={{
            width: 260,
            padding: '38px 20px',
            borderRadius: 32,
            background: 'rgba(15, 23, 42, 0.92)',
            border: '3px solid #38bdf8',
            textAlign: 'center',
          }}
        >
          <svg width="84" height="84" viewBox="0 0 100 100">
            <path
              d="M50 8 C54 34, 66 46, 92 50 C66 54, 54 66, 50 92 C46 66, 34 54, 8 50 C34 46, 46 34, 50 8 Z"
              fill="#38bdf8"
            />
          </svg>
          <div style={{ fontSize: 38, fontWeight: 900, marginTop: 14 }}>
            Gemini
          </div>
        </div>

        {/* Animated Connection Line */}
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

        {/* GitHub MCP Node */}
        <div
          style={{
            width: 260,
            padding: '38px 20px',
            borderRadius: 32,
            background: 'rgba(15, 23, 42, 0.92)',
            border: '3px solid #a78bfa',
            textAlign: 'center',
          }}
        >
          <svg width="84" height="84" viewBox="0 0 100 100">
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
      <div style={{ marginTop: 48, fontSize: 34, color: '#cbd5e1', fontWeight: 600 }}>
        Asisten AI langsung tulis & push kode
      </div>
    </CutawayShell>
  );
};

// Clip 2 Beat 3 (21.4–24.9s): Remotion Timeline Mockup
const RemotionTimelineCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const playhead = interpolate(frame, [0, 100], [40, 680], {
    extrapolateRight: 'clamp',
  });

  return (
    <CutawayShell accent="#818cf8">
      <div style={{ fontSize: 30, color: '#a5b4fc', fontWeight: 800, marginBottom: 34 }}>
        ALAT 02 / 03
      </div>
      <div style={{ fontSize: 64, fontWeight: 900, marginBottom: 44 }}>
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
            <div style={{ fontSize: 20, color: '#94a3b8', marginBottom: 8, fontFamily: MONO }}>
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
        {/* Moving playhead */}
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
      <div style={{ marginTop: 40, fontSize: 32, color: '#cbd5e1', fontFamily: MONO }}>
        React + TypeScript → MP4
      </div>
    </CutawayShell>
  );
};

// Clip 2 Beat 4 (24.9–29.6s): GitHub Actions Cloud Rendering
const CloudActionsCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const angle = frame * 4;
  const done = frame > 90;

  return (
    <CutawayShell accent="#4ade80">
      <div style={{ fontSize: 30, color: '#4ade80', fontWeight: 800, marginBottom: 34 }}>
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
          <circle r="44" fill="#0f172a" stroke={done ? '#4ade80' : '#38bdf8'} strokeWidth="10" />
          <circle r="16" fill={done ? '#4ade80' : '#38bdf8'} />
        </g>
      </svg>
      <div style={{ fontSize: 56, fontWeight: 900, marginTop: 40 }}>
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
    </CutawayShell>
  );
};

// Clip 3 Beat 1 (29.6–33.8s): Split Prompt Overlay (keeps face below!)
const SplitPromptOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const prompt = 'Buatkan repo Remotion + workflow render otomatis...';
  const chars = Math.min(prompt.length, Math.floor(frame * 0.9));

  return (
    <div
      style={{
        position: 'absolute',
        top: 120,
        left: 52,
        right: 52,
        zIndex: 25,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          padding: '30px 36px',
          borderRadius: 28,
          background: 'rgba(15, 23, 42, 0.92)',
          border: '2px solid #38bdf8',
          boxShadow: '0 22px 60px rgba(0,0,0,0.55)',
          fontFamily: FONT,
        }}
      >
        <div style={{ fontSize: 24, fontWeight: 800, color: '#38bdf8', marginBottom: 14 }}>
          LANGKAH 1 • PROMPT KE GEMINI
        </div>
        <div style={{ fontSize: 36, fontWeight: 700, color: '#f8fafc', lineHeight: 1.35 }}>
          {prompt.slice(0, chars)}
          <span style={{ color: '#facc15' }}>{frame % 16 < 8 ? '|' : ''}</span>
        </div>
      </div>
    </div>
  );
};

// Clip 3 Beat 2 (33.8–40.8s): GitHub Repo Mockup
const RepoMockupCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const files = [
    'package.json',
    'src/Root.tsx',
    'src/FootageReel.tsx',
    '.github/workflows/render-on-star.yml',
  ];

  return (
    <CutawayShell accent="#22c55e">
      <div
        style={{
          width: 860,
          padding: 46,
          borderRadius: 30,
          background: '#0f172a',
          border: '2px solid #22c55e',
          boxShadow: '0 26px 80px rgba(34,197,94,0.2)',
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
            wacapi/remotion-video-editor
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
    </CutawayShell>
  );
};

// Clip 4 Beat 2 (47.5–55.2s / local 3.6–11.3s): Animated Star Click -> MP4 Release
const StarClickCutaway: React.FC = () => {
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
    <CutawayShell accent="#facc15">
      <div style={{ position: 'relative', marginBottom: 46 }}>
        {/* Star Burst Particles */}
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

        {/* Animated Cursor */}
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

      {/* Render Progress -> Release MP4 */}
      {clicked ? (
        <div
          style={{
            width: 760,
            padding: 36,
            borderRadius: 26,
            background: 'rgba(15,23,42,0.92)',
            border: `2px solid ${releaseReady ? '#4ade80' : '#38bdf8'}`,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 34,
              fontWeight: 900,
              color: releaseReady ? '#4ade80' : '#38bdf8',
              marginBottom: 20,
            }}
          >
            {releaseReady ? '✓ video.mp4 Ready di Releases!' : 'Rendering video.mp4...'}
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

      {releaseReady ? (
        <div
          style={{
            marginTop: 40,
            padding: '18px 36px',
            borderRadius: 999,
            background: 'linear-gradient(90deg, #0284c7, #7c3aed)',
            fontSize: 30,
            fontWeight: 800,
          }}
        >
          github.com/wacapi/remotion-video-editor
        </div>
      ) : null}
    </CutawayShell>
  );
};

// ---------- BASE A-ROLL WRAPPER ----------

const BaseClip: React.FC<{
  file: string;
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  mute?: boolean;
  children?: React.ReactNode;
}> = ({
  file,
  durationInFrames,
  zoomFrom = 1.0,
  zoomTo = 1.07,
  mute = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{ backgroundColor: '#020617', overflow: 'hidden', fontFamily: FONT }}
    >
      <AbsoluteFill style={{ transform: `scale(${scale})` }}>
        <OffthreadVideo
          src={staticFile(`footage/${file}`)}
          muted={mute}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(2,6,23,0.45) 0%, transparent 25%, transparent 65%, rgba(2,6,23,0.78) 100%)',
          pointerEvents: 'none',
        }}
      />
      {children}
    </AbsoluteFill>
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
        <BaseClip
          file="20261227_192338.mp4"
          durationInFrames={438}
          zoomFrom={1.0}
          zoomTo={1.08}
          mute={muteClips}
        >
          {/* Beat 1 (0.0–2.8s): A-Roll Face Hook */}
          <Sequence from={0} durationInFrames={84}>
            <TopBadge text="MOTION VIDEO TANPA RIBET" color="#38bdf8" />
          </Sequence>
          {/* Beat 2 (2.8–5.6s): Cutaway — No After Effects */}
          <Sequence from={84} durationInFrames={84}>
            <NoAfterEffectsCutaway />
          </Sequence>
          {/* Beat 3 (5.6–10.7s): Cutaway — Laptop Panas -> Cloud Adem */}
          <Sequence from={168} durationInFrames={153}>
            <NoOverheatCutaway />
          </Sequence>
          {/* Beat 4 (10.7–14.6s): Back to A-Roll + Badge */}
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
        </BaseClip>
      </Sequence>

      {/* CLIP 2 (14.6–29.6s | 450f) — 3 Alat Utama */}
      <Sequence from={438} durationInFrames={450}>
        <BaseClip
          file="20261227_192510.mp4"
          durationInFrames={450}
          zoomFrom={1.07}
          zoomTo={1.0}
          mute={muteClips}
        >
          {/* Beat 5 (0.0–3.1s): A-Roll Face */}
          <Sequence from={0} durationInFrames={93}>
            <TopBadge text="3 ALAT UTAMA" color="#a78bfa" />
          </Sequence>
          {/* Beat 6 (3.1–6.8s): Cutaway — Gemini <-> GitHub MCP */}
          <Sequence from={93} durationInFrames={111}>
            <GeminiMcpCutaway />
          </Sequence>
          {/* Beat 7 (6.8–10.3s): Cutaway — Remotion Timeline */}
          <Sequence from={204} durationInFrames={105}>
            <RemotionTimelineCutaway />
          </Sequence>
          {/* Beat 8 (10.3–15.0s): Cutaway — GitHub Actions Cloud */}
          <Sequence from={309} durationInFrames={141}>
            <CloudActionsCutaway />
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
        </BaseClip>
      </Sequence>

      {/* CLIP 3 (29.6–43.9s | 429f) — Langkah 1: Repo Otomatis */}
      <Sequence from={888} durationInFrames={429}>
        <BaseClip
          file="20261227_211707.mp4"
          durationInFrames={429}
          zoomFrom={1.0}
          zoomTo={1.08}
          mute={muteClips}
        >
          {/* Beat 9 (0.0–4.2s): Split-screen prompt + face */}
          <Sequence from={0} durationInFrames={126}>
            <SplitPromptOverlay />
          </Sequence>
          {/* Beat 10 (4.2–11.2s): Cutaway — GitHub Repo Mockup */}
          <Sequence from={126} durationInFrames={210}>
            <RepoMockupCutaway />
          </Sequence>
          {/* Beat 11a (11.2–14.3s): Back to A-Roll Face */}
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
        </BaseClip>
      </Sequence>

      {/* CLIP 4 (43.9–55.2s | 339f) — Trigger ★ Star & CTA */}
      <Sequence from={1317} durationInFrames={339}>
        <BaseClip
          file="20261227_211948.mp4"
          durationInFrames={339}
          zoomFrom={1.06}
          zoomTo={1.0}
          mute={muteClips}
        >
          {/* Beat 11b (0.0–3.6s): A-Roll Face */}
          <Sequence from={0} durationInFrames={108}>
            <TopBadge text="⚡ Trigger: GitHub Actions" color="#818cf8" />
          </Sequence>
          {/* Beat 12 (3.6–11.3s): Cutaway — Cursor Click ★ Star -> Release MP4 */}
          <Sequence from={108} durationInFrames={231}>
            <StarClickCutaway />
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
        </BaseClip>
      </Sequence>

      <TopProgressBar />
    </AbsoluteFill>
  );
};
