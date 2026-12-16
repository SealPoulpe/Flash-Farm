import { TURNIP_STEPS } from "../../game/config";
import { PixelSprite } from "../pixel/PixelSprite";
import "./Turnip.css";

// L = leaf, K = dark leaf/stem, P = coloured shoulder, U = bulb, D = soil
const SOIL = "#8b5a2b";

// Turnip varieties: each has its own colours, bulb shape (its full-grown
// radii, and how much higher than usual it sits when grown) and leaves. "fan" is three leaves; "bushy" adds two shorter, wider
// leaves low down on each side.
const VARIETIES = [
  // Classic purple-top: purple shoulder, white bulb.
  {
    colors: { L: "#7ed957", K: "#2f7a2f", P: "#9b4fa8", U: "#f4f0e8", D: SOIL },
    rx: 4,
    ry: 3.5,
    shoulder: 0.15,
    leaves: "fan",
  },
  // Golden ball: squat and wide, orange shoulder over a yellow bulb.
  {
    colors: { L: "#9ad94a", K: "#3f7a24", P: "#e08a2c", U: "#f7d65a", D: SOIL },
    rx: 4.6,
    ry: 3,
    shoulder: 0.4,
    leaves: "bushy",
  },
  // Scarlet: tall and narrow, mostly red with a pale tip.
  {
    colors: { L: "#6fcf6a", K: "#2a6e3a", P: "#c8324a", U: "#f6dde2", D: SOIL },
    rx: 3.2,
    ry: 4,
    shoulder: -0.3,
    lift: 1,
    leaves: "fan",
  },
];

const W = 13;
const H = 16;

// Builds one growth frame of a variety from shapes, for growth g in (0, 1]: a
// bulb (an ellipse, coloured on top and pale below) that swells and rises out
// of the soil, with leaves that lengthen and widen.
const buildFrame = (variety, g) => {
  const grid = Array.from({ length: H }, () => Array(W).fill("."));
  const set = (x, y, ch) => {
    if (x >= 0 && x < W && y >= 0 && y < H) grid[y][x] = ch;
  };

  // Bulb
  const cx = 6;
  let bulbTop = H;
  const rx = 0.6 + (variety.rx - 0.6) * g;
  const ry = 0.6 + (variety.ry - 0.6) * g;
  const cy = 13.5 - (2 + (variety.lift ?? 0)) * g;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
        set(x, y, y < cy - ry * variety.shoulder ? "P" : "U");
        bulbTop = Math.min(bulbTop, y);
      }
    }
  }

  // Leaves: a centre stem straight up and two that fan out to the sides.
  const top = bulbTop;
  const leafLen = Math.round(1 + 6 * g);
  for (let i = 1; i <= leafLen; i++) {
    set(cx, top - i, i === leafLen ? "L" : "K");
    if (i > 1) {
      const spread = Math.round((i - 1) * (0.4 + 0.5 * g));
      set(cx - spread, top - i + 1, "L");
      set(cx + spread, top - i + 1, "L");
      if (g > 0.5 && i > 2) {
        set(cx - spread - 1, top - i + 1, "K");
        set(cx + spread + 1, top - i + 1, "K");
      }
    }
  }

  // Bushy varieties: shorter leaves sweeping out low on each side.
  if (variety.leaves === "bushy" && g > 0.3) {
    const sideLen = Math.round(1 + 3 * g);
    for (let i = 1; i <= sideLen; i++) {
      const dx = 1 + i;
      const dy = Math.round(i * 0.5);
      set(cx - dx, top - dy, "K");
      set(cx + dx, top - dy, "K");
      set(cx - dx, top - dy - 1, "L");
      set(cx + dx, top - dy - 1, "L");
    }
  }

  // Soil covers whatever of the bulb is still underground.
  for (let y = 14; y < H; y++) for (let x = 1; x < W - 1; x++) set(x, y, "D");

  return grid.map((row) => row.join(""));
};

const FRAMES = VARIETIES.map((variety) =>
  Array.from({ length: TURNIP_STEPS }, (_, i) => buildFrame(variety, (i + 1) / TURNIP_STEPS))
);

// Which variety a turnip is, from its key, so it keeps one look as it grows.
const varietyIndex = (variantKey) => Math.abs(Number(variantKey) || 0) % VARIETIES.length;

// Sparkle positions (px from the sprite's top-left) and their twinkle offsets.
const SPARKLES = [
  { left: -6, top: 2, delay: 0 },
  { left: 36, top: 8, delay: 0.5 },
  { left: 32, top: 34, delay: 1.0 },
  { left: -4, top: 28, delay: 1.5 },
];
const SPARKLE_ROWS = [".W.", "WYW", ".W."];
const SPARKLE_COLORS = { W: "#ffffff", Y: "#ffe066" };

// A player-planted turnip of one of several varieties: the yellow seed, then growing frames, then a ripe
// turnip with twinkling sparkles around it.
export const Turnip = ({ x, y, step, variantKey }) => {
  if (step === 0) {
    return <div className="turnip-seed" style={{ left: `${x}px`, top: `${y}px` }} />;
  }
  const ripe = step === TURNIP_STEPS;
  const v = varietyIndex(variantKey);
  return (
    <div className="turnip" style={{ left: `${x}px`, top: `${y}px` }}>
      <PixelSprite rows={FRAMES[v][step - 1]} colors={VARIETIES[v].colors} />
      {ripe &&
        SPARKLES.map((s, i) => (
          <div
            key={i}
            className="sparkle"
            style={{ left: `${s.left}px`, top: `${s.top}px`, animationDelay: `${s.delay}s` }}
          >
            <PixelSprite rows={SPARKLE_ROWS} colors={SPARKLE_COLORS} pixel={2} />
          </div>
        ))}
    </div>
  );
};
