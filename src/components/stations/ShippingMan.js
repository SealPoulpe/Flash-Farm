import { useState } from "react";
import { useInterval } from "../../hooks/useInterval";
import { PixelSprite } from "../pixel/PixelSprite";
import "./stations.css";

// How long each pose is held; a full flex cycle takes twice this.
const POSE_MS = 1000;

// A simple silhouette in the player's grey, a bit larger than the player, with
// a huge upper body on short legs. G = grey, D = darker grey muscle lines
const COLORS = { G: "#a0a0a0", D: "#6e6e6e" };

// Short legs: the same in both poses.
const LEGS = [
  ".....GGGG.....",
  "....GGGGGG....",
  "....GG..GG....",
  "....GG..GG....",
  "...GGG..GGG...",
];

const FRAMES = [
  // Ready: massive shoulders and arms, fists on his hips.
  [
    ".....GGGG.....",
    ".....GGGG.....",
    ".....GGGG.....",
    "...GGGGGGGG...",
    ".GGGGGGGGGGGG.",
    "GGGGGDGGDGGGGG",
    "GGGG.GDDG.GGGG",
    "GGDG.GGGG.GDGG",
    ".GGG.GDDG.GGG.",
    "..GGGGGGGGGG..",
    "..GG.GGGG.GG..",
    ...LEGS,
  ],
  // Flexing: double biceps, fists up beside his head.
  [
    ".....GGGG.....",
    "GG...GGGG...GG",
    "GG...GGGG...GG",
    "GG.GGGGGGGG.GG",
    "GDGGGGGGGGGGDG",
    "GGGGGDGGDGGGGG",
    "...GGGDDGGG...",
    "....GGGGGG....",
    ".....GDDG.....",
    ".....GGGG.....",
    ".....GGGG.....",
    ...LEGS,
  ],
];

// Rendered size of one sprite pixel, and the sprite's size in px.
const PIXEL = 3;
export const SHIPPING_MAN_WIDTH = FRAMES[0][0].length * PIXEL;
const SHIPPING_MAN_HEIGHT = FRAMES[0].length * PIXEL;

// The buff grey man who stands by the shipping box, flexing. Visual only.
// (x, bottom) is the centre of his feet, in px.
export const ShippingMan = ({ x, bottom }) => {
  const [frame, setFrame] = useState(0);
  useInterval(() => setFrame((f) => (f + 1) % FRAMES.length), POSE_MS);
  return (
    <div
      className="shipping-man"
      style={{ left: `${x - SHIPPING_MAN_WIDTH / 2}px`, top: `${bottom - SHIPPING_MAN_HEIGHT}px` }}
    >
      <PixelSprite rows={FRAMES[frame]} colors={COLORS} pixel={PIXEL} />
    </div>
  );
};
