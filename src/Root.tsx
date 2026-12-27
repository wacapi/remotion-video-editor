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

// Durasi asli 4 klip di Dropbox /Footage (1080x1920 vertical, ~30fps, HEVC):
// 1. 20261227_192338.mp4 -> 15.74s (472 frame)
// 2. 20261227_192510.mp4 -> 15.55s (466 frame)
// 3. 20261227_211707.mp4 -> 15.76s (473 frame)
// 4. 20261227_211948.mp4 -> 12.36s (371 frame)
// Total = 1782 frame (~59.4 detik)
const defaultFootageProps: FootageReelProps = {
  title: 'Footage Reel',
  subtitle: 'Rendered with Remotion + GitHub Actions',
  showIntroBadge: true,
  muteClips: false,
  clips: [
    {
      name: '20261227_192338.mp4',
      url: '', // Tempel link publik Dropbox (?raw=1)
      durationInFrames: 472,
      label: 'Clip 1',
    },
    {
      name: '20261227_192510.mp4',
      url: '', // Tempel link publik Dropbox (?raw=1)
      durationInFrames: 466,
      label: 'Clip 2',
    },
    {
      name: '20261227_211707.mp4',
      url: '', // Tempel link publik Dropbox (?raw=1)
      durationInFrames: 473,
      label: 'Clip 3',
    },
    {
      name: '20261227_211948.mp4',
      url: '', // Tempel link publik Dropbox (?raw=1)
      durationInFrames: 371,
      label: 'Clip 4',
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={FootageReel}
        durationInFrames={1782}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultFootageProps}
      />
      <Composition
        id="FootageReel"
        component={FootageReel}
        durationInFrames={1782}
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
