import { TURNIP_STEPS } from "../../game/config";
import { PixelSprite } from "../pixel/PixelSprite";
import "./Turnip.css";

// L = leaf, K = dark leaf/stem, P = purple shoulder, U = white bulb, D = soil
const COLORS = {
  L: "#7ed957",
  K: "#2f7a2f",
  P: "#9b4fa8",
  U: "#f4f0e8",
  D: "#8b5a2b",
};

const W = 13;
const H = 16;

// Builds one growth frame from shapes, for growth g in (0, 1]: a bulb (an
// ellipse, purple on top and white below) that swells and rises out of the
// soil, with a fan of three leaves that lengthen and widen.
const buildFrame = (g) => {
  const grid = Array.from({ length: H }, () => Array(W).fill("."));
  const set = (x, y, ch) => {
    if (x >= 0 && x < W && y >= 0 && y < H) grid[y][x] = ch;
  };

  // Bulb
  const cx = 6;
  let bulbTop = H;
  const rx = 0.6 + 3.4 * g;
  const ry = 0.6 + 2.9 * g;
  const cy = 13.5 - 2 * g;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
        set(x, y, y < cy - ry * 0.15 ? "P" : "U");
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

  // Soil covers whatever of the bulb is still underground.
  for (let y = 14; y < H; y++) for (let x = 1; x < W - 1; x++) set(x, y, "D");

  return grid.map((row) => row.join(""));
};

const FRAMES = Array.from({ length: TURNIP_STEPS }, (_, i) =>
  buildFrame((i + 1) / TURNIP_STEPS)
);

// Sparkle positions (px from the sprite's top-left) and their twinkle offsets.
const SPARKLES = [
  { left: -6, top: 2, delay: 0 },
  { left: 36, top: 8, delay: 0.5 },
  { left: 32, top: 34, delay: 1.0 },
  { left: -4, top: 28, delay: 1.5 },
];
const SPARKLE_ROWS = [".W.", "WYW", ".W."];
const SPARKLE_COLORS = { W: "#ffffff", Y: "#ffe066" };

// A player-planted turnip: the yellow seed, then growing frames, then a ripe
// turnip with twinkling sparkles around it.
export const Turnip = ({ x, y, step }) => {
  if (step === 0) {
    return <div className="turnip-seed" style={{ left: `${x}px`, top: `${y}px` }} />;
  }
  const ripe = step === TURNIP_STEPS;
  return (
    <div className="turnip" style={{ left: `${x}px`, top: `${y}px` }}>
      <PixelSprite rows={FRAMES[step - 1]} colors={COLORS} />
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
