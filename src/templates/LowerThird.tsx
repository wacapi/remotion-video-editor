import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface LowerThirdProps {
  name: string;
  role: string;
}

export const LowerThird: React.FC<LowerThirdProps> = ({ name, role }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  const fadeOut = interpolate(frame, [40, 50], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'flex-start',
        padding: 96,
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          background: 'rgba(15, 23, 42, 0.88)',
          border: '1px solid rgba(148, 163, 184, 0.25)',
          borderRadius: 16,
          overflow: 'hidden',
          transform: `translateX(${interpolate(slideIn, [0, 1], [-140, 0])}px)`,
          opacity: slideIn,
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
        }}
      >
        <div
          style={{
            width: 10,
            background: 'linear-gradient(180deg, #38bdf8, #a78bfa)',
          }}
        />
        <div style={{ padding: '26px 40px' }}>
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              color: '#f8fafc',
              lineHeight: 1.1,
            }}
          >
            {name}
          </div>
          <div
            style={{
              fontSize: 26,
              color: '#94a3b8',
              marginTop: 8,
            }}
          >
            {role}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
