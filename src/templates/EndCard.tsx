import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface EndCardProps {
  ctaText: string;
}

export const EndCard: React.FC<EndCardProps> = ({ ctaText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 130 },
  });

  const opacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        opacity,
      }}
    >
      <div
        style={{
          padding: '32px 56px',
          borderRadius: 999,
          background: 'linear-gradient(90deg, #0284c7, #7c3aed)',
          color: '#ffffff',
          fontSize: 40,
          fontWeight: 700,
          transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
          boxShadow: '0 24px 60px rgba(56, 189, 248, 0.35)',
        }}
      >
        {ctaText}
      </div>
      <div
        style={{
          marginTop: 28,
          fontSize: 26,
          color: '#94a3b8',
        }}
      >
        github.com/wacapi/remotion-video-editor
      </div>
    </AbsoluteFill>
  );
};
