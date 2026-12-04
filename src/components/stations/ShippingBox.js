import { PixelSprite } from "../pixel/PixelSprite";
import "./stations.css";

// Wooden shipping box with a slot in the lid.
// B = dark wood edge, W = wood, P = plank line, K = slot
const ROWS = [
  "BBBBBBBBBBBB",
  "BWWWWWWWWWWB",
  "BWKKKKKKKKWB",
  "BWWWWWWWWWWB",
  "BBBBBBBBBBBB",
  "BWWWWWWWWWWB",
  "BPPPPPPPPPPB",
  "BWWWWWWWWWWB",
  "BPPPPPPPPPPB",
  "BWWWWWWWWWWB",
  "BBBBBBBBBBBB",
];
const COLORS = { B: "#6b4423", W: "#b07a45", P: "#8f6034", K: "#2a1a0e" };

// A walkable square outside the field's left edge, level with the bottom row.
// Stepping onto it delivers the player's sack.
export const ShippingBox = ({ x, y, size }) => (
  <div
    className="station-square shipping-box"
    style={{ left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px` }}
  >
    <PixelSprite rows={ROWS} colors={COLORS} pixel={4} />
  </div>
);
