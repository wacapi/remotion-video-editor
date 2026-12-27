import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface CinematicTitleIntroProps {
  title: string;
  subtitle: string;
}

export const CinematicTitleIntro: React.FC<CinematicTitleIntroProps> = ({
  title,
  subtitle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleProgress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const subtitleOpacity = interpolate(frame, [14, 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const underlineWidth = interpolate(frame, [10, 32], [0, 420], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const fadeOut = interpolate(frame, [45, 55], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        color: '#f8fafc',
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          fontSize: 84,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          transform: `translateY(${interpolate(titleProgress, [0, 1], [40, 0])}px) scale(${interpolate(titleProgress, [0, 1], [0.94, 1])})`,
          opacity: titleProgress,
        }}
      >
        {title}
      </div>

      <div
        style={{
          width: underlineWidth,
          height: 6,
          borderRadius: 999,
          marginTop: 22,
          marginBottom: 22,
          background: 'linear-gradient(90deg, #38bdf8, #818cf8)',
        }}
      />

      <div
        style={{
          fontSize: 34,
          fontWeight: 500,
          color: '#cbd5e1',
          opacity: subtitleOpacity,
          letterSpacing: '0.02em',
        }}
      >
        {subtitle}
      </div>
    </AbsoluteFill>
  );
};
