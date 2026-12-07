import { STAGES } from "../../game/blocks";
import { PixelSprite } from "../pixel/PixelSprite";
import "./plants.css";

// Weeds that grow from the dropped seeds: scraggly, jagged-leaved and a muddy
// green. A large weed is either a scruffy thistle or a dandelion-like rosette.
// L = leaf, K = dark leaf/stem, D = soil, T = thistle bloom, S = bloom spikes,
// Y = dandelion petals, O = dandelion centre
const WEED_COLORS = {
  L: "#8fae3e",
  K: "#4f6b25",
  D: "#8b5a2b",
  T: "#a05cc0",
  S: "#d6a3ea",
  Y: "#f2c230",
  O: "#d98a1c",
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

// Alternative art for the large weed: a flat rosette of jagged leaves with a
// tall stalk and a yellow bloom. Same size as the thistle.
const LARGE_ALT = [
  "....YYY....",
  "...YYOYY...",
  "....YYY....",
  ".....K.....",
  ".....K.....",
  "L....K....L",
  "KL...K...LK",
  ".KL..K..LK.",
  "..LLLKLLL..",
  "LLKLKKKLKLL",
  ".LLKLKLKLL.",
  "..LLLKLLL..",
  "...LLKLL...",
  "..DDDDDDD..",
];

const LARGE_VARIANTS = [SPRITES[STAGES.LARGE], LARGE_ALT];

// The sprite for a weed at this stage; large weeds pick their variant from
// their key, so each weed keeps the same look while it stays large.
const spriteFor = (stage, variantKey) =>
  stage === STAGES.LARGE
    ? LARGE_VARIANTS[Math.abs(Number(variantKey) || 0) % LARGE_VARIANTS.length]
    : SPRITES[stage];

// A weed: a white seed block, then a small plant, then a large one.
// The element is keyed by stage so each new stage replays the "grow" animation.
export const WeedPlant = ({ x, y, stage, variantKey }) => {
  const sprite = spriteFor(stage, variantKey);
  return (
    <div
      key={stage}
      className={stage === STAGES.SEED ? "weed-seed" : "plant"}
      style={{ left: `${x}px`, top: `${y}px` }}
    >
      {sprite && <PixelSprite rows={sprite} colors={WEED_COLORS} />}
    </div>
  );
};
