import { VINE_CONNECT_MS, VINE_GROW_MS } from "../../game/config";
import { PixelSprite } from "../pixel/PixelSprite";
import "./vines.css";

// Distance from the plant's centre where the vine starts (just past its leaves).
// The vine is 30px long, so it ends just past the midpoint between two squares
// (about 41px), where it meets the vine growing from the partner plant.
const VINE_START_PX = 12;

// A horizontal vine pointing right. V = vine, L = leaf
const ROWS = [
  "..L.....L.",
  "VVVVVVVVVV",
  ".....L....",
];
const GROWING_COLORS = { V: "#3e9a3e", L: "#7ed957" };
const CONNECTED_COLORS = { V: "#1f5f1f", L: "#2f7a2f" };
const PIXEL = 3;

const ANGLES = { right: 0, down: 90, left: 180, up: 270 };

// A vine growing from a large plant at (x, y) toward a neighbouring large plant.
// The vine is drawn pointing right and rotated to face the given direction, so
// it stays pixel-aligned. It grows over VINE_GROW_MS from when it first appears,
// then the darker connected version fades in over the top.
export const Vine = ({ x, y, direction }) => (
  <div
    className="vine-anchor"
    style={{
      left: `${x}px`,
      top: `${y}px`,
      transform: `rotate(${ANGLES[direction]}deg)`,
    }}
  >
    <div
      className="vine"
      style={{
        left: `${VINE_START_PX}px`,
        animationDuration: `${VINE_GROW_MS}ms`,
      }}
    >
      <PixelSprite rows={ROWS} colors={GROWING_COLORS} pixel={PIXEL} />
      <div
        className="vine-connected"
        style={{
          animationDuration: `${VINE_CONNECT_MS}ms`,
          animationDelay: `${VINE_GROW_MS}ms`,
        }}
      >
        <PixelSprite rows={ROWS} colors={CONNECTED_COLORS} pixel={PIXEL} />
      </div>
    </div>
  </div>
);
