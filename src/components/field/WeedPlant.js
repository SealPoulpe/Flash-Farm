import { STAGES } from "../../game/blocks";
import { PixelSprite } from "../pixel/PixelSprite";
import "./plants.css";

// Weeds that grow from the dropped seeds: scraggly, jagged-leaved and a muddy
// green, with a scruffy thistle bloom on the large one.
// L = leaf, K = dark leaf/stem, D = soil, T = thistle bloom, S = bloom spikes
const WEED_COLORS = {
  L: "#8fae3e",
  K: "#4f6b25",
  D: "#8b5a2b",
  T: "#a05cc0",
  S: "#d6a3ea",
};

const SPRITES = {
  [STAGES.SMALL]: [
    "....K....",
    ".K..K..K.",
    "..L.K.L..",
    "L.LLKLL.L",
    ".LLKKKLL.",
    "...LKL...",
    ".DDDDDDD.",
  ],
  [STAGES.LARGE]: [
    "...S.S.S...",
    "....STS....",
    "...STTTS...",
    "....KKK....",
    "K....K.....",
    ".K...K..L.K",
    "LKL..K.LKL.",
    ".LKL.KLK...",
    "..LLKKL..K.",
    "L..LKL..LKL",
    ".LLLKLLLL..",
    "..L.KK.L...",
    ".LL.K.KLL..",
    "..DDDDDDD..",
  ],
};

// A weed: a white seed block, then a small plant, then a large one.
// The element is keyed by stage so each new stage replays the "grow" animation.
export const WeedPlant = ({ x, y, stage }) => (
  <div
    key={stage}
    className={stage === STAGES.SEED ? "weed-seed" : "plant"}
    style={{ left: `${x}px`, top: `${y}px` }}
  >
    {SPRITES[stage] && <PixelSprite rows={SPRITES[stage]} colors={WEED_COLORS} />}
  </div>
);
