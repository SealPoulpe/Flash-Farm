import { useEffect, useState } from "react";
import { PixelSprite } from "../pixel/PixelSprite";
import "./Crowd.css";

// A spectator, drawn from a template. H = hair, S = skin, E = eyes,
// M = open mouth, T = shirt, P = trousers, B = shoes
const LOWER = [
  "...PPPP...",
  "...PPPP...",
  "...P..P...",
  "...P..P...",
  "..BB..BB..",
];

const POSES = {
  // Watching: arms by its sides.
  idle: [
    "...HHHH...",
    "..HHHHHH..",
    "..HSSSSH..",
    "..SESSES..",
    "..SSSSSS..",
    "...SSSS...",
    "...TTTT...",
    "..TTTTTT..",
    ".TTTTTTTT.",
    ".T.TTTT.T.",
    ".S.TTTT.S.",
    ...LOWER,
  ],
  // Cheering: arms in the air, mouth open.
  cheer: [
    "S..HHHH..S",
    "T.HHHHHH.T",
    "T.HSSSSH.T",
    "T.SESSES.T",
    "T.SSSSSS.T",
    ".T.SMMS.T.",
    "..TTTTTT..",
    "..TTTTTT..",
    "..TTTTTT..",
    "...TTTT...",
    "...TTTT...",
    ...LOWER,
  ],
};

const SKINS = ["#f1c9a5", "#e0ac7e", "#c68a5a", "#8d5a3b", "#5e3a26"];
const HAIRS = ["#2b1d14", "#5a3a1e", "#a0602a", "#e0c060", "#8a8a8a", "#b03a2a"];
const SHIRTS = ["#d9534f", "#4a90d9", "#e0a030", "#5cb85c", "#9b59b6", "#e8e8e8", "#3fb8af"];
const TROUSERS = ["#3a4a6a", "#4a3a2a", "#2e2e2e", "#5a6a3a"];
const FIXED = { E: "#1a1a1a", M: "#6a2020", B: "#2a1e16" };

const PIXEL = 3;
const SPECTATOR_WIDTH = POSES.idle[0].length * PIXEL;
const SPECTATOR_HEIGHT = POSES.idle.length * PIXEL;
const HOP_ROOM = 12; // Space above their heads for a cheering hop
const SPACING = 42; // Distance between neighbouring spectators
const CHEER_MS = 1600;

// Height of the crowd, so the board can make room for it.
export const CROWD_HEIGHT = SPECTATOR_HEIGHT + HOP_ROOM;

// A small seeded random generator, so the crowd looks the same every game.
const seeded = (seed) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

// Spectators spread evenly across the given width, each with its own looks,
// a little nudge left or right, and its own bobbing pace.
const makeSpectators = (width) => {
  const rng = seeded(7);
  const pick = (list) => list[Math.floor(rng() * list.length)];
  const count = Math.floor(width / SPACING);
  const margin = (width - count * SPACING) / 2 + SPACING / 2;
  return Array.from({ length: count }, (_, i) => ({
    x: margin + i * SPACING + Math.round((rng() - 0.5) * 10),
    colors: { ...FIXED, S: pick(SKINS), H: pick(HAIRS), T: pick(SHIRTS), P: pick(TROUSERS) },
    facingLeft: rng() < 0.5,
    bobMs: 1200 + Math.round(rng() * 1000),
    delayMs: Math.round(rng() * 1000),
  }));
};

// The crowd: villagers watching from behind a fence. They cheer whenever
// `cheerId` changes (a new delivery). Visual only.
export const Crowd = ({ left, top, width, cheerId }) => {
  const [spectators] = useState(() => makeSpectators(width));
  const [cheering, setCheering] = useState(false);

  useEffect(() => {
    if (!cheerId) return undefined;
    setCheering(true);
    const timer = setTimeout(() => setCheering(false), CHEER_MS);
    return () => clearTimeout(timer);
  }, [cheerId]);

  return (
    <div
      className="crowd"
      style={{ left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${CROWD_HEIGHT}px` }}
    >
      {spectators.map((s, i) => (
        <div
          key={i}
          className={`spectator${s.facingLeft ? " facing-left" : ""}${cheering ? " cheering" : ""}`}
          style={{
            left: `${s.x - SPECTATOR_WIDTH / 2}px`,
            animationDuration: cheering ? undefined : `${s.bobMs}ms`,
            animationDelay: cheering ? `${(i % 4) * 60}ms` : `-${s.delayMs}ms`,
          }}
        >
          <PixelSprite rows={cheering ? POSES.cheer : POSES.idle} colors={s.colors} pixel={PIXEL} />
        </div>
      ))}
      <div className="crowd-fence">
        <div className="crowd-rail" style={{ top: "1px" }} />
        <div className="crowd-rail" style={{ top: "8px" }} />
      </div>
    </div>
  );
};
