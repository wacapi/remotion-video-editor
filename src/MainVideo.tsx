import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CaptionPhrase,
  MAIN_VIDEO_TIMELINE,
  TimelineConfig,
  TimelineScene,
} from "./timeline";

const PALETTE = MAIN_VIDEO_TIMELINE.palette;

const CornerBrackets: React.FC<{ progress: number }> = ({ progress }) => {
  const size = 56;
  const thickness = 5;
  const inset = interpolate(progress, [0, 1], [32, 0]);
  const color = PALETTE.ivory;

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    width: size,
    height: size,
    opacity: progress,
    pointerEvents: "none",
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          ...baseStyle,
          top: 360 + inset,
          left: 110 + inset,
          borderTop: `${thickness}px solid ${color}`,
          borderLeft: `${thickness}px solid ${color}`,
        }}
      />
      <div
        style={{
          ...baseStyle,
          top: 360 + inset,
          right: 110 + inset,
          borderTop: `${thickness}px solid ${color}`,
          borderRight: `${thickness}px solid ${color}`,
        }}
      />
      <div
        style={{
          ...baseStyle,
          bottom: 560 + inset,
          left: 110 + inset,
          borderBottom: `${thickness}px solid ${color}`,
          borderLeft: `${thickness}px solid ${color}`,
        }}
      />
      <div
        style={{
          ...baseStyle,
          bottom: 560 + inset,
          right: 110 + inset,
          borderBottom: `${thickness}px solid ${color}`,
          borderRight: `${thickness}px solid ${color}`,
        }}
      />
    </AbsoluteFill>
  );
};

const CircularPiP: React.FC<{
  videoUrl: string;
  sourceStartFrame: number;
  objectPosition?: string;
  label: string;
  muteVideo?: boolean;
}> = ({ videoUrl, sourceStartFrame, objectPosition = "50% 22%", label, muteVideo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const scale = interpolate(pop, [0, 1], [0.85, 1]);

  return (
    <div
      style={{
        position: "absolute",
        top: 160,
        left: 72,
        display: "flex",
        alignItems: "center",
        gap: 24,
        zIndex: 20,
        transform: `scale(${scale})`,
        transformOrigin: "top left",
      }}
    >
      <div
        style={{
          width: 280,
          height: 280,
          borderRadius: 9999,
          overflow: "hidden",
          border: `7px solid ${PALETTE.ivory}`,
          boxShadow: "0 18px 42px rgba(0, 0, 0, 0.55)",
          backgroundColor: PALETTE.surface,
          flexShrink: 0,
        }}
      >
        <OffthreadVideo
          src={videoUrl}
          startFrom={sourceStartFrame}
          muted={Boolean(muteVideo)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition,
          }}
        />
      </div>
      <div
        style={{
          backgroundColor: PALETTE.surface,
          border: `2px solid ${PALETTE.accent}`,
          borderRadius: 18,
          padding: "12px 22px",
          color: PALETTE.ivory,
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
    </div>
  );
};

const IvoryCardsStack: React.FC<{
  cards: NonNullable<TimelineScene["cards"]>;
  top?: number;
}> = ({ cards, top = 1040 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 76,
        right: 76,
        display: "flex",
        flexDirection: "column",
        gap: 22,
        zIndex: 15,
      }}
    >
      {cards.map((card, index) => {
        const delay = index * 8;
        const p = spring({
          frame: Math.max(0, frame - delay),
          fps,
          config: { damping: 18, stiffness: 170 },
        });
        const y = interpolate(p, [0, 1], [36, 0]);

        return (
          <div
            key={card.title}
            style={{
              backgroundColor: PALETTE.ivory,
              color: PALETTE.canvas,
              borderRadius: 28,
              padding: "26px 32px",
              boxShadow: "0 14px 36px rgba(0, 0, 0, 0.35)",
              transform: `translateY(${y}px)`,
              opacity: p,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  lineHeight: 1.15,
                  color: PALETTE.canvas,
                }}
              >
                {card.title}
              </div>
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 600,
                  lineHeight: 1.3,
                  color: "#2C2A2E",
                  marginTop: 6,
                }}
              >
                {card.detail}
              </div>
            </div>
            {card.tag ? (
              <div
                style={{
                  backgroundColor: PALETTE.accentDark,
                  color: PALETTE.ivory,
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  padding: "10px 18px",
                  borderRadius: 14,
                  flexShrink: 0,
                }}
              >
                {card.tag}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const DiagramOverlay: React.FC<{ screenshotUrl?: string }> = ({ screenshotUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lineProgress = interpolate(frame, [0, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 18, stiffness: 160 },
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 520,
        left: 76,
        right: 76,
        height: 780,
        borderRadius: 32,
        backgroundColor: PALETTE.surface,
        border: "2px solid rgba(245, 240, 232, 0.16)",
        padding: 32,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        opacity: cardSpring,
        transform: `translateY(${interpolate(cardSpring, [0, 1], [30, 0])}px)`,
        zIndex: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: PALETTE.ivory, fontSize: 34, fontWeight: 800 }}>
          Alur A-Roll → Cutaway
        </span>
        <span style={{ color: PALETTE.accent, fontSize: 26, fontWeight: 800 }}>
          {Math.round(lineProgress * 100)}%
        </span>
      </div>

      <svg width="100%" height="140" viewBox="0 0 860 140" style={{ overflow: "visible" }}>
        <line
          x1="40"
          y1="70"
          x2="820"
          y2="70"
          stroke={PALETTE.muted}
          strokeWidth="6"
          strokeDasharray="14 14"
          opacity={0.45}
        />
        <line
          x1="40"
          y1="70"
          x2={40 + 780 * lineProgress}
          y2="70"
          stroke={PALETTE.accent}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <circle cx="40" cy="70" r="18" fill={PALETTE.ivory} />
        <circle cx="430" cy="70" r="22" fill={PALETTE.accent} />
        <circle cx="820" cy="70" r="18" fill={PALETTE.ivory} />
      </svg>

      {screenshotUrl ? (
        <div
          style={{
            height: 460,
            borderRadius: 24,
            overflow: "hidden",
            border: `3px solid ${PALETTE.accent}`,
            backgroundColor: PALETTE.canvas,
          }}
        >
          <Img
            src={screenshotUrl}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>
      ) : null}
    </div>
  );
};

const SceneLayer: React.FC<{ scene: TimelineScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 180 } });
  const isCutaway =
    scene.layout === "cutaway-typography" ||
    scene.layout === "cutaway-diagram" ||
    scene.layout === "cutaway-climax" ||
    scene.layout === "outro-cta";

  const backgroundStyle: React.CSSProperties =
    scene.layout === "cutaway-climax"
      ? {
          background: `radial-gradient(circle at 50% 42%, ${PALETTE.maroon} 0%, ${PALETTE.canvas} 72%)`,
        }
      : {
          backgroundColor: PALETTE.canvas,
        };

  return (
    <AbsoluteFill style={backgroundStyle}>
      {!isCutaway ? (
        <>
          <OffthreadVideo
            src={scene.videoUrl}
            startFrom={scene.videoSourceStartFrame}
            muted={Boolean(scene.muteVideo)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: scene.objectPosition ?? "50% 25%",
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(11,11,13,0.68) 0%, rgba(11,11,13,0.12) 45%, rgba(11,11,13,0.78) 100%)",
            }}
          />
          {scene.visualCue === "hook-frame" ? <CornerBrackets progress={headerSpring} /> : null}
          <div
            style={{
              position: "absolute",
              top: 120,
              left: 76,
              right: 76,
              opacity: headerSpring,
              transform: `translateY(${interpolate(headerSpring, [0, 1], [-24, 0])}px)`,
              zIndex: 12,
            }}
          >
            {scene.subLabel ? (
              <div
                style={{
                  color: PALETTE.accent,
                  fontSize: 30,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  marginBottom: 10,
                }}
              >
                {scene.subLabel}
              </div>
            ) : null}
            <div
              style={{
                color: PALETTE.ivory,
                fontSize: 78,
                fontWeight: 900,
                lineHeight: 1.02,
                textShadow: "0 10px 28px rgba(0,0,0,0.65)",
              }}
            >
              {scene.headline}
            </div>
          </div>
          {scene.cards ? <IvoryCardsStack cards={scene.cards} top={1050} /> : null}
        </>
      ) : (
        <>
          <AbsoluteFill
            style={{
              backgroundImage:
                "radial-gradient(rgba(245, 240, 232, 0.1) 1.5px, transparent 1.5px)",
              backgroundSize: "36px 36px",
              opacity: 0.7,
            }}
          />
          <CircularPiP
            videoUrl={scene.videoUrl}
            sourceStartFrame={scene.videoSourceStartFrame}
            objectPosition={scene.objectPosition}
            label={scene.badgeText ?? "PIP"}
            muteVideo={scene.muteVideo}
          />

          {scene.layout === "cutaway-climax" ? (
            <div
              style={{
                position: "absolute",
                top: 640,
                left: 76,
                right: 76,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 24,
                transform: `scale(${interpolate(headerSpring, [0, 1], [0.82, 1])})`,
              }}
            >
              <div
                style={{
                  backgroundColor: PALETTE.accentDark,
                  color: PALETTE.ivory,
                  fontSize: 132,
                  fontWeight: 900,
                  lineHeight: 0.98,
                  padding: "36px 52px",
                  borderRadius: 34,
                  textAlign: "center",
                  boxShadow: "0 20px 48px rgba(0,0,0,0.55)",
                }}
              >
                {scene.headline}
              </div>
              <div
                style={{
                  color: PALETTE.ivory,
                  fontSize: 42,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                }}
              >
                {scene.subLabel}
              </div>
            </div>
          ) : (
            <div
              style={{
                position: "absolute",
                top: 520,
                left: 76,
                right: 76,
                opacity: headerSpring,
              }}
            >
              {scene.layout !== "cutaway-diagram" ? (
                <>
                  <div
                    style={{
                      color: PALETTE.accent,
                      fontSize: 32,
                      fontWeight: 800,
                      letterSpacing: "0.1em",
                      marginBottom: 12,
                    }}
                  >
                    {scene.subLabel}
                  </div>
                  <div
                    style={{
                      color: PALETTE.ivory,
                      fontSize: 94,
                      fontWeight: 900,
                      lineHeight: 1.0,
                    }}
                  >
                    {scene.headline}
                  </div>
                </>
              ) : null}
            </div>
          )}

          {scene.layout === "cutaway-diagram" ? (
            <DiagramOverlay screenshotUrl={scene.screenshotUrl} />
          ) : null}
          {scene.cards ? <IvoryCardsStack cards={scene.cards} top={1030} /> : null}
        </>
      )}
    </AbsoluteFill>
  );
};

const WordCaptions: React.FC<{ captions: CaptionPhrase[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const activePhrase = captions.find(
    (phrase) => frame >= phrase.startFrame && frame <= phrase.endFrame
  );

  if (!activePhrase) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 1465,
        left: 72,
        right: 72,
        display: "flex",
        justifyContent: "center",
        zIndex: 30,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "8px 14px",
          maxWidth: 936,
        }}
      >
        {activePhrase.words.map((word, idx) => {
          const isActive = frame >= word.startFrame && frame <= word.endFrame;
          return (
            <span
              key={`${activePhrase.id}-${idx}`}
              style={{
                fontSize: 48,
                fontWeight: 900,
                lineHeight: 1.2,
                color: isActive ? PALETTE.accent : PALETTE.ivory,
                textShadow:
                  "0 4px 16px rgba(0, 0, 0, 0.92), -1px -1px 0 rgba(245, 240, 232, 0.25)",
                transform: isActive ? "scale(1.06)" : "scale(1)",
                display: "inline-block",
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export interface MainVideoProps {
  timeline?: TimelineConfig;
}

export const MainVideo: React.FC<MainVideoProps> = ({
  timeline = MAIN_VIDEO_TIMELINE,
}) => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(
    frame,
    [timeline.durationInFrames - 24, timeline.durationInFrames],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: timeline.palette.canvas,
        fontFamily: "Poppins, system-ui, -apple-system, sans-serif",
      }}
    >
      {timeline.scenes.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
        >
          <SceneLayer scene={scene} />
        </Sequence>
      ))}

      <WordCaptions captions={timeline.captions} />

      <AbsoluteFill
        style={{
          backgroundColor: timeline.palette.canvas,
          opacity: fadeOut,
          pointerEvents: "none",
          zIndex: 50,
        }}
      />
    </AbsoluteFill>
  );
};
