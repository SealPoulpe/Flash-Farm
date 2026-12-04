import { useEffect, useRef, useState } from "react";
import { SACK_CAPACITY } from "../../game/config";
import { TOOLS } from "../../game/tools";
import { useInterval } from "../../hooks/useInterval";
import { PixelSprite } from "../pixel/PixelSprite";
import { ToolSprite } from "../stations/ToolSprite";
import "./Player.css";

const FRAME_MS = 120; // How long each running frame is shown
const RUN_LINGER_MS = 250; // Keep animating this long after the last step

// Pixel art for the running man, facing right. One character per pixel:
// H = head, A = arm/hand, B = body/shirt, L = legs, . = transparent
// (All parts are currently the same gray; kept separate so they can be recoloured.)
const FRAMES = [
  [
    "....HHH...",
    "....HHHH..",
    "....HHH...",
    ".....B....",
    "...BBBBBA.",
    "..A.BBB...",
    ".A..BBB...",
    "....L.L...",
    "...L...L..",
    "..L....L..",
    ".L......L.",
    "LL........",
  ],
  [
    "....HHH...",
    "....HHHH..",
    "....HHH...",
    ".....B....",
    "....BBB...",
    "...ABBBA..",
    "....BBB...",
    "....LL....",
    "....L.L...",
    "...L..L...",
    "...L...L..",
    "..LL...LL.",
  ],
];

const COLORS = {
  H: "#a0a0a0",
  A: "#a0a0a0",
  B: "#a0a0a0",
  L: "#a0a0a0",
};

// Burlap sack carried on the player's back. T = tie, S = sack, D = shading
const SACK_ROWS = [
  "..TTT..",
  "...T...",
  "..SSS..",
  ".SSSSS.",
  "SSSSSSD",
  "SSSSSSD",
  ".SDDDD.",
];
const SACK_COLORS = { T: "#8b5a2b", S: "#c49a6c", D: "#a67c52" };

// The sack is drawn at its largest when full.
const SACK_MAX_SCALE = 2.5;

// Sack grows with each turnip carried, reaching full size at capacity.
const sackScale = (count) =>
  1 + ((SACK_MAX_SCALE - 1) * (Math.min(count, SACK_CAPACITY) - 1)) / (SACK_CAPACITY - 1);

// A pixel man drawn centred on the given point (px). The parent handles input;
// this component animates the run cycle whenever the position changes.
export const Player = ({ x, y, facingLeft, sackCount, heldTool, axeCracked }) => {
  const [frame, setFrame] = useState(0);
  const lastMove = useRef(0);

  useEffect(() => {
    lastMove.current = Date.now();
  }, [x, y]);

  // Cycle the running frames while moving; hold the stride pose when idle.
  useInterval(() => {
    const running = Date.now() - lastMove.current < RUN_LINGER_MS;
    setFrame((f) => (running ? (f + 1) % FRAMES.length : 0));
  }, FRAME_MS);

  return (
    <div
      className="player"
      style={{
        left: `${x}px`,
        top: `${y}px`,
        "--facing": facingLeft ? -1 : 1,
      }}
    >
      {sackCount > 0 && (
        <div className="sack" style={{ "--sack-scale": sackScale(sackCount) }}>
          <PixelSprite rows={SACK_ROWS} colors={SACK_COLORS} pixel={2} />
        </div>
      )}
      <PixelSprite rows={FRAMES[frame]} colors={COLORS} />
      {heldTool && (
        // The scythe sprite faces the wrong way for holding, so mirror it in hand.
        <div className={heldTool === TOOLS.SCYTHE ? "held-tool flip-x" : "held-tool"}>
          <ToolSprite tool={heldTool} pixel={2} cracked={axeCracked} />
        </div>
      )}
    </div>
  );
};
