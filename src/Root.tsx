import React from "react";
import { Composition } from "remotion";
import { MainVideo, MainVideoProps } from "./MainVideo";
import { HEIGHT, MAIN_VIDEO_TIMELINE, WIDTH } from "./timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition<React.ComponentType<MainVideoProps>, MainVideoProps>
        id="MainVideo"
        component={MainVideo}
        durationInFrames={MAIN_VIDEO_TIMELINE.durationInFrames}
        fps={MAIN_VIDEO_TIMELINE.fps}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          timeline: MAIN_VIDEO_TIMELINE,
        }}
      />
    </>
  );
};
