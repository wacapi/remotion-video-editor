import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CaptionPhrase,
  ClipOverlay,
  ClipTimeline,
  MAIN_VIDEO_TIMELINE,
  TimelineConfig,
} from "./timeline";

const PALETTE = MAIN_VIDEO_TIMELINE.palette;
const FONT_SANS = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, monospace';

const BRAND_LOGOS = {
  "After Effects": "after-effects.svg",
  Gemini: "gemini.png",
  GitHub: "github.svg",
  "GitHub Actions": "github-actions.png",
  Remotion: "remotion.svg",
};

const BrandLogo: React.FC<{ name: keyof typeof BRAND_LOGOS; size: number }> = ({
  name,
  size,
}) => (
  <Img
    src={staticFile(`footage/logos/${BRAND_LOGOS[name]}`)}
    alt={name}
    style={{
      display: "block",
      width: size,
      height: size,
      objectFit: "contain",
      flexShrink: 0,
      marginInline: "auto",
    }}
  />
);

const CutawayCanvas: React.FC<{ maroon?: boolean }> = ({ maroon = false }) => (
  <AbsoluteFill
    style={{
      background: maroon
        ? `radial-gradient(circle at 50% 42%, ${PALETTE.maroon} 0%, ${PALETTE.canvas} 72%)`
        : PALETTE.canvas,
      zIndex: 0,
    }}
  >
    <AbsoluteFill
      style={{
        backgroundImage:
          "radial-gradient(rgba(245, 240, 232, 0.09) 1.5px, transparent 1.5px)",
        backgroundSize: "38px 38px",
        opacity: maroon ? 0.55 : 0.85,
      }}
    />
  </AbsoluteFill>
);

const CornerBrackets: React.FC<{ progress: number }> = ({ progress }) => {
  const size = 56;
  const thickness = 6;
  const inset = interpolate(progress, [0, 1], [34, 0]);
  const color = PALETTE.ivory;

  const base: React.CSSProperties = {
    position: "absolute",
    width: size,
    height: size,
    opacity: progress,
    pointerEvents: "none",
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 14 }}>
      <div
        style={{
          ...base,
          top: 390 + inset,
          left: 120 + inset,
          borderTop: `${thickness}px solid ${color}`,
          borderLeft: `${thickness}px solid ${color}`,
        }}
      />
      <div
        style={{
          ...base,
          top: 390 + inset,
          right: 120 + inset,
          borderTop: `${thickness}px solid ${color}`,
          borderRight: `${thickness}px solid ${color}`,
        }}
      />
      <div
        style={{
          ...base,
          bottom: 580 + inset,
          left: 120 + inset,
          borderBottom: `${thickness}px solid ${color}`,
          borderLeft: `${thickness}px solid ${color}`,
        }}
      />
      <div
        style={{
          ...base,
          bottom: 580 + inset,
          right: 120 + inset,
          borderBottom: `${thickness}px solid ${color}`,
          borderRight: `${thickness}px solid ${color}`,
        }}
      />
    </AbsoluteFill>
  );
};

// Satu instance video kontinu per klip -> audio & lip-sync tidak pernah putus saat morph ke PiP bulat
const MorphingSpeakerVideo: React.FC<{ clip: ClipTimeline }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let currIdx = 0;
  for (let i = 0; i < clip.pipKeyframes.length; i++) {
    if (frame >= clip.pipKeyframes[i].startFrame) {
      currIdx = i;
    }
  }
  const curr = clip.pipKeyframes[currIdx];
  const prev = clip.pipKeyframes[Math.max(0, currIdx - 1)];

  const transition =
    currIdx === 0 || curr.mode === prev.mode
      ? 1
      : spring({
          frame: frame - curr.startFrame,
          fps,
          config: { damping: 18, stiffness: 170, mass: 0.9 },
        });

  const rectFor = (mode: "full" | "circle-top-left") =>
    mode === "full"
      ? { left: 0, top: 0, width: 1080, height: 1920, radius: 0 }
      : { left: 72, top: 160, width: 280, height: 280, radius: 140 };

  const fromR = rectFor(prev.mode);
  const toR = rectFor(curr.mode);

  const left = interpolate(transition, [0, 1], [fromR.left, toR.left]);
  const top = interpolate(transition, [0, 1], [fromR.top, toR.top]);
  const width = interpolate(transition, [0, 1], [fromR.width, toR.width]);
  const height = interpolate(transition, [0, 1], [fromR.height, toR.height]);
  const radius = interpolate(transition, [0, 1], [fromR.radius, toR.radius]);

  const isCircle = curr.mode === "circle-top-left";
  const wasCircle = prev.mode === "circle-top-left";
  const borderWeight =
    isCircle === wasCircle
      ? isCircle
        ? 1
        : 0
      : interpolate(transition, [0, 1], [wasCircle ? 1 : 0, isCircle ? 1 : 0]);

  const subtleZoom = interpolate(frame, [0, clip.durationInFrames], [1.0, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const labelPop = isCircle
    ? spring({
        frame: Math.max(0, frame - curr.startFrame - 2),
        fps,
        config: { damping: 16, stiffness: 180 },
      })
    : 0;

  return (
    <>
      <div
        style={{
          position: "absolute",
          left,
          top,
          width,
          height,
          borderRadius: radius,
          overflow: "hidden",
          zIndex: isCircle || borderWeight > 0.05 ? 22 : 2,
          border:
            borderWeight > 0.05
              ? `${Math.round(7 * borderWeight)}px solid ${PALETTE.ivory}`
              : "none",
          boxShadow:
            borderWeight > 0.05
              ? "0 20px 48px rgba(0, 0, 0, 0.65)"
              : "none",
          backgroundColor: PALETTE.surface,
        }}
      >
        <OffthreadVideo
          src={clip.videoUrl}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: clip.objectPosition,
            transform: `scale(${isCircle ? 1.04 : subtleZoom})`,
          }}
        />
        {!isCircle ? (
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(11,11,13,0.62) 0%, rgba(11,11,13,0.08) 38%, rgba(11,11,13,0.08) 64%, rgba(11,11,13,0.78) 100%)",
              pointerEvents: "none",
            }}
          />
        ) : null}
      </div>

      {isCircle && curr.label ? (
        <div
          style={{
            position: "absolute",
            left: 382,
            top: 266,
            zIndex: 23,
            opacity: labelPop,
            transform: `translateX(${interpolate(labelPop, [0, 1], [-18, 0])}px)`,
            backgroundColor: PALETTE.surface,
            border: `2px solid ${PALETTE.accent}`,
            borderRadius: 16,
            padding: "12px 24px",
            color: PALETTE.ivory,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
          }}
        >
          {curr.label}
        </div>
      ) : null}
    </>
  );
};

const TopHeadline: React.FC<{
  subLabel?: string;
  headline?: string;
  showBrackets?: boolean;
}> = ({ subLabel, headline, showBrackets = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });

  return (
    <>
      {showBrackets ? <CornerBrackets progress={enter} /> : null}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 76,
          right: 76,
          zIndex: 16,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [-22, 0])}px)`,
        }}
      >
        {subLabel ? (
          <div
            style={{
              display: "inline-block",
              backgroundColor: PALETTE.accentDark,
              color: PALETTE.ivory,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "0.12em",
              padding: "8px 18px",
              borderRadius: 10,
              marginBottom: 14,
            }}
          >
            {subLabel}
          </div>
        ) : null}
        {headline ? (
          <div
            style={{
              color: PALETTE.ivory,
              fontSize: 76,
              fontWeight: 900,
              lineHeight: 1.02,
              textShadow: "0 10px 28px rgba(0,0,0,0.7)",
            }}
          >
            {headline}
          </div>
        ) : null}
      </div>
    </>
  );
};

const IvoryCalloutCard: React.FC<{
  title: string;
  detail: string;
  tag: string;
  top?: number;
}> = ({ title, detail, tag, top = 1140 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 170 },
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 76,
        right: 76,
        zIndex: 18,
        backgroundColor: PALETTE.ivory,
        color: PALETTE.canvas,
        borderRadius: 28,
        padding: "26px 32px",
        boxShadow: "0 18px 42px rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 20,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [32, 0])}px)`,
      }}
    >
      <div>
        <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1.12 }}>{title}</div>
        <div style={{ fontSize: 28, fontWeight: 600, color: "#323036", marginTop: 6 }}>
          {detail}
        </div>
      </div>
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
        {tag}
      </div>
    </div>
  );
};

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      top: 495,
      left: 76,
      right: 76,
      height: 870,
      zIndex: 14,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {children}
  </div>
);

const NoAfterEffectsVisual: React.FC<{ headline?: string; subLabel?: string }> = ({
  headline,
  subLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 13, stiffness: 160 } });
  const slash = interpolate(frame, [8, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <Stage>
      <div
        style={{
          color: PALETTE.accent,
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: "0.14em",
          marginBottom: 42,
        }}
      >
        {subLabel}
      </div>
      <div
        style={{
          position: "relative",
          width: 340,
          height: 340,
          borderRadius: 68,
          backgroundColor: PALETTE.surface,
          border: `6px solid ${PALETTE.ivory}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${interpolate(pop, [0, 1], [0.74, 1])})`,
          boxShadow: "0 28px 70px rgba(0,0,0,0.65)",
        }}
      >
        <BrandLogo name="After Effects" size={232} />
        <svg width="390" height="390" viewBox="0 0 390 390" style={{ position: "absolute" }}>
          <line
            x1="44"
            y1="44"
            x2={44 + 302 * slash}
            y2={44 + 302 * slash}
            stroke={PALETTE.accent}
            strokeWidth="24"
            strokeLinecap="round"
          />
          <circle
            cx="195"
            cy="195"
            r="168"
            fill="none"
            stroke={PALETTE.accent}
            strokeWidth="18"
            strokeDasharray={1056}
            strokeDashoffset={1056 * (1 - slash)}
          />
        </svg>
      </div>
      <div
        style={{
          marginTop: 58,
          color: PALETTE.ivory,
          fontSize: 64,
          fontWeight: 900,
          letterSpacing: "0.02em",
          textAlign: "center",
        }}
      >
        {headline}
      </div>
    </Stage>
  );
};

const OverheatToCloudVisual: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isCloud = frame >= 76;
  const shake = !isCloud ? Math.sin(frame * 1.4) * 7 : 0;
  const cloudPop = spring({
    frame: Math.max(0, frame - 76),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  return (
    <Stage>
      {!isCloud ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `translateX(${shake}px)`,
          }}
        >
          <svg width="380" height="270" viewBox="0 0 380 270">
            <rect
              x="52"
              y="36"
              width="276"
              height="168"
              rx="18"
              fill={PALETTE.surface}
              stroke={PALETTE.accent}
              strokeWidth="12"
            />
            <rect x="26" y="208" width="328" height="26" rx="12" fill={PALETTE.ivory} />
            <path
              d="M148 156 Q190 78 232 156 Z"
              fill={PALETTE.accent}
              opacity={0.9}
            />
          </svg>
          <div
            style={{
              marginTop: 40,
              fontSize: 56,
              fontWeight: 900,
              color: PALETTE.accent,
              textAlign: "center",
            }}
          >
            LAPTOP PANAS?
          </div>
          <div
            style={{
              marginTop: 14,
              fontSize: 32,
              fontWeight: 700,
              color: PALETTE.muted,
            }}
          >
            Render lokal makan waktu
          </div>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `scale(${interpolate(cloudPop, [0, 1], [0.76, 1])})`,
          }}
        >
          <svg width="390" height="260" viewBox="0 0 390 260">
            <path
              d="M104 202 H292 A58 58 0 0 0 298 88 A82 82 0 0 0 144 68 A64 64 0 0 0 104 202 Z"
              fill={PALETTE.surface}
              stroke={PALETTE.ivory}
              strokeWidth="12"
            />
            <path
              d="M162 146 L188 172 L236 122"
              fill="none"
              stroke={PALETTE.accent}
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div
            style={{
              marginTop: 40,
              fontSize: 58,
              fontWeight: 900,
              color: PALETTE.ivory,
              textAlign: "center",
            }}
          >
            PINDAH KE CLOUD
          </div>
          <div
            style={{
              marginTop: 14,
              fontSize: 32,
              fontWeight: 700,
              color: PALETTE.accent,
            }}
          >
            Cepat, ringan, otomatis
          </div>
        </div>
      )}
    </Stage>
  );
};

const GeminiMcpVisual: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 160 } });
  const pulse = interpolate(frame % 42, [0, 41], [0, 1]);

  return (
    <Stage>
      <div
        style={{
          color: PALETTE.accent,
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: "0.14em",
          marginBottom: 44,
        }}
      >
        01 / 03 • AI CONNECTOR
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
          width: "100%",
          transform: `scale(${interpolate(pop, [0, 1], [0.84, 1])})`,
        }}
      >
        <div
          style={{
            width: 310,
            padding: "44px 20px",
            borderRadius: 32,
            backgroundColor: PALETTE.surface,
            border: `4px solid ${PALETTE.ivory}`,
            textAlign: "center",
          }}
        >
          <BrandLogo name="Gemini" size={92} />
          <div style={{ color: PALETTE.ivory, fontSize: 40, fontWeight: 900, marginTop: 20 }}>
            Gemini
          </div>
        </div>

        <svg width="120" height="44" viewBox="0 0 120 44">
          <line
            x1="8"
            y1="22"
            x2="112"
            y2="22"
            stroke={PALETTE.muted}
            strokeWidth="6"
            strokeDasharray="10 10"
          />
          <circle cx={10 + 100 * pulse} cy="22" r="11" fill={PALETTE.accent} />
        </svg>

        <div
          style={{
            width: 310,
            padding: "44px 20px",
            borderRadius: 32,
            backgroundColor: PALETTE.surface,
            border: `4px solid ${PALETTE.accent}`,
            textAlign: "center",
          }}
        >
          <BrandLogo name="GitHub" size={92} />
          <div style={{ color: PALETTE.ivory, fontSize: 38, fontWeight: 900, marginTop: 20 }}>
            GitHub MCP
          </div>
        </div>
      </div>
      <div
        style={{
          marginTop: 52,
          color: PALETTE.ivory,
          fontSize: 34,
          fontWeight: 700,
          textAlign: "center",
        }}
      >
        Tulis & push kode langsung dari chat
      </div>
    </Stage>
  );
};

const RemotionTimelineVisual: React.FC = () => {
  const frame = useCurrentFrame();
  const playhead = interpolate(frame, [0, 96], [42, 770], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tracks = [
    { label: "VIDEO", left: "4%", width: "92%", color: PALETTE.accent },
    { label: "CAPTION", left: "10%", width: "78%", color: PALETTE.ivory },
    { label: "AUDIO", left: "4%", width: "88%", color: PALETTE.accentDark },
  ];

  return (
    <Stage>
      <div
        style={{
          color: PALETTE.accent,
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: "0.14em",
          marginBottom: 24,
        }}
      >
        02 / 03 • REACT VIDEO
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          color: PALETTE.ivory,
          fontSize: 72,
          fontWeight: 900,
          marginBottom: 42,
        }}
      >
        <BrandLogo name="Remotion" size={72} />
        Remotion
      </div>
      <div
        style={{
          position: "relative",
          width: 860,
          backgroundColor: PALETTE.surface,
          border: "2px solid rgba(245, 240, 232, 0.2)",
          borderRadius: 30,
          padding: 40,
        }}
      >
        {tracks.map((track) => (
          <div key={track.label} style={{ marginBottom: 28 }}>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 22,
                color: PALETTE.muted,
                marginBottom: 10,
                fontWeight: 700,
              }}
            >
              {track.label}
            </div>
            <div
              style={{
                height: 44,
                borderRadius: 12,
                backgroundColor: PALETTE.canvas,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: track.left,
                  width: track.width,
                  top: 0,
                  bottom: 0,
                  borderRadius: 12,
                  backgroundColor: track.color,
                }}
              />
            </div>
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            top: 26,
            bottom: 26,
            left: playhead,
            width: 6,
            borderRadius: 4,
            backgroundColor: PALETTE.ivory,
            boxShadow: `0 0 18px ${PALETTE.accent}`,
          }}
        />
      </div>
      <div
        style={{
          marginTop: 42,
          color: PALETTE.muted,
          fontFamily: FONT_MONO,
          fontSize: 30,
          fontWeight: 700,
        }}
      >
        TypeScript + React → MP4
      </div>
    </Stage>
  );
};

const GithubActionsVisual: React.FC = () => {
  const frame = useCurrentFrame();
  const done = frame >= 86;
  const angle = frame * 3.8;

  return (
    <Stage>
      <div
        style={{
          color: PALETTE.accent,
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: "0.14em",
          marginBottom: 36,
        }}
      >
        03 / 03 • CLOUD CI
      </div>
      <div style={{ position: "relative", width: 280, height: 280 }}>
        <svg width="280" height="280" viewBox="0 0 280 280">
          <g transform={`translate(140 140) rotate(${done ? 0 : angle})`}>
            {Array.from({ length: 8 }).map((_, i) => (
              <rect
                key={i}
                x="-18"
                y="-124"
                width="36"
                height="48"
                rx="8"
                fill={done ? PALETTE.accent : PALETTE.ivory}
                transform={`rotate(${i * 45})`}
              />
            ))}
            <circle
              r="86"
              fill={PALETTE.surface}
              stroke={done ? PALETTE.accent : PALETTE.ivory}
              strokeWidth="12"
            />
          </g>
        </svg>
        <div
          style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}
        >
          <BrandLogo name="GitHub Actions" size={104} />
        </div>
      </div>
      <div
        style={{
          color: PALETTE.ivory,
          fontSize: 64,
          fontWeight: 900,
          marginTop: 38,
        }}
      >
        GitHub Actions
      </div>
      <div
        style={{
          marginTop: 18,
          padding: "12px 26px",
          borderRadius: 999,
          backgroundColor: done ? PALETTE.accentDark : PALETTE.surface,
          color: PALETTE.ivory,
          fontFamily: FONT_MONO,
          fontSize: 28,
          fontWeight: 700,
          border: `2px solid ${done ? PALETTE.accent : PALETTE.muted}`,
        }}
      >
        {done ? "✓ Render Selesai di Cloud" : "⟳ Rendering ubuntu-latest..."}
      </div>
    </Stage>
  );
};

const ScreenshotPromptVisual: React.FC<{ screenshotUrl?: string }> = ({
  screenshotUrl,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 150 } });
  const zoom = interpolate(frame, [0, 126], [1.0, 1.05], {
    extrapolateRight: "clamp",
  });

  return (
    <Stage>
      <div
        style={{
          marginBottom: 22,
          padding: "10px 24px",
          borderRadius: 999,
          backgroundColor: PALETTE.accentDark,
          color: PALETTE.ivory,
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: "0.12em",
        }}
      >
        PROMPT KE GEMINI
      </div>
      <div
        style={{
          width: 470,
          height: 770,
          borderRadius: 42,
          overflow: "hidden",
          border: `7px solid ${PALETTE.ivory}`,
          boxShadow: "0 26px 70px rgba(0,0,0,0.65)",
          backgroundColor: PALETTE.surface,
          transform: `scale(${interpolate(pop, [0, 1], [0.88, 1])})`,
        }}
      >
        {screenshotUrl ? (
          <Img
            src={screenshotUrl}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "top center",
              transform: `scale(${zoom})`,
            }}
          />
        ) : null}
      </div>
    </Stage>
  );
};

const RepoMockupVisual: React.FC = () => {
  const frame = useCurrentFrame();
  const files = [
    "package.json",
    "src/Root.tsx",
    "src/MainVideo.tsx",
    "src/timeline.ts",
    ".github/workflows/render-on-star.yml",
  ];

  return (
    <Stage>
      <div
        style={{
          width: 900,
          borderRadius: 32,
          backgroundColor: PALETTE.surface,
          border: `3px solid ${PALETTE.accent}`,
          padding: 44,
          boxShadow: "0 26px 68px rgba(0,0,0,0.6)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 24,
            borderBottom: "2px solid rgba(245, 240, 232, 0.14)",
            marginBottom: 28,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              color: PALETTE.ivory,
              fontSize: 38,
              fontWeight: 900,
            }}
          >
            <BrandLogo name="GitHub" size={44} />
            Remotion Repository
          </div>
          <div
            style={{
              backgroundColor: PALETTE.accentDark,
              color: PALETTE.ivory,
              fontSize: 22,
              fontWeight: 800,
              padding: "8px 18px",
              borderRadius: 999,
            }}
          >
            PUBLIC
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {files.map((file, idx) => {
            const appear = interpolate(frame, [idx * 16, idx * 16 + 14], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={file}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "18px 24px",
                  borderRadius: 18,
                  backgroundColor: PALETTE.canvas,
                  opacity: appear,
                  transform: `translateX(${interpolate(appear, [0, 1], [-24, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 999,
                    backgroundColor: PALETTE.accent,
                    flexShrink: 0,
                  }}
                />
                <div
                  style={{
                    color: PALETTE.ivory,
                    fontFamily: FONT_MONO,
                    fontSize: 28,
                    fontWeight: 700,
                  }}
                >
                  {file}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Stage>
  );
};

const StarClickVisual: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clicked = frame >= 36;
  const clickPop = clicked
    ? spring({
        frame: frame - 36,
        fps,
        config: { damping: 10, stiffness: 190 },
      })
    : 0;
  const progress = clicked
    ? interpolate(frame, [42, 128], [0, 100], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const ready = progress >= 99;

  return (
    <Stage>
      <div style={{ position: "relative", marginBottom: 56 }}>
        {clicked
          ? Array.from({ length: 10 }).map((_, i) => {
              const angle = (i / 10) * Math.PI * 2;
              const dist = interpolate(clickPop, [0, 1], [10, 160]);
              const op = interpolate(frame, [36, 72], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: 18,
                    height: 18,
                    borderRadius: 999,
                    backgroundColor: i % 2 === 0 ? PALETTE.accent : PALETTE.ivory,
                    transform: `translate(${Math.cos(angle) * dist}px, ${
                      Math.sin(angle) * dist
                    }px)`,
                    opacity: op,
                  }}
                />
              );
            })
          : null}

        <div
          style={{
            padding: "32px 68px",
            borderRadius: 999,
            backgroundColor: clicked ? PALETTE.accentDark : PALETTE.surface,
            border: `5px solid ${clicked ? PALETTE.accent : PALETTE.ivory}`,
            color: PALETTE.ivory,
            fontSize: 64,
            fontWeight: 900,
            transform: `scale(${clicked ? interpolate(clickPop, [0, 1], [0.9, 1.04]) : 1})`,
            boxShadow: clicked
              ? "0 20px 60px rgba(255, 77, 87, 0.45)"
              : "0 18px 40px rgba(0, 0, 0, 0.55)",
          }}
        >
          {clicked ? "★ STARRED" : "☆ STAR REPO"}
        </div>
      </div>

      {clicked ? (
        <div
          style={{
            width: 820,
            padding: 38,
            borderRadius: 28,
            backgroundColor: PALETTE.surface,
            border: `2px solid ${ready ? PALETTE.accent : "rgba(245,240,232,0.22)"}`,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 22,
            }}
          >
            <span style={{ color: PALETTE.ivory, fontSize: 34, fontWeight: 900 }}>
              {ready ? "✓ MP4 Siap di Releases" : "Rendering video.mp4..."}
            </span>
            <span style={{ color: PALETTE.accent, fontSize: 32, fontWeight: 900 }}>
              {Math.round(progress)}%
            </span>
          </div>
          <div
            style={{
              width: "100%",
              height: 22,
              borderRadius: 999,
              backgroundColor: PALETTE.canvas,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                backgroundColor: PALETTE.accent,
                borderRadius: 999,
              }}
            />
          </div>
        </div>
      ) : (
        <div style={{ color: PALETTE.muted, fontSize: 34, fontWeight: 700 }}>
          Klik satu tombol untuk mulai render
        </div>
      )}
    </Stage>
  );
};

const OutroClimaxVisual: React.FC<{ headline?: string; subLabel?: string }> = ({
  headline,
  subLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });

  return (
    <Stage>
      <div
        style={{
          backgroundColor: PALETTE.accentDark,
          color: PALETTE.ivory,
          fontSize: 108,
          fontWeight: 900,
          lineHeight: 0.98,
          padding: "38px 54px",
          borderRadius: 34,
          textAlign: "center",
          transform: `scale(${interpolate(pop, [0, 1], [0.82, 1])})`,
          boxShadow: "0 24px 64px rgba(0,0,0,0.6)",
        }}
      >
        {headline}
      </div>
      <div
        style={{
          marginTop: 28,
          color: PALETTE.ivory,
          fontSize: 40,
          fontWeight: 800,
          letterSpacing: "0.14em",
        }}
      >
        {subLabel}
      </div>
    </Stage>
  );
};

const OverlayLayer: React.FC<{ overlay: ClipOverlay }> = ({ overlay }) => {
  switch (overlay.type) {
    case "hook-headline":
      return (
        <TopHeadline
          subLabel={overlay.subLabel}
          headline={overlay.headline}
          showBrackets
        />
      );
    case "no-after-effects":
      return (
        <NoAfterEffectsVisual
          subLabel={overlay.subLabel}
          headline={overlay.headline}
        />
      );
    case "no-overheat-cloud":
      return <OverheatToCloudVisual />;
    case "chat-one-click":
      return (
        <>
          <TopHeadline subLabel={overlay.subLabel} headline={overlay.headline} />
          <IvoryCalloutCard
            title="Cukup Lewat Chat"
            detail="AI susun timeline, cutaway & caption"
            tag="1 KLIK"
          />
        </>
      );
    case "three-tools-intro":
      return (
        <>
          <TopHeadline subLabel={overlay.subLabel} headline={overlay.headline} />
          <IvoryCalloutCard
            title="Gemini + Remotion + CI"
            detail="Alur lengkap tanpa install berat"
            tag="STACK"
          />
        </>
      );
    case "gemini-mcp":
      return <GeminiMcpVisual />;
    case "remotion-timeline":
      return <RemotionTimelineVisual />;
    case "github-actions-gear":
      return <GithubActionsVisual />;
    case "screenshot-prompt":
      return <ScreenshotPromptVisual screenshotUrl={overlay.screenshotUrl} />;
    case "repo-mockup":
      return <RepoMockupVisual />;
    case "ready-to-render":
      return (
        <>
          <TopHeadline subLabel={overlay.subLabel} headline={overlay.headline} />
          <IvoryCalloutCard
            title="Struktur Lengkap"
            detail="Root.tsx, MainVideo.tsx & workflow"
            tag="READY"
          />
        </>
      );
    case "trigger-intro":
      return (
        <>
          <TopHeadline subLabel={overlay.subLabel} headline={overlay.headline} />
          <IvoryCalloutCard
            title="Render Otomatis"
            detail="Trigger lewat bintang di GitHub"
            tag="TRIGGER"
          />
        </>
      );
    case "star-click-render":
      return <StarClickVisual />;
    case "outro-cta":
      return (
        <OutroClimaxVisual
          subLabel={overlay.subLabel}
          headline={overlay.headline}
        />
      );
    default:
      return null;
  }
};

const ClipScene: React.FC<{ clip: ClipTimeline }> = ({ clip }) => {
  const frame = useCurrentFrame();
  let isMaroon = false;
  for (const ov of clip.overlays) {
    if (
      frame >= ov.startFrame &&
      frame < ov.startFrame + ov.durationInFrames &&
      (ov.type === "star-click-render" || ov.type === "outro-cta")
    ) {
      isMaroon = true;
    }
  }

  return (
    <AbsoluteFill>
      <CutawayCanvas maroon={isMaroon} />
      <MorphingSpeakerVideo clip={clip} />
      {clip.overlays.map((overlay) => (
        <Sequence
          key={overlay.id}
          from={overlay.startFrame}
          durationInFrames={overlay.durationInFrames}
        >
          <OverlayLayer overlay={overlay} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// Caption per kata tanpa kotak latar, putih gading tebal + sorotan merah terang #FF4D57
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
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "6px 14px",
          maxWidth: 936,
          textAlign: "center",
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
                WebkitTextStroke: isActive
                  ? "1.5px rgba(245, 240, 232, 0.85)"
                  : "1.5px rgba(11, 11, 13, 0.9)",
                textShadow: "0 4px 16px rgba(0, 0, 0, 0.95)",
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

export type MainVideoProps = {
  timeline?: TimelineConfig;
};

export const MainVideo: React.FC<MainVideoProps> = ({
  timeline = MAIN_VIDEO_TIMELINE,
}) => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(
    frame,
    [timeline.durationInFrames - 18, timeline.durationInFrames],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: timeline.palette.canvas,
        fontFamily: FONT_SANS,
      }}
    >
      {timeline.clips.map((clip) => (
        <Sequence
          key={clip.id}
          from={clip.startFrame}
          durationInFrames={clip.durationInFrames}
        >
          <ClipScene clip={clip} />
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
