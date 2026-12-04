import { GIANT_HITS } from "../../game/config";
import { PixelSprite } from "../pixel/PixelSprite";
import { Choppable } from "./Choppable";
import "./plants.css";

// Palette for the giant plant. L = leaf, G = stem, D = soil, F = petal,
// Y = flower centre
const COLORS = {
  L: "#7ed957",
  G: "#3e9a3e",
  D: "#8b5a2b",
  F: "#ff7eb6",
  Y: "#ffe066",
};

// Giant plant: an overgrown, unkempt tangle. Built from shapes rather than drawn
// by hand: a ragged canopy with stray leaves and a few wilted ones, uneven
// flowers (some missing petals), vines hanging down, a crooked trunk, weeds,
// and patchy soil. A fixed pseudo-random pattern keeps the mess the same
// every time. K = dark leaf, W = wilted leaf, R = soil clump
const GIANT_COLORS = { ...COLORS, K: "#2f7a2f", W: "#8f8a3a", R: "#6b4423" };
const GIANT_SIZE = 24;
const GIANT_FLOWERS = [
  [5, 4], [12, 2], [18, 5], [8, 9], [15, 10], [3, 12], [20, 13], [11, 14],
];
// Hanging vines: [x, first row, length]
const GIANT_TENDRILS = [
  [2, 13, 6], [6, 16, 4], [16, 16, 5], [21, 14, 7],
];
const GIANT_WEEDS = [2, 5, 8, 15, 18, 21];

// Deterministic noise in [0, 1) for a pixel, so the mess doesn't change.
const noise = (x, y, salt = 0) => {
  const n = Math.sin(x * 12.9898 + y * 78.233 + salt * 37.719) * 43758.5453;
  return n - Math.floor(n);
};

const buildGiantRows = () => {
  const grid = Array.from({ length: GIANT_SIZE }, () => Array(GIANT_SIZE).fill("."));
  const set = (x, y, ch) => {
    if (x >= 0 && x < GIANT_SIZE && y >= 0 && y < GIANT_SIZE) grid[y][x] = ch;
  };

  // Canopy: an ellipse with a ragged edge, plus stray leaves just outside it.
  const cx = 11.5, cy = 9, rx = 11, ry = 8.5;
  for (let y = 0; y < GIANT_SIZE; y++) {
    for (let x = 0; x < GIANT_SIZE; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      const edge = 1 + (noise(x, y) - 0.5) * 0.6;
      if (d <= edge) {
        const r = noise(x, y, 1);
        set(x, y, r < 0.07 ? "W" : r < 0.35 || d > edge - 0.25 ? "K" : "L");
      } else if (d < 1.5 && noise(x, y, 2) < 0.12) {
        set(x, y, noise(x, y, 3) < 0.3 ? "W" : "K");
      }
    }
  }

  // Crooked trunk: leans one pixel to the right partway down.
  for (let y = 15; y < 22; y++) {
    const lean = y < 18 ? 0 : 1;
    for (let x = 10; x <= 12; x++) set(x + lean, y, "G");
  }

  // Hanging vines that wander a pixel left or right as they droop.
  GIANT_TENDRILS.forEach(([x0, y0, len]) => {
    let x = x0;
    for (let i = 0; i < len; i++) {
      if (i > 0 && noise(x0, i, 4) < 0.3) x += noise(x0, i, 5) < 0.5 ? -1 : 1;
      set(x, y0 + i, noise(x0, i, 6) < 0.25 ? "L" : "G");
    }
  });

  // Patchy soil with clumps and gaps along the top edge.
  for (let x = 2; x <= 21; x++) {
    set(x, 23, noise(x, 23, 7) < 0.2 ? "R" : "D");
    if (noise(x, 22, 8) > 0.2) set(x, 22, noise(x, 22, 9) < 0.25 ? "R" : "D");
  }

  // Weeds poking up out of the soil, of uneven heights.
  GIANT_WEEDS.forEach((x) => {
    const h = 1 + Math.floor(noise(x, 0, 10) * 3);
    for (let i = 1; i <= h; i++) set(x, 22 - i, i === h ? "L" : "K");
    if (h > 1) set(x + (noise(x, 1, 11) < 0.5 ? -1 : 1), 22 - h, "L");
  });

  // Flowers: a yellow centre with pink petals, some of which have fallen off.
  GIANT_FLOWERS.forEach(([x, y], i) => {
    set(x, y, "Y");
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy], j) => {
      if (noise(i, j, 12) > 0.3) set(x + dx, y + dy, "F");
    });
  });

  return grid.map((row) => row.join(""));
};
const GIANT_ROWS = buildGiantRows();

// A merged giant plant, centred on the middle of its 2x2 area.
export const GiantPlant = ({ x, y, hits }) => (
  <div className="plant" style={{ left: `${x}px`, top: `${y}px` }}>
    <Choppable hits={hits} maxHits={GIANT_HITS}>
      <PixelSprite rows={GIANT_ROWS} colors={GIANT_COLORS} pixel={5} />
    </Choppable>
  </div>
);
