import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { CinematicTitleIntro } from './templates/CinematicTitleIntro';
import { LowerThird } from './templates/LowerThird';
import { StatCounter } from './templates/StatCounter';
import { EndCard } from './templates/EndCard';

export interface MainVideoProps {
  title: string;
  subtitle: string;
  speakerName: string;
  speakerRole: string;
  statValue: number;
  statLabel: string;
  ctaText: string;
}

export const MainVideo: React.FC<MainVideoProps> = ({
  title,
  subtitle,
  speakerName,
  speakerRole,
  statValue,
  statLabel,
  ctaText,
}) => {
  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #0b1120 0%, #111827 50%, #1e1b4b 100%)',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      <Sequence from={0} durationInFrames={55}>
        <CinematicTitleIntro title={title} subtitle={subtitle} />
      </Sequence>

      <Sequence from={50} durationInFrames={50}>
        <LowerThird name={speakerName} role={speakerRole} />
      </Sequence>

      <Sequence from={95} durationInFrames={45}>
        <StatCounter value={statValue} label={statLabel} />
      </Sequence>

      <Sequence from={135} durationInFrames={45}>
        <EndCard ctaText={ctaText} />
      </Sequence>
    </AbsoluteFill>
  );
};
