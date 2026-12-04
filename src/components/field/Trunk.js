import { TRUNK_HITS } from "../../game/config";
import { PixelSprite } from "../pixel/PixelSprite";
import { Choppable } from "./Choppable";
import "./Trunk.css";

// A cut tree stump seen from slightly above: ringed top, bark sides, roots.
// B = bark, b = dark bark, R = light wood, r = growth ring
const ROWS = [
  "...BBBBBBB...",
  ".BBRRRRRRRBB.",
  "BRRrrrrrrrRRB",
  "BRrRRRRRRRrRB",
  "BRrRRrrrRRrRB",
  "BRrRRRRRRRrRB",
  "BRRrrrrrrrRRB",
  "BbBRRRRRRRBbB",
  "BbBBbBBbBBbbB",
  "BBbBBbBBbBBbB",
  "bB.bBB.BBb.Bb",
];
const COLORS = { B: "#5a3a1c", b: "#3e2712", R: "#c9935a", r: "#9a6a3a" };

// A tree trunk centred on (x, y), drawn beneath any weed growing on it.
export const Trunk = ({ x, y, hits }) => (
  <div className="trunk" style={{ left: `${x}px`, top: `${y}px` }}>
    <Choppable hits={hits} maxHits={TRUNK_HITS}>
      <PixelSprite rows={ROWS} colors={COLORS} pixel={4} />
    </Choppable>
  </div>
);
