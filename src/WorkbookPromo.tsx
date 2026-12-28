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
// Exact narration length: 64.96s (1949 frames @ 30fps) + ~1s CTA hold = 1980 frames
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
}

// Frame ranges measured directly from narasi_workbook_angka_huruf.wav (RMS pause analysis @ 30fps)
const CAPTION_CUES: CaptionCue[] = [
  // Seg 01: 0.05s -> 4.70s (frames 2 -> 141)
  {
    startFrame: 0,
    endFrame: 78,
    text: "Bingung cari cara seru biar anak semangat",
  },
  {
    startFrame: 78,
    endFrame: 150,
    text: "belajar angka & huruf tanpa cepat bosan?",
  },
  // Seg 02+03: 5.20s -> 7.45s (frames 156 -> 224)
  {
    startFrame: 156,
    endFrame: 232,
    text: "Kenalin, Workbook Angka dan Huruf!",
  },
  // Seg 04: 8.05s -> 12.10s (frames 242 -> 363)
  {
    startFrame: 242,
    endFrame: 310,
    text: "Aplikasi belajar interaktif yang bisa",
  },
  {
    startFrame: 310,
    endFrame: 374,
    text: "langsung diakses lewat browser.",
  },
  // Seg 05: 12.65s -> 15.85s (frames 380 -> 476)
  {
    startFrame: 380,
    endFrame: 482,
    text: "Di dalamnya ada 20 slide angka 1 sampai 20,",
  },
  // Seg 06: 16.20s -> 18.35s (frames 486 -> 550)
  {
    startFrame: 486,
    endFrame: 556,
    text: "dan 26 slide huruf A sampai Z,",
  },
  // Seg 07+08+09: 18.70s -> 22.95s (frames 561 -> 688)
  {
    startFrame: 561,
    endFrame: 635,
    text: "lengkap huruf besar, huruf kecil,",
  },
  {
    startFrame: 635,
    endFrame: 698,
    text: "serta contoh kalimat sederhana.",
  },
  // Seg 10: 23.55s -> 26.50s (frames 706 -> 795)
  {
    startFrame: 706,
    endFrame: 800,
    text: "Klik tombol Dengarkan untuk melatih pelafalan,",
  },
  // Seg 11: 26.75s -> 31.25s (frames 802 -> 938)
  {
    startFrame: 802,
    endFrame: 874,
    text: "lalu tandai selesai untuk memantau progres",
  },
  {
    startFrame: 874,
    endFrame: 948,
    text: "belajar hingga 46 materi.",
  },
  // Seg 12: 31.88s -> 37.44s (frames 956 -> 1123)
  {
    startFrame: 956,
    endFrame: 1044,
    text: "Gak cuma membaca, si kecil juga bisa",
  },
  {
    startFrame: 1044,
    endFrame: 1128,
    text: "latihan menulis menebalkan garis panduan",
  },
  // Seg 13: 37.72s -> 38.90s (frames 1132 -> 1167)
  {
    startFrame: 1132,
    endFrame: 1176,
    text: "pakai jari, stylus, atau mouse.",
  },
  // Seg 14: 39.32s -> 40.70s (frames 1180 -> 1221)
  {
    startFrame: 1180,
    endFrame: 1228,
    text: "Lengkap dengan pilihan warna,",
  },
  // Seg 15: 41.08s -> 43.50s (frames 1232 -> 1305)
  {
    startFrame: 1232,
    endFrame: 1318,
    text: "pengatur ketebalan garis, & tombol undo.",
  },
  // Seg 16: 44.22s -> 48.52s (frames 1327 -> 1456)
  {
    startFrame: 1327,
    endFrame: 1464,
    text: "Ada juga 12 gambar mewarnai interaktif seperti roket,",
  },
  // Seg 17: 49.00s -> 52.38s (frames 1470 -> 1571)
  {
    startFrame: 1470,
    endFrame: 1584,
    text: "lengkap kuas, isi warna, & fitur ceritakan.",
  },
  // Seg 18: 53.06s -> 55.74s (frames 1592 -> 1672)
  {
    startFrame: 1592,
    endFrame: 1684,
    text: "Lalu uji pemahaman lewat Kuis Ceria yang seru.",
  },
  // Seg 19+20: 56.36s -> 60.10s (frames 1691 -> 1803)
  {
    startFrame: 1691,
    endFrame: 1814,
    text: "Hebatnya lagi, semua slide bisa dicetak dengan 1 klik!",
  },
  // Seg 21+22: 60.70s -> 64.80s (frames 1821 -> 1944)
  {
    startFrame: 1821,
    endFrame: 1882,
    text: "Yuk, coba sekarang dan buat momen",
  },
  {
    startFrame: 1882,
    endFrame: 1965,
    text: "belajar si kecil jauh lebih menyenangkan!",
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

// Scene 1: Hook (0–156 frames | 0.00s -> 5.20s)
const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });
  const y = interpolate(pop, [0, 1], [40, 0]);
  const bracketsOpacity = interpolate(frame, [6, 20], [0, 0.9], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <BackgroundPhoto
        src="footage/workbook-angka-huruf/b-roll/anak_belajar_tablet.jpg"
        duration={156}
        zoomFrom={1.0}
        zoomTo={1.08}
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

// Scene 2: Cutaway Intro App (156–380 frames | 5.20s -> 12.67s, local 0–224)
const IntroCutawayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardPop = spring({
    frame: Math.max(0, frame - 4),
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
            const delay = 60 + idx * 14;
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

// Scene 3: Angka 1–20 & Huruf A–Z + Progres (380–956 frames | 12.67s -> 31.87s, local 0–576)
const NumbersAndLettersScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Local 106 = global 486 (16.20s): "dan 26 slide huruf A sampai Z"
  const showLetters = frame >= 106;
  // Local 326 = global 706 (23.55s): "Klik tombol Dengarkan..."
  const audioPulse =
    frame >= 326 && frame < 416
      ? 1 + 0.08 * Math.sin(((frame - 326) / 6) * Math.PI)
      : 1;
  // Local 422 -> 540 (global 802 -> 920): "...memantau progres belajar hingga 46 materi"
  const progressValue = Math.round(
    interpolate(frame, [422, 540], [0, 46], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const progressPct = (progressValue / 46) * 100;
  const cardIn = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  return (
    <AbsoluteFill>
      {showLetters ? (
        <BackgroundPhoto
          src="footage/workbook-angka-huruf/b-roll/anak_belajar_huruf.jpg"
          duration={470}
          zoomFrom={1.0}
          zoomTo={1.07}
          darken={0.48}
        />
      ) : (
        <BackgroundPhoto
          src="footage/workbook-angka-huruf/b-roll/balok_angka_edukasi.jpg"
          duration={106}
          zoomFrom={1.0}
          zoomTo={1.07}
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

      {/* Feature Card in safe zone y: 960–1380 */}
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
              backgroundColor:
                frame >= 326 ? PALETTE.accentBright : PALETTE.accentDeep,
              color: PALETTE.ivory,
              fontSize: 28,
              fontWeight: 800,
              transform: `scale(${audioPulse})`,
              boxShadow:
                frame >= 326
                  ? "0 10px 26px rgba(255,77,87,0.45)"
                  : "0 6px 14px rgba(0,0,0,0.2)",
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

// Scene 4: Latihan Menulis / Tracing (956–1327 frames | 31.87s -> 44.23s, local 0–371)
const TracingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Stroke completes right as "menebalkan garis panduan pakai jari, stylus, atau mouse" ends (~local 220)
  const strokeDashOffset = interpolate(frame, [45, 215], [520, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardIn = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const colors = ["#2563EB", "#EC4899", "#16A34A", "#F97316", "#9333EA"];

  return (
    <AbsoluteFill>
      <BackgroundPhoto
        src="footage/workbook-angka-huruf/b-roll/anak_latihan_menulis.jpg"
        duration={371}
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
          <span style={{ color: PALETTE.accentBright }}>
            Jari / Stylus / Mouse
          </span>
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
            {colors.map((c, idx) => {
              // Color dots pop when "pilihan warna" is spoken (~local 224)
              const dotScale =
                frame >= 224 + idx * 4
                  ? spring({
                      frame: frame - (224 + idx * 4),
                      fps,
                      config: { damping: 12, stiffness: 200 },
                    })
                  : 0.7;
              return (
                <div
                  key={c}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: c,
                    border: "4px solid #FFFFFF",
                    transform: `scale(${dotScale})`,
                    boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
                  }}
                />
              );
            })}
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

// Scene 5: Mewarnai & Kuis Ceria (1327–1691 frames | 44.23s -> 56.37s, local 0–364)
const ColoringAndQuizScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Local 265 = global 1592 (53.06s): "Lalu uji pemahaman lewat Kuis Ceria yang seru."
  const showQuiz = frame >= 265;
  const quizPop = spring({
    frame: Math.max(0, frame - 265),
    fps,
    config: { damping: 14, stiffness: 160 },
  });
  const selectedAnswer = frame >= 315;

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
          duration={265}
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

// Scene 6: CTA Climax (1691–1980 frames | 56.37s -> 66.00s, local 0–289)
const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 150 },
  });
  const fadeOut = interpolate(frame, [264, 289], [1, 0], {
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

// Progressive word-by-word highlight synced proportionally across each exact RMS segment
const CaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = CAPTION_CUES.find(
    (c) => frame >= c.startFrame && frame < c.endFrame
  );
  if (!cue) {
    return null;
  }

  const words = cue.text.split(" ");
  const progress = interpolate(
    frame,
    [cue.startFrame, Math.max(cue.startFrame + 1, cue.endFrame - 4)],
    [0, words.length],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const activeIdx = Math.min(words.length - 1, Math.floor(progress));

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
      {words.map((word, idx) => (
        <span
          key={`${cue.startFrame}-${idx}`}
          style={{
            color: idx === activeIdx ? PALETTE.accentBright : PALETTE.ivory,
            marginRight: idx < words.length - 1 ? 10 : 0,
            display: "inline-block",
          }}
        >
          {word}
        </span>
      ))}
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

      <Sequence from={0} durationInFrames={156}>
        <HookScene />
      </Sequence>
      <Sequence from={156} durationInFrames={224}>
        <IntroCutawayScene />
      </Sequence>
      <Sequence from={380} durationInFrames={576}>
        <NumbersAndLettersScene />
      </Sequence>
      <Sequence from={956} durationInFrames={371}>
        <TracingScene />
      </Sequence>
      <Sequence from={1327} durationInFrames={364}>
        <ColoringAndQuizScene />
      </Sequence>
      <Sequence from={1691} durationInFrames={289}>
        <CtaScene />
      </Sequence>

      <CaptionOverlay />
    </AbsoluteFill>
  );
};
