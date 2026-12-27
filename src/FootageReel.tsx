import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface FootageClip {
  name: string;
  url: string;
  durationInFrames: number;
  label?: string;
}

export interface FootageReelProps {
  title: string;
  subtitle: string;
  clips: FootageClip[];
  showIntroBadge?: boolean;
  muteClips?: boolean;
}

const FONT =
  'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const toDirectDropboxUrl = (url: string): string => {
  if (!url) return url;
  if (url.includes('dropbox.com')) {
    return url
      .replace(/[?&]dl=0/g, (m) => (m.startsWith('?') ? '?raw=1' : '&raw=1'))
      .replace(/[?&]dl=1/g, (m) => (m.startsWith('?') ? '?raw=1' : '&raw=1'));
  }
  return url;
};

const ClipScene: React.FC<{
  clip: FootageClip;
  index: number;
  total: number;
  mute: boolean;
}> = ({ clip, index, total, mute }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeOpacity = interpolate(
    frame,
    [0, 12, clip.durationInFrames - 12, clip.durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const badgeIn = spring({
    frame: frame - 8,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const resolvedUrl = toDirectDropboxUrl(clip.url);

  return (
    <AbsoluteFill
      style={{
        opacity: fadeOpacity,
        backgroundColor: '#020617',
        fontFamily: FONT,
      }}
    >
      {resolvedUrl ? (
        <OffthreadVideo
          src={resolvedUrl}
          muted={mute}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      ) : (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            background:
              'linear-gradient(160deg, #020617 0%, #0f172a 50%, #1e1b4b 100%)',
            color: '#f8fafc',
            padding: 80,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 36, color: '#38bdf8', fontWeight: 700 }}>
            CLIP {index + 1} / {total}
          </div>
          <div style={{ fontSize: 54, fontWeight: 900, marginTop: 20 }}>
            {clip.name}
          </div>
          <div style={{ fontSize: 30, color: '#94a3b8', marginTop: 20 }}>
            Paste Dropbox public URL (?raw=1) in src/Root.tsx
          </div>
        </AbsoluteFill>
      )}

      {/* Subtle bottom gradient for readability */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(2,6,23,0.35) 0%, transparent 25%, transparent 72%, rgba(2,6,23,0.75) 100%)',
          pointerEvents: 'none',
        }}
      />

      {clip.label ? (
        <div
          style={{
            position: 'absolute',
            left: 60,
            bottom: 110,
            padding: '16px 30px',
            borderRadius: 18,
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid rgba(148, 163, 184, 0.35)',
            color: '#f8fafc',
            fontSize: 34,
            fontWeight: 700,
            transform: `translateY(${interpolate(badgeIn, [0, 1], [30, 0])}px)`,
            opacity: badgeIn,
          }}
        >
          {clip.label}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 44,
        left: 60,
        right: 60,
        height: 6,
        borderRadius: 999,
        background: 'rgba(255, 255, 255, 0.25)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${(frame / durationInFrames) * 100}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #38bdf8, #a78bfa, #4ade80)',
        }}
      />
    </div>
  );
};

export const FootageReel: React.FC<FootageReelProps> = ({
  title,
  subtitle,
  clips,
  showIntroBadge = true,
  muteClips = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const introOpacity = interpolate(frame, [0, 15, 75, 105], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const introScale = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  let cursor = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#020617', fontFamily: FONT }}>
      {clips.map((clip, idx) => {
        const start = cursor;
        cursor += clip.durationInFrames;
        return (
          <Sequence key={clip.name} from={start} durationInFrames={clip.durationInFrames}>
            <ClipScene
              clip={clip}
              index={idx}
              total={clips.length}
              mute={muteClips}
            />
          </Sequence>
        );
      })}

      {showIntroBadge ? (
        <div
          style={{
            position: 'absolute',
            top: 90,
            left: 60,
            right: 60,
            opacity: introOpacity,
            transform: `scale(${interpolate(introScale, [0, 1], [0.92, 1])})`,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              padding: '20px 34px',
              borderRadius: 22,
              background: 'rgba(2, 6, 23, 0.78)',
              border: '1px solid rgba(56, 189, 248, 0.45)',
              color: '#f8fafc',
            }}
          >
            <div style={{ fontSize: 44, fontWeight: 900 }}>{title}</div>
            <div style={{ fontSize: 28, color: '#cbd5e1', marginTop: 6 }}>
              {subtitle}
            </div>
          </div>
        </div>
      ) : null}

      <ProgressBar />
    </AbsoluteFill>
  );
};
