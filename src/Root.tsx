import React from "react";
import { Composition } from "remotion";
import {
  WorkbookPromo,
  WORKBOOK_PROMO_DURATION_IN_FRAMES,
  WORKBOOK_PROMO_FPS,
  WORKBOOK_PROMO_HEIGHT,
  WORKBOOK_PROMO_WIDTH,
} from "./WorkbookPromo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={WorkbookPromo}
        durationInFrames={WORKBOOK_PROMO_DURATION_IN_FRAMES}
        fps={WORKBOOK_PROMO_FPS}
        width={WORKBOOK_PROMO_WIDTH}
        height={WORKBOOK_PROMO_HEIGHT}
      />
    </>
  );
};
