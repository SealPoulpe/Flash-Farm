// Large weeds next to each other grow vines between them; four in a 2x2
// square merge into a giant plant once all their vines have connected.

import { LARGE_AT_MS, MERGE_DELAY_MS } from "./config";
import { STAGES } from "./blocks";
import { DIRECTIONS, GRID_SIZE, cellIndex, isInGrid } from "./grid";

// Cells holding a large weed.
export const largeWeedCells = (blocks) =>
  new Set(blocks.filter((b) => b.stage === STAGES.LARGE).map((b) => cellIndex(b.row, b.col)));

// Directions in which a large weed has another large weed right next to it.
// Vines only grow toward such a partner.
export const vineDirections = (row, col, largeCells) =>
  Object.entries(DIRECTIONS)
    .filter(([, [dRow, dCol]]) => {
      const r = row + dRow;
      const c = col + dCol;
      return isInGrid(r, c) && largeCells.has(cellIndex(r, c));
    })
    .map(([direction]) => direction);

// Merges every 2x2 square of large weeds whose vines have all connected into a
// single giant. Each pair's vines start growing when the second weed of the
// pair becomes large, so the square is fully connected once every weed in it
// has been large for MERGE_DELAY_MS. Scans top-left to bottom-right; a weed
// joins at most one giant. Returns the new blocks, or null if nothing merged.
export const mergeLargeWeeds = (blocks, now, makeKey) => {
  const connected = new Map(); // cell -> large weed whose vines are fully grown
  blocks.forEach((b) => {
    if (b.stage === STAGES.LARGE && now - (b.landedAt + LARGE_AT_MS) >= MERGE_DELAY_MS) {
      connected.set(cellIndex(b.row, b.col), b);
    }
  });

  const merged = new Set();
  const giants = [];
  for (let row = 0; row < GRID_SIZE - 1; row++) {
    for (let col = 0; col < GRID_SIZE - 1; col++) {
      const cell = cellIndex(row, col);
      const quad = [cell, cell + 1, cell + GRID_SIZE, cell + GRID_SIZE + 1].map((c) =>
        connected.get(c)
      );
      if (quad.every((b) => b && !merged.has(b))) {
        quad.forEach((b) => merged.add(b));
        giants.push({ key: makeKey(), row, col, landed: true, stage: STAGES.GIANT });
      }
    }
  }

  if (giants.length === 0) return null;
  return [...blocks.filter((b) => !merged.has(b)), ...giants];
};
