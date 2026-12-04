import {
  ATTACK_CIRCLE_MS,
  ATTACK_REACH_MS,
  ATTACK_RETRACT_MS,
} from "../../game/config";
import "./vines.css";

// Draws vine attacks (see game/attacks.js): the vine reaches the target's
// square, wraps a ring round it, then retracts. Timing is driven by CSS from
// when the attack first renders, which is when it starts.

const PIXEL = 3;
// Vine palettes: green for weeds, grey for giant (merged) weeds.
// V = vine, L = leaf
const VINE_COLORS = {
  green: { V: "#4f6b25", L: "#8fae3e" },
  gray: { V: "#6a6a6a", L: "#a0a0a0" },
};

// Distance from the weed's centre where the vine starts (just past its leaves).
const START_PX = 12;
// Ring radius in sprite pixels (30px): wide enough to go around a turnip.
const RING_R = 10;
const RING_SIZE = 2 * RING_R + 3;

// Reaching vine, pointing right: from the weed to the edge of the ring.
const vineRows = (length) => {
  const top = [];
  const mid = [];
  const bottom = [];
  for (let i = 0; i < length; i++) {
    top.push(i % 6 === 2 ? "L" : ".");
    mid.push("V");
    bottom.push(i % 6 === 5 ? "L" : ".");
  }
  return [top.join(""), mid.join(""), bottom.join("")];
};

// Ring pixels in drawing order: starting on the side facing the weed and
// going all the way round, with a leaf poking outward every few pixels.
const buildRing = () => {
  const c = RING_R + 1;
  const pixels = [];
  for (let y = 0; y < RING_SIZE; y++) {
    for (let x = 0; x < RING_SIZE; x++) {
      if (Math.abs(Math.hypot(x - c, y - c) - RING_R) < 0.5) {
        const angle = Math.atan2(y - c, x - c);
        // Progress round the ring, starting at the left (facing the weed).
        const progress = (angle - Math.PI + 4 * Math.PI) % (2 * Math.PI);
        pixels.push({ x, y, angle, progress });
      }
    }
  }
  pixels.sort((a, b) => a.progress - b.progress);

  const out = [];
  pixels.forEach((p, i) => {
    const t = i / pixels.length;
    out.push({ x: p.x, y: p.y, ch: "V", t });
    if (i % 5 === 2) {
      const lx = Math.round(c + (RING_R + 1) * Math.cos(p.angle));
      const ly = Math.round(c + (RING_R + 1) * Math.sin(p.angle));
      out.push({ x: lx, y: ly, ch: "L", t });
    }
  });
  return out;
};
const RING = buildRing();

const ANGLES = { right: 0, down: 90, left: 180, up: 270 };

// The ring drawn a pixel at a time, starting `startMs` after it first renders
// and taking ATTACK_CIRCLE_MS to close.
const RingSvg = ({ startMs, colors }) => (
  <svg
    width={RING_SIZE * PIXEL}
    height={RING_SIZE * PIXEL}
    viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
    shapeRendering="crispEdges"
  >
    {RING.map((p, i) => (
      <rect
        key={i}
        className="ring-pixel"
        x={p.x}
        y={p.y}
        width={1}
        height={1}
        fill={colors[p.ch]}
        style={{ animationDelay: `${startMs + p.t * ATTACK_CIRCLE_MS}ms` }}
      />
    ))}
  </svg>
);

// A ring closing round a turnip at (x, y) where a weed seed landed on it.
// Timing is driven by CSS from when this first renders, which is when the seed
// lands.
export const VineRing = ({ x, y }) => (
  <div
    className="attack-ring"
    style={{
      left: `${x - (RING_SIZE * PIXEL) / 2}px`,
      top: `${y - (RING_SIZE * PIXEL) / 2}px`,
      animation: `ring-retract ${ATTACK_RETRACT_MS}ms linear ${ATTACK_CIRCLE_MS}ms forwards`,
    }}
  >
    <RingSvg startMs={0} colors={VINE_COLORS.green} />
  </div>
);

// A weed at (x, y) attacking the square in the given direction, `distance` px
// away (centre to centre): green for a weed attacking a turnip, grey for a
// giant weed attacking a weed. Everything is drawn pointing right and rotated
// to face the target. Timing is driven by CSS from when this first renders, which
// is when the attack starts.
export const VineAttack = ({ x, y, direction, distance, color = "green" }) => {
  const colors = VINE_COLORS[color];
  const ringLeft = distance - (RING_SIZE * PIXEL) / 2;
  const vineLength = Math.round((distance - RING_R * PIXEL - START_PX) / PIXEL);
  const rows = vineRows(vineLength);
  const retract = `${ATTACK_RETRACT_MS}ms linear ${ATTACK_REACH_MS + ATTACK_CIRCLE_MS}ms forwards`;

  return (
    <div
      className="vine-anchor"
      style={{ left: `${x}px`, top: `${y}px`, transform: `rotate(${ANGLES[direction]}deg)` }}
    >
      <div
        className="attack-vine"
        style={{
          left: `${START_PX}px`,
          animation: `vine-grow ${ATTACK_REACH_MS}ms linear, vine-retract ${retract}`,
        }}
      >
        <svg
          width={vineLength * PIXEL}
          height={3 * PIXEL}
          viewBox={`0 0 ${vineLength} 3`}
          shapeRendering="crispEdges"
        >
          {rows.flatMap((row, ry) =>
            [...row].map((ch, rx) =>
              colors[ch] ? (
                <rect key={`${rx}-${ry}`} x={rx} y={ry} width={1} height={1} fill={colors[ch]} />
              ) : null
            )
          )}
        </svg>
      </div>
      <div
        className="attack-ring"
        style={{
          left: `${ringLeft}px`,
          top: `${-(RING_SIZE * PIXEL) / 2}px`,
          animation: `ring-retract ${retract}`,
        }}
      >
        <RingSvg startMs={ATTACK_REACH_MS} colors={colors} />
      </div>
    </div>
  );
};
