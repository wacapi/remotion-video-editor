import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const WORKBOOK_PROMO_FPS = 30;
export const WORKBOOK_PROMO_WIDTH = 1080;
export const WORKBOOK_PROMO_HEIGHT = 1920;
// Narration is 64.96s (~1949 frames) + brief CTA hold = 66s (1980 frames)
export const WORKBOOK_PROMO_DURATION_IN_FRAMES = 1980;

const PALETTE = {
  bgDark: "#0B0B0D",
  surfaceDark: "#18181C",
  maroon: "#591821",
  accentBright: "#FF4D57",
  accentDeep: "#A61B2B",
  ivory: "#F5F0E8",
  gray: "#A8A3AB",
  black: "#09090B",
};

const FONT_FAMILY =
  "'Poppins', 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif";

interface CaptionCue {
  startFrame: number;
  endFrame: number;
  text: string;
  highlight: string;
}

const CAPTION_CUES: CaptionCue[] = [
  {
    startFrame: 0,
    endFrame: 120,
    text: "Bingung cari cara seru biar anak semangat belajar",
    highlight: "cara seru",
  },
  {
    startFrame: 120,
    endFrame: 240,
    text: "angka dan huruf tanpa cepat bosan?",
    highlight: "tanpa cepat bosan?",
  },
  {
    startFrame: 240,
    endFrame: 345,
    text: "Kenalin, Workbook Angka dan Huruf!",
    highlight: "Workbook Angka dan Huruf!",
  },
  {
    startFrame: 345,
    endFrame: 465,
    text: "Aplikasi belajar interaktif langsung lewat browser.",
    highlight: "lewat browser.",
  },
  {
    startFrame: 465,
    endFrame: 615,
    text: "Ada 20 slide angka 1–20 dan 26 slide huruf A–Z",
    highlight: "20 slide angka",
  },
  {
    startFrame: 615,
    endFrame: 750,
    text: "lengkap huruf besar, kecil, dan contoh kalimat.",
    highlight: "contoh kalimat.",
  },
  {
    startFrame: 750,
    endFrame: 890,
    text: "Klik Dengarkan untuk pelafalan & pantau 46 materi.",
    highlight: "46 materi.",
  },
  {
    startFrame: 890,
    endFrame: 1060,
    text: "Si kecil bisa langsung latihan menulis menebalkan garis",
    highlight: "latihan menulis",
  },
  {
    startFrame: 1060,
    endFrame: 1230,
    text: "pakai jari, stylus, atau mouse plus warna & undo.",
    highlight: "jari, stylus, atau mouse",
  },
  {
    startFrame: 1230,
    endFrame: 1410,
    text: "Ada 12 gambar mewarnai interaktif seperti roket",
    highlight: "12 gambar mewarnai",
  },
  {
    startFrame: 1410,
    endFrame: 1525,
    text: "lengkap dengan kuas, isi warna, dan ceritakan.",
    highlight: "kuas, isi warna,",
  },
  {
    startFrame: 1525,
    endFrame: 1635,
    text: "Lalu uji pemahaman lewat Kuis Ceria yang seru.",
    highlight: "Kuis Ceria",
  },
  {
    startFrame: 1635,
    endFrame: 1785,
    text: "Semua slide bisa langsung dicetak dengan satu klik!",
    highlight: "satu klik!",
  },
  {
    startFrame: 1785,
    endFrame: 1980,
    text: "Yuk, coba sekarang dan buat belajar jadi menyenangkan!",
    highlight: "coba sekarang",
  },
];

const SubtleGrid: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundImage:
        "linear-gradient(rgba(245,240,232,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(245,240,232,0.06) 1px, transparent 1px)",
      backgroundSize: "72px 72px",
      pointerEvents: "none",
    }}
  />
);

const CornerBrackets: React.FC<{ opacity: number }> = ({ opacity }) => {
  const size = 56;
  const stroke = 6;
  const common: React.CSSProperties = {
    position: "absolute",
    width: size,
    height: size,
    borderColor: PALETTE.ivory,
    borderStyle: "solid",
    opacity,
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          ...common,
          top: 90,
          left: 60,
          borderWidth: `${stroke}px 0 0 ${stroke}px`,
          borderRadius: "10px 0 0 0",
        }}
      />
      <div
        style={{
          ...common,
          top: 90,
          right: 60,
          borderWidth: `${stroke}px ${stroke}px 0 0`,
          borderRadius: "0 10px 0 0",
        }}
      />
      <div
        style={{
          ...common,
          bottom: 330,
          left: 60,
          borderWidth: `0 0 ${stroke}px ${stroke}px`,
          borderRadius: "0 0 0 10px",
        }}
      />
      <div
        style={{
          ...common,
          bottom: 330,
          right: 60,
          borderWidth: `0 ${stroke}px ${stroke}px 0`,
          borderRadius: "0 0 10px 0",
        }}
      />
    </AbsoluteFill>
  );
};

const SceneBadge: React.FC<{ text: string; dark?: boolean }> = ({
  text,
  dark = false,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      padding: "12px 24px",
      borderRadius: 999,
      backgroundColor: dark ? PALETTE.accentDeep : PALETTE.ivory,
      color: dark ? PALETTE.ivory : PALETTE.accentDeep,
      fontSize: 28,
      fontWeight: 800,
      letterSpacing: 1.4,
      textTransform: "uppercase",
      boxShadow: "0 10px 28px rgba(0,0,0,0.35)",
    }}
  >
    <span
      style={{
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: dark ? PALETTE.accentBright : PALETTE.accentDeep,
      }}
    />
    {text}
  </div>
);

const BackgroundPhoto: React.FC<{
  src: string;
  duration: number;
  zoomFrom?: number;
  zoomTo?: number;
  darken?: number;
}> = ({ src, duration, zoomFrom = 1.0, zoomTo = 1.08, darken = 0.45 }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, duration], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.bgDark }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(11,11,13,${darken + 0.25}) 0%, rgba(11,11,13,${darken - 0.15}) 45%, rgba(11,11,13,${darken + 0.35}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// Scene 1: Hook (0–240 frames)
const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });
  const y = interpolate(pop, [0, 1], [40, 0]);
  const bracketsOpacity = interpolate(frame, [8, 22], [0, 0.9], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <BackgroundPhoto
        src="footage/workbook-angka-huruf/b-roll/anak_belajar_tablet.jpg"
        duration={240}
        zoomFrom={1.0}
        zoomTo={1.09}
        darken={0.42}
      />
      <CornerBrackets opacity={bracketsOpacity} />
      <div
        style={{
          position: "absolute",
          top: 160,
          left: 80,
          right: 80,
          transform: `translateY(${y}px)`,
          opacity: pop,
        }}
      >
        <SceneBadge text="Belajar Anak Lebih Seru" dark />
        <div
          style={{
            marginTop: 28,
            fontSize: 96,
            fontWeight: 900,
            lineHeight: 1.05,
            color: PALETTE.ivory,
            textShadow: "0 12px 32px rgba(0,0,0,0.65)",
          }}
        >
          Angka &amp; Huruf
          <br />
          <span style={{ color: PALETTE.accentBright }}>Tanpa Bosan?</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Scene 2: Cutaway Intro App (240–465 frames, local 0–225)
const IntroCutawayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardPop = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 15, stiffness: 150 },
  });
  const chips = ["Angka 1–20", "Huruf A–Z", "Tracing", "Mewarnai", "Kuis"];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, ${PALETTE.maroon} 0%, ${PALETTE.bgDark} 70%)`,
      }}
    >
      <SubtleGrid />
      <div
        style={{
          position: "absolute",
          top: 190,
          left: 80,
          right: 80,
          textAlign: "center",
        }}
      >
        <SceneBadge text="Kenalan Yuk" />
        <div
          style={{
            marginTop: 52,
            fontSize: 102,
            fontWeight: 900,
            lineHeight: 1.05,
            color: PALETTE.ivory,
            transform: `scale(${interpolate(cardPop, [0, 1], [0.9, 1])})`,
            opacity: cardPop,
          }}
        >
          Workbook
          <br />
          <span
            style={{
              display: "inline-block",
              marginTop: 14,
              padding: "12px 36px",
              borderRadius: 24,
              backgroundColor: PALETTE.accentDeep,
              color: PALETTE.ivory,
              fontSize: 82,
              boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
            }}
          >
            Angka &amp; Huruf
          </span>
        </div>

        <div
          style={{
            marginTop: 48,
            fontSize: 38,
            fontWeight: 600,
            color: PALETTE.gray,
          }}
        >
          Belajar interaktif langsung dari browser
        </div>

        <div
          style={{
            marginTop: 64,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 18,
          }}
        >
          {chips.map((label, idx) => {
            const delay = 24 + idx * 10;
            const p = spring({
              frame: Math.max(0, frame - delay),
              fps,
              config: { damping: 14, stiffness: 180 },
            });
            return (
              <div
                key={label}
                style={{
                  padding: "16px 30px",
                  borderRadius: 18,
                  backgroundColor: PALETTE.ivory,
                  color: PALETTE.black,
                  fontSize: 32,
                  fontWeight: 800,
                  transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px) scale(${p})`,
                  opacity: p,
                  boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
                }}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Scene 3: Angka 1–20 & Huruf A–Z + Progres (465–890 frames, local 0–425)
const NumbersAndLettersScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const showLetters = frame >= 200;
  const progressValue = Math.round(
    interpolate(frame, [260, 390], [0, 46], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const progressPct = (progressValue / 46) * 100;
  const cardIn = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  return (
    <AbsoluteFill>
      {showLetters ? (
        <BackgroundPhoto
          src="footage/workbook-angka-huruf/b-roll/anak_belajar_huruf.jpg"
          duration={225}
          zoomFrom={1.0}
          zoomTo={1.07}
          darken={0.48}
        />
      ) : (
        <BackgroundPhoto
          src="footage/workbook-angka-huruf/b-roll/balok_angka_edukasi.jpg"
          duration={200}
          zoomFrom={1.0}
          zoomTo={1.08}
          darken={0.48}
        />
      )}

      <div style={{ position: "absolute", top: 140, left: 72, right: 72 }}>
        <SceneBadge
          text={showLetters ? "26 Slide Huruf A–Z" : "20 Slide Angka 1–20"}
          dark
        />
        <div
          style={{
            marginTop: 24,
            fontSize: 80,
            fontWeight: 900,
            color: PALETTE.ivory,
            lineHeight: 1.08,
            textShadow: "0 10px 28px rgba(0,0,0,0.65)",
          }}
        >
          {showLetters ? "Huruf Besar & Kecil" : "Hitung & Lafalkan"}
        </div>
      </div>

      {/* Feature Card in safe zone y: 980–1380 */}
      <div
        style={{
          position: "absolute",
          top: 960,
          left: 72,
          right: 72,
          backgroundColor: PALETTE.ivory,
          borderRadius: 32,
          padding: "36px 40px",
          boxShadow: "0 20px 52px rgba(0,0,0,0.5)",
          transform: `translateY(${interpolate(cardIn, [0, 1], [50, 0])}px)`,
          opacity: cardIn,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: PALETTE.accentDeep,
                textTransform: "uppercase",
              }}
            >
              {showLetters ? "Slide Huruf A" : "Slide Angka 1"}
            </div>
            <div
              style={{
                fontSize: 82,
                fontWeight: 900,
                color: PALETTE.black,
                lineHeight: 1.1,
              }}
            >
              {showLetters ? "A a — Apel" : "1 — Satu"}
            </div>
            <div
              style={{
                marginTop: 6,
                fontSize: 30,
                fontWeight: 600,
                color: "#3F3F46",
              }}
            >
              {showLetters
                ? '"Aku suka makan apel merah."'
                : "Ayo hitung 1 bintang."}
            </div>
          </div>
          <div
            style={{
              padding: "18px 26px",
              borderRadius: 20,
              backgroundColor: PALETTE.accentDeep,
              color: PALETTE.ivory,
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            🔊 Dengarkan
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ marginTop: 32 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 28,
              fontWeight: 800,
              color: PALETTE.black,
              marginBottom: 12,
            }}
          >
            <span>Progres Belajar</span>
            <span style={{ color: PALETTE.accentDeep }}>
              {progressValue} / 46 Selesai
            </span>
          </div>
          <div
            style={{
              width: "100%",
              height: 22,
              borderRadius: 12,
              backgroundColor: "#DED7CC",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progressPct}%`,
                height: "100%",
                backgroundColor: PALETTE.accentBright,
                borderRadius: 12,
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Scene 4: Latihan Menulis / Tracing (890–1230 frames, local 0–340)
const TracingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const strokeDashOffset = interpolate(frame, [40, 220], [520, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardIn = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const colors = ["#2563EB", "#EC4899", "#16A34A", "#F97316", "#9333EA"];

  return (
    <AbsoluteFill>
      <BackgroundPhoto
        src="footage/workbook-angka-huruf/b-roll/anak_latihan_menulis.jpg"
        duration={340}
        zoomFrom={1.0}
        zoomTo={1.07}
        darken={0.48}
      />

      <div style={{ position: "absolute", top: 140, left: 72, right: 72 }}>
        <SceneBadge text="Latihan Menulis (Tracing)" dark />
        <div
          style={{
            marginTop: 24,
            fontSize: 80,
            fontWeight: 900,
            color: PALETTE.ivory,
            lineHeight: 1.08,
            textShadow: "0 10px 28px rgba(0,0,0,0.65)",
          }}
        >
          Tebalkan Garis
          <br />
          <span style={{ color: PALETTE.accentBright }}>Jari / Stylus / Mouse</span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 900,
          left: 72,
          right: 72,
          backgroundColor: PALETTE.ivory,
          borderRadius: 32,
          padding: "36px 40px",
          boxShadow: "0 20px 52px rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          gap: 36,
          transform: `translateY(${interpolate(cardIn, [0, 1], [50, 0])}px)`,
          opacity: cardIn,
        }}
      >
        <svg width="260" height="260" viewBox="0 0 260 260">
          <rect
            width="260"
            height="260"
            rx="24"
            fill="#FFFFFF"
            stroke="#E4DDD3"
            strokeWidth="4"
          />
          <path
            d="M130 36 L58 220 M130 36 L202 220 M86 156 L174 156"
            fill="none"
            stroke="#C7C1B8"
            strokeWidth="18"
            strokeLinecap="round"
            strokeDasharray="14 14"
          />
          <path
            d="M130 36 L58 220 M130 36 L202 220 M86 156 L174 156"
            fill="none"
            stroke={PALETTE.accentDeep}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray="520"
            strokeDashoffset={strokeDashOffset}
          />
        </svg>

        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 34,
              fontWeight: 900,
              color: PALETTE.black,
            }}
          >
            Tebalkan Huruf A
          </div>
          <div
            style={{
              marginTop: 18,
              display: "flex",
              gap: 14,
            }}
          >
            {colors.map((c) => (
              <div
                key={c}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: c,
                  border: "4px solid #FFFFFF",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
                }}
              />
            ))}
          </div>
          <div
            style={{
              marginTop: 24,
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            {["Panduan Aktif", "Tebal Garis", "↶ Undo", "Hapus"].map((tool) => (
              <span
                key={tool}
                style={{
                  padding: "10px 18px",
                  borderRadius: 12,
                  backgroundColor: "#EFE9DF",
                  color: PALETTE.black,
                  fontSize: 24,
                  fontWeight: 700,
                }}
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Scene 5: Mewarnai & Kuis Ceria (1230–1635 frames, local 0–405)
const ColoringAndQuizScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const showQuiz = frame >= 245;
  const quizPop = spring({
    frame: Math.max(0, frame - 245),
    fps,
    config: { damping: 14, stiffness: 160 },
  });
  const selectedAnswer = frame >= 320;

  return (
    <AbsoluteFill>
      {showQuiz ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 40%, ${PALETTE.maroon} 0%, ${PALETTE.bgDark} 75%)`,
          }}
        >
          <SubtleGrid />
        </AbsoluteFill>
      ) : (
        <BackgroundPhoto
          src="footage/workbook-angka-huruf/b-roll/anak_mewarnai_kreatif.jpg"
          duration={245}
          zoomFrom={1.0}
          zoomTo={1.08}
          darken={0.45}
        />
      )}

      <div style={{ position: "absolute", top: 140, left: 72, right: 72 }}>
        <SceneBadge
          text={showQuiz ? "Kuis Ceria Interaktif" : "12 Gambar Mewarnai"}
          dark={!showQuiz}
        />
        <div
          style={{
            marginTop: 24,
            fontSize: 80,
            fontWeight: 900,
            color: PALETTE.ivory,
            lineHeight: 1.08,
            textShadow: "0 10px 28px rgba(0,0,0,0.6)",
          }}
        >
          {showQuiz ? "Uji Pemahaman" : "Mewarnai Roket"}
          <br />
          <span style={{ color: PALETTE.accentBright }}>
            {showQuiz ? "Sambil Bermain" : "& 11 Gambar Lainnya"}
          </span>
        </div>
      </div>

      {!showQuiz ? (
        <div
          style={{
            position: "absolute",
            top: 980,
            left: 72,
            right: 72,
            backgroundColor: PALETTE.ivory,
            borderRadius: 32,
            padding: "34px 40px",
            boxShadow: "0 20px 52px rgba(0,0,0,0.5)",
          }}
        >
          <div
            style={{
              fontSize: 38,
              fontWeight: 900,
              color: PALETTE.black,
            }}
          >
            🚀 Gambar 1 dari 12: Mewarnai Roket
          </div>
          <div
            style={{
              marginTop: 22,
              display: "flex",
              flexWrap: "wrap",
              gap: 14,
            }}
          >
            {["🪣 Isi Warna", "🖌 Kuas", "🧽 Hapus", "🔊 Ceritakan"].map(
              (item) => (
                <span
                  key={item}
                  style={{
                    padding: "14px 24px",
                    borderRadius: 16,
                    backgroundColor: PALETTE.accentDeep,
                    color: PALETTE.ivory,
                    fontSize: 28,
                    fontWeight: 800,
                  }}
                >
                  {item}
                </span>
              )
            )}
          </div>
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            top: 560,
            left: 72,
            right: 72,
            backgroundColor: PALETTE.ivory,
            borderRadius: 36,
            padding: "48px 44px",
            textAlign: "center",
            boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
            transform: `scale(${interpolate(quizPop, [0, 1], [0.9, 1])})`,
            opacity: quizPop,
          }}
        >
          <div
            style={{
              fontSize: 42,
              fontWeight: 900,
              color: PALETTE.black,
            }}
          >
            Ada berapa hati?
          </div>
          <div
            style={{
              marginTop: 32,
              fontSize: 82,
              letterSpacing: 14,
            }}
          >
            ❤️❤️❤️❤️❤️
          </div>
          <div
            style={{
              marginTop: 44,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 24,
            }}
          >
            {["3", "5", "1", "2"].map((opt) => {
              const isCorrect = opt === "5" && selectedAnswer;
              return (
                <div
                  key={opt}
                  style={{
                    padding: "28px 0",
                    borderRadius: 24,
                    backgroundColor: isCorrect ? "#16A34A" : "#EFE9DF",
                    color: isCorrect ? "#FFFFFF" : PALETTE.black,
                    fontSize: 54,
                    fontWeight: 900,
                    transform: isCorrect ? "scale(1.04)" : "scale(1)",
                    boxShadow: isCorrect
                      ? "0 12px 28px rgba(22,163,74,0.45)"
                      : "none",
                  }}
                >
                  {opt} {isCorrect ? "✓" : ""}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// Scene 6: CTA Climax (1635–1980 frames, local 0–345)
const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 14, stiffness: 150 },
  });
  const fadeOut = interpolate(frame, [320, 345], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 42%, ${PALETTE.maroon} 0%, ${PALETTE.bgDark} 72%)`,
        opacity: fadeOut,
      }}
    >
      <SubtleGrid />
      <div
        style={{
          position: "absolute",
          top: 260,
          left: 80,
          right: 80,
          textAlign: "center",
          transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
          opacity: pop,
        }}
      >
        <SceneBadge text="Bonus Fitur Praktis" />
        <div
          style={{
            marginTop: 48,
            fontSize: 96,
            fontWeight: 900,
            color: PALETTE.ivory,
            lineHeight: 1.08,
          }}
        >
          1 Klik
          <br />
          <span
            style={{
              display: "inline-block",
              marginTop: 18,
              padding: "16px 38px",
              borderRadius: 24,
              backgroundColor: PALETTE.accentDeep,
              color: PALETTE.ivory,
              fontSize: 66,
            }}
          >
            CETAK SEMUA SLIDE
          </span>
        </div>

        <div
          style={{
            marginTop: 72,
            padding: "32px 40px",
            borderRadius: 28,
            backgroundColor: PALETTE.ivory,
            color: PALETTE.black,
            boxShadow: "0 20px 54px rgba(0,0,0,0.5)",
          }}
        >
          <div
            style={{
              fontSize: 38,
              fontWeight: 900,
              color: PALETTE.accentDeep,
            }}
          >
            Coba Sekarang di Browser
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: 30,
              fontWeight: 700,
              color: "#27272A",
            }}
          >
            Workbook Angka (1–20) &amp; Huruf (A–Z)
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const CaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = CAPTION_CUES.find(
    (c) => frame >= c.startFrame && frame < c.endFrame
  );
  if (!cue) {
    return null;
  }

  const idx = cue.text.indexOf(cue.highlight);
  const before = idx >= 0 ? cue.text.slice(0, idx) : cue.text;
  const hit = idx >= 0 ? cue.highlight : "";
  const after = idx >= 0 ? cue.text.slice(idx + cue.highlight.length) : "";

  return (
    <div
      style={{
        position: "absolute",
        top: 1465,
        left: 72,
        right: 72,
        textAlign: "center",
        fontSize: 48,
        fontWeight: 900,
        lineHeight: 1.24,
        color: PALETTE.ivory,
        textShadow:
          "-2px -2px 0 #0B0B0D, 2px -2px 0 #0B0B0D, -2px 2px 0 #0B0B0D, 2px 2px 0 #0B0B0D, 0 8px 24px rgba(0,0,0,0.85)",
        zIndex: 50,
      }}
    >
      <span>{before}</span>
      {hit ? <span style={{ color: PALETTE.accentBright }}>{hit}</span> : null}
      <span>{after}</span>
    </div>
  );
};

export const WorkbookPromo: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.bgDark,
        fontFamily: FONT_FAMILY,
      }}
    >
      <Audio src={staticFile("footage/narasi_workbook_angka_huruf.wav")} />

      <Sequence from={0} durationInFrames={240}>
        <HookScene />
      </Sequence>
      <Sequence from={240} durationInFrames={225}>
        <IntroCutawayScene />
      </Sequence>
      <Sequence from={465} durationInFrames={425}>
        <NumbersAndLettersScene />
      </Sequence>
      <Sequence from={890} durationInFrames={340}>
        <TracingScene />
      </Sequence>
      <Sequence from={1230} durationInFrames={405}>
        <ColoringAndQuizScene />
      </Sequence>
      <Sequence from={1635} durationInFrames={345}>
        <CtaScene />
      </Sequence>

      <CaptionOverlay />
    </AbsoluteFill>
  );
};
