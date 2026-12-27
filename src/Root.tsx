import React from 'react';
import { Composition } from 'remotion';
import { MainVideo, MainVideoProps } from './MainVideo';
import { VerticalVideo, VerticalVideoProps } from './VerticalVideo';
import { CinematicTitleIntro } from './templates/CinematicTitleIntro';
import { LowerThird } from './templates/LowerThird';
import { StatCounter } from './templates/StatCounter';
import { EndCard } from './templates/EndCard';

const defaultMainProps: MainVideoProps = {
  title: 'Remotion Video Editor',
  subtitle: 'Programmatic Video Starter',
  speakerName: 'wacapi',
  speakerRole: 'Repository Owner',
  statValue: 81,
  statLabel: 'Upstream RVE Templates Ready to Sync',
  ctaText: 'Star this repo to render via GitHub Actions',
};

const defaultVerticalProps: VerticalVideoProps = {
  useAudio: false,
  audioFileName: 'voiceover.wav',
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={VerticalVideo}
        durationInFrames={3120}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultVerticalProps}
      />
      <Composition
        id="VerticalShort"
        component={VerticalVideo}
        durationInFrames={3120}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultVerticalProps}
      />
      <Composition
        id="LandscapeDemo"
        component={MainVideo}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={defaultMainProps}
      />
      <Composition
        id="TitleIntro"
        component={CinematicTitleIntro}
        durationInFrames={60}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: 'Remotion Video Editor',
          subtitle: 'Programmatic Video Starter',
        }}
      />
      <Composition
        id="LowerThird"
        component={LowerThird}
        durationInFrames={60}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          name: 'wacapi',
          role: 'Repository Owner',
        }}
      />
      <Composition
        id="StatCounter"
        component={StatCounter}
        durationInFrames={60}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          value: 81,
          label: 'Upstream RVE Templates Ready to Sync',
        }}
      />
      <Composition
        id="EndCard"
        component={EndCard}
        durationInFrames={60}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          ctaText: 'Star this repo to render via GitHub Actions',
        }}
      />
    </>
  );
};
