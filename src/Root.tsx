import React from 'react';
import { Composition } from 'remotion';
import { MainVideo, MainVideoProps } from './MainVideo';
import { VerticalVideo, VerticalVideoProps } from './VerticalVideo';
import { FootageReel, FootageReelProps } from './FootageReel';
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
  useAudio: true,
  audioFileName: 'voiceover.wav',
};

const defaultFootageProps: FootageReelProps = {
  muteClips: false,
};

// Total TikTok cut: 438 + 450 + 429 + 339 = 1656 frames (~55.2s @ 30fps)
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={FootageReel}
        durationInFrames={1656}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultFootageProps}
      />
      <Composition
        id="FootageReel"
        component={FootageReel}
        durationInFrames={1656}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultFootageProps}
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
