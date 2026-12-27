import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface VerticalVideoProps {
  useAudio?: boolean;
  audioFileName?: string;
}

const FONT =
  'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const SceneFade: React.FC<{
  duration: number;
  children: React.ReactNode;
}> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, 12, duration - 12, duration],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  return (
    <AbsoluteFill
      style={{
        opacity,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '110px 76px',
        fontFamily: FONT,
        color: '#f8fafc',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ text: string; accent?: string }> = ({
  text,
  accent = '#38bdf8',
}) => (
  <div
    style={{
      padding: '14px 32px',
      borderRadius: 999,
      background: 'rgba(15, 23, 42, 0.85)',
      border: `2px solid ${accent}`,
      fontSize: 32,
      fontWeight: 700,
      color: '#e2e8f0',
      letterSpacing: '0.02em',
    }}
  >
    {text}
  </div>
);

const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const pct = (frame / durationInFrames) * 100;
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 48,
        left: 72,
        right: 72,
        height: 8,
        borderRadius: 999,
        background: 'rgba(148, 163, 184, 0.25)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #38bdf8, #a78bfa, #4ade80)',
        }}
      />
    </div>
  );
};

const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const subOpacity = interpolate(frame, [24, 48], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <SceneFade duration={330}>
      <div style={{ marginBottom: 42 }}>
        <Pill text="9:16 • NO HEAVY EDITOR" accent="#a78bfa" />
      </div>
      <div
        style={{
          fontSize: 92,
          fontWeight: 900,
          textAlign: 'center',
          lineHeight: 1.1,
          letterSpacing: '-0.03em',
          transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
        }}
      >
        Bikin Motion Video
        <br />
        <span
          style={{
            background: 'linear-gradient(90deg, #38bdf8, #c084fc)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Tanpa Buka Editor?
        </span>
      </div>
      <div
        style={{
          marginTop: 52,
          fontSize: 40,
          color: '#cbd5e1',
          textAlign: 'center',
          lineHeight: 1.45,
          opacity: subOpacity,
        }}
      >
        Cukup lewat chat + klik satu tombol{' '}
        <strong style={{ color: '#facc15' }}>★ Star</strong> di GitHub
      </div>
    </SceneFade>
  );
};

const Scene2Concept: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = [
    {
      badge: '01',
      title: 'Gemini + Custom MCP',
      desc: 'Asisten AI yang menyiapkan repo & kode',
      color: '#38bdf8',
      delay: 10,
    },
    {
      badge: '02',
      title: 'Remotion',
      desc: 'Video berbasis React & TypeScript',
      color: '#818cf8',
      delay: 45,
    },
    {
      badge: '03',
      title: 'GitHub Actions',
      desc: 'Render otomatis di cloud runner',
      color: '#c084fc',
      delay: 80,
    },
  ];

  return (
    <SceneFade duration={420}>
      <div
        style={{
          fontSize: 58,
          fontWeight: 800,
          marginBottom: 64,
          textAlign: 'center',
        }}
      >
        Kombinasi 3 Alat
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 36, width: '100%' }}>
        {items.map((item) => {
          const s = spring({
            frame: frame - item.delay,
            fps,
            config: { damping: 14, stiffness: 120 },
          });
          return (
            <div
              key={item.badge}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 32,
                padding: '38px 42px',
                borderRadius: 28,
                background: 'rgba(15, 23, 42, 0.9)',
                border: `2px solid ${item.color}`,
                transform: `translateY(${interpolate(s, [0, 1], [60, 0])}px)`,
                opacity: s,
                boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
              }}
            >
              <div
                style={{
                  fontSize: 48,
                  fontWeight: 900,
                  color: item.color,
                  minWidth: 76,
                }}
              >
                {item.badge}
              </div>
              <div>
                <div style={{ fontSize: 44, fontWeight: 800 }}>{item.title}</div>
                <div style={{ fontSize: 30, color: '#94a3b8', marginTop: 8 }}>
                  {item.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </SceneFade>
  );
};

const Scene3Repo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = spring({ frame: frame - 15, fps, config: { damping: 15, stiffness: 120 } });
  const files = ['package.json', 'remotion.config.ts', 'src/Root.tsx', 'src/VerticalVideo.tsx'];

  return (
    <SceneFade duration={450}>
      <div style={{ marginBottom: 34 }}>
        <Pill text="LANGKAH 1" accent="#38bdf8" />
      </div>
      <div
        style={{
          fontSize: 64,
          fontWeight: 900,
          textAlign: 'center',
          marginBottom: 48,
          lineHeight: 1.15,
        }}
      >
        Buat Repo Publik
        <br />
        Langsung via Chat
      </div>
      <div
        style={{
          width: '100%',
          padding: 44,
          borderRadius: 28,
          background: '#0f172a',
          border: '2px solid rgba(56, 189, 248, 0.5)',
          transform: `scale(${interpolate(card, [0, 1], [0.9, 1])})`,
          opacity: card,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 30,
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 800, color: '#38bdf8' }}>
            wacapi/remotion-video-editor
          </div>
          <div
            style={{
              padding: '8px 20px',
              borderRadius: 999,
              border: '1px solid #22c55e',
              color: '#4ade80',
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            Public
          </div>
        </div>
        {files.map((file, idx) => {
          const itemOpacity = interpolate(frame, [40 + idx * 18, 58 + idx * 18], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <div
              key={file}
              style={{
                padding: '18px 22px',
                borderRadius: 14,
                background: 'rgba(30, 41, 59, 0.85)',
                marginBottom: 14,
                fontSize: 32,
                fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                color: '#e2e8f0',
                opacity: itemOpacity,
              }}
            >
              ✓ {file}
            </div>
          );
        })}
      </div>
    </SceneFade>
  );
};

const Scene4Templates: React.FC = () => {
  const frame = useCurrentFrame();
  const count = Math.round(
    interpolate(frame, [10, 80], [0, 81], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const tags = [
    'Title Intro',
    'Lower Third',
    'Stat Counter',
    'End Card',
    'Charts',
    'Transitions',
  ];

  return (
    <SceneFade duration={510}>
      <div style={{ marginBottom: 24 }}>
        <Pill text="LANGKAH 2" accent="#818cf8" />
      </div>
      <div
        style={{
          fontSize: 210,
          fontWeight: 900,
          lineHeight: 1,
          background: 'linear-gradient(90deg, #38bdf8, #c084fc)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        {count}
      </div>
      <div
        style={{
          fontSize: 48,
          fontWeight: 800,
          textAlign: 'center',
          marginTop: 12,
          marginBottom: 48,
        }}
      >
        Template Gratis Siap Pakai
      </div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 18,
          marginBottom: 48,
        }}
      >
        {tags.map((t, i) => {
          const op = interpolate(frame, [40 + i * 12, 58 + i * 12], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <div key={t} style={{ opacity: op }}>
              <Pill text={t} accent="#6366f1" />
            </div>
          );
        })}
      </div>
      <div
        style={{
          padding: '22px 34px',
          borderRadius: 18,
          background: '#020617',
          border: '1px solid #334155',
          fontSize: 30,
          fontFamily: 'ui-monospace, SFMono-Regular, monospace',
          color: '#38bdf8',
        }}
      >
        $ npm run sync-templates
      </div>
    </SceneFade>
  );
};

const Scene5StarTrigger: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const starScale = spring({
    frame: frame - 20,
    fps,
    config: { damping: 10, stiffness: 140 },
  });
  const pulse = 1 + Math.sin(frame / 10) * 0.04;

  return (
    <SceneFade duration={480}>
      <div style={{ marginBottom: 32 }}>
        <Pill text="LANGKAH 3" accent="#facc15" />
      </div>
      <div
        style={{
          fontSize: 64,
          fontWeight: 900,
          textAlign: 'center',
          marginBottom: 56,
          lineHeight: 1.15,
        }}
      >
        Render Otomatis
        <br />
        Cukup Beri Star
      </div>
      <div
        style={{
          padding: '36px 76px',
          borderRadius: 999,
          background: 'linear-gradient(90deg, #eab308, #f59e0b)',
          color: '#0f172a',
          fontSize: 54,
          fontWeight: 900,
          transform: `scale(${interpolate(starScale, [0, 1], [0.7, 1]) * pulse})`,
          boxShadow: '0 24px 80px rgba(250, 204, 21, 0.45)',
          marginBottom: 60,
        }}
      >
        ★ Starred
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          fontSize: 34,
          color: '#cbd5e1',
          textAlign: 'center',
        }}
      >
        <div>
          Trigger: <strong style={{ color: '#f8fafc' }}>owner only</strong> (watch: started)
        </div>
        <div>
          Runner: <strong style={{ color: '#4ade80' }}>ubuntu-latest • Gratis Unlimited</strong>
        </div>
      </div>
    </SceneFade>
  );
};

const Scene6Release: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const releasePop = spring({
    frame: frame - 30,
    fps,
    config: { damping: 13, stiffness: 120 },
  });

  return (
    <SceneFade duration={480}>
      <div style={{ marginBottom: 32 }}>
        <Pill text="LANGKAH 4" accent="#22c55e" />
      </div>
      <div
        style={{
          fontSize: 44,
          color: '#f87171',
          textDecoration: 'line-through',
          fontWeight: 700,
          marginBottom: 42,
        }}
      >
        artifact-output.zip
      </div>
      <div
        style={{
          width: '100%',
          padding: 48,
          borderRadius: 30,
          background: 'rgba(15, 23, 42, 0.92)',
          border: '2px solid #22c55e',
          textAlign: 'center',
          transform: `scale(${interpolate(releasePop, [0, 1], [0.85, 1])})`,
          boxShadow: '0 24px 70px rgba(34, 197, 94, 0.25)',
        }}
      >
        <div style={{ fontSize: 32, color: '#4ade80', fontWeight: 700 }}>
          GITHUB RELEASE
        </div>
        <div style={{ fontSize: 58, fontWeight: 900, marginTop: 18 }}>
          video.mp4
        </div>
        <div style={{ fontSize: 32, color: '#94a3b8', marginTop: 18 }}>
          Direct download • Tanpa ekstrak zip
        </div>
        <div
          style={{
            marginTop: 34,
            fontSize: 30,
            color: '#e2e8f0',
            fontWeight: 600,
          }}
        >
          Siap upload ke Reels, TikTok & Shorts
        </div>
      </div>
    </SceneFade>
  );
};

const Scene7Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ctaPop = spring({ frame: frame - 30, fps, config: { damping: 12, stiffness: 120 } });

  return (
    <SceneFade duration={450}>
      <div
        style={{
          fontSize: 64,
          fontWeight: 900,
          textAlign: 'center',
          marginBottom: 56,
        }}
      >
        Sesimpel 3 Langkah
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          marginBottom: 64,
          width: '100%',
          alignItems: 'center',
        }}
      >
        <Pill text="1. Prompt Gemini" accent="#38bdf8" />
        <Pill text="2. Star Repo" accent="#facc15" />
        <Pill text="3. Download MP4" accent="#4ade80" />
      </div>
      <div
        style={{
          padding: '32px 48px',
          borderRadius: 28,
          background: 'linear-gradient(90deg, #0284c7, #7c3aed)',
          fontSize: 34,
          fontWeight: 800,
          textAlign: 'center',
          transform: `scale(${interpolate(ctaPop, [0, 1], [0.85, 1])})`,
          boxShadow: '0 24px 70px rgba(56, 189, 248, 0.35)',
        }}
      >
        github.com/wacapi/remotion-video-editor
      </div>
    </SceneFade>
  );
};

export const VerticalVideo: React.FC<VerticalVideoProps> = ({
  useAudio = false,
  audioFileName = 'voiceover.wav',
}) => {
  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(160deg, #020617 0%, #0f172a 45%, #1e1b4b 100%)',
      }}
    >
      {useAudio ? <Audio src={staticFile(audioFileName)} /> : null}

      <Sequence from={0} durationInFrames={330}>
        <Scene1Hook />
      </Sequence>
      <Sequence from={330} durationInFrames={420}>
        <Scene2Concept />
      </Sequence>
      <Sequence from={750} durationInFrames={450}>
        <Scene3Repo />
      </Sequence>
      <Sequence from={1200} durationInFrames={510}>
        <Scene4Templates />
      </Sequence>
      <Sequence from={1710} durationInFrames={480}>
        <Scene5StarTrigger />
      </Sequence>
      <Sequence from={2190} durationInFrames={480}>
        <Scene6Release />
      </Sequence>
      <Sequence from={2670} durationInFrames={450}>
        <Scene7Outro />
      </Sequence>

      <ProgressBar />
    </AbsoluteFill>
  );
};
