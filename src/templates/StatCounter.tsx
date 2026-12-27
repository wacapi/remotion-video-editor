import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface StatCounterProps {
  value: number;
  label: string;
}

export const StatCounter: React.FC<StatCounterProps> = ({ value, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const currentNumber = Math.round(
    interpolate(frame, [0, 28], [0, value], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const fadeOut = interpolate(frame, [35, 45], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          fontSize: 168,
          fontWeight: 900,
          background: 'linear-gradient(90deg, #38bdf8, #c084fc)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          transform: `scale(${interpolate(scale, [0, 1], [0.75, 1])})`,
          lineHeight: 1,
        }}
      >
        {currentNumber.toLocaleString()}
      </div>
      <div
        style={{
          fontSize: 38,
          fontWeight: 600,
          color: '#e2e8f0',
          marginTop: 20,
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};
