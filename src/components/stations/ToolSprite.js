import { TOOLS } from "../../game/tools";
import { PixelSprite } from "../pixel/PixelSprite";

// Shared palette for all tool sprites.
// S = sack, D = sack shading, T = tie, Y = yellow seed,
// H = wooden handle, G = grip, B = metal, E = sharpened edge,
// R = basket rim, W = light weave, K = dark weave, C = crack
const COLORS = {
  S: "#c49a6c",
  D: "#a67c52",
  T: "#8b5a2b",
  Y: "#ffd800",
  H: "#8b5a2b",
  G: "#5a3a1c",
  B: "#c8c8d0",
  E: "#f5f5ff",
  R: "#7a4e24",
  W: "#d9a85f",
  K: "#a0703a",
  C: "#3a3a40",
};

// Tool sprites, 12x12, drawn as if held in the right hand.
const SPRITES = {
  [TOOLS.SEEDS]: [
    "....TTTT....",
    ".....TT.....",
    "....SSSS....",
    "...SSSSSS...",
    "..SSSSYSSS..",
    ".SSSSYYYSSS.",
    ".SSSSSYSSSS.",
    ".SSYSSSSSSS.",
    ".SYYYSSSSSD.",
    "..SYSSSSSD..",
    "...DDDDDD...",
    "............",
  ],
  [TOOLS.SCYTHE]: [
    "....BBBBBH..",
    "..BBBEEEBH..",
    ".BE......H..",
    "BE.......H..",
    "B........H..",
    ".........H..",
    "........H...",
    "........H...",
    ".......GH...",
    ".......H....",
    "......H.....",
    "......H.....",
  ],
  [TOOLS.BASKET]: [
    "............",
    "...HHHHHH...",
    "..H......H..",
    "..H......H..",
    ".H........H.",
    "RRRRRRRRRRRR",
    ".KWKWKWKWKW.",
    ".WKWKWKWKWK.",
    ".KWKWKWKWKW.",
    "..WKWKWKWK..",
    "..KKKKKKKK..",
    "............",
  ],
  [TOOLS.AXE]: [
    "...BHBBBB...",
    "...BHBBBBE..",
    "....HBBBBE..",
    "....HBBBBE..",
    "....HBBB....",
    "....H.......",
    "....H.......",
    "....H.......",
    "....H.......",
    "....H.......",
    "....G.......",
    "....G.......",
  ],
};

// The axe after it has chopped down one log: a crack zigzags through the
// blade and a chip is missing from the edge.
const CRACKED_AXE = [
  "...BHBBCB...",
  "...BHBCBBE..",
  "....HBBCB...",
  "....HBCBBE..",
  "....HBBB....",
  ...SPRITES[TOOLS.AXE].slice(5),
];

// `cracked` only affects the axe.
export const ToolSprite = ({ tool, pixel, cracked = false }) => (
  <PixelSprite
    rows={tool === TOOLS.AXE && cracked ? CRACKED_AXE : SPRITES[tool]}
    colors={COLORS}
    pixel={pixel}
  />
);
