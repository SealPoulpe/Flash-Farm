// The starting state of a new game.

import {
  LARGE_AT_MS,
  STARTING_RENT,
  START_LARGE_WEED_CHANCE,
  START_SEED_CHANCE,
  TRUNK_CHANCE,
} from "./config";
import { createLandedWeed } from "./blocks";
import {
  ALL_CELLS,
  DIRECTIONS,
  PLAYER_START,
  STONE_ROW,
  cellCol,
  cellIndex,
  cellRow,
  isInGrid,
  isPlantable,
} from "./grid";

const START_CELL = cellIndex(PLAYER_START.row, PLAYER_START.col);

// Plantable cells other than the player's starting square.
const startingCells = () =>
  ALL_CELLS.filter((cell) => cell !== START_CELL && isPlantable(cellRow(cell), cellCol(cell)));

// Whether the player can walk from the start to the stone row (which leads to
// the shed and its axe) without crossing a blocked cell.
export const canReachStoneRow = (blocked) => {
  const seen = new Set([START_CELL]);
  const queue = [START_CELL];
  while (queue.length > 0) {
    const cell = queue.shift();
    const row = cellRow(cell);
    const col = cellCol(cell);
    if (row === STONE_ROW) return true;
    Object.values(DIRECTIONS).forEach(([dRow, dCol]) => {
      const r = row + dRow;
      const c = col + dCol;
      const next = cellIndex(r, c);
      if (isInGrid(r, c) && !blocked.has(next) && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    });
  }
  return false;
};

// Starting tree trunks: each plantable square has TRUNK_CHANCE of one. Trunks
// block the player, so the layout is rerolled until the shed can be reached.
export const generateTrunks = (rng) => {
  for (;;) {
    const trunks = startingCells()
      .filter(() => rng() < TRUNK_CHANCE)
      .map((cell) => ({ cell, hits: 0 }));
    if (canReachStoneRow(new Set(trunks.map((t) => t.cell)))) return trunks;
  }
};

// Weeds and seeds already on the field: each plantable square may start with a
// large weed or a seed (independently of trunks, so they can sit on one).
export const generateStartingWeeds = (now, rng, makeKey) =>
  startingCells().flatMap((cell) => {
    const r = rng();
    const age =
      r < START_LARGE_WEED_CHANCE
        ? LARGE_AT_MS
        : r < START_LARGE_WEED_CHANCE + START_SEED_CHANCE
        ? 0
        : null;
    if (age === null) return [];
    return [createLandedWeed({ key: makeKey(), row: cellRow(cell), col: cellCol(cell), now, age, rng })];
  });

export const createInitialState = ({ now = Date.now(), rng = Math.random } = {}) => {
  let nextKey = 0;
  const blocks = generateStartingWeeds(now, rng, () => nextKey++);
  return {
    nextKey, // Next unique key for blocks and attacks
    blocks, // Everything growing on the field (see blocks.js)
    trunks: generateTrunks(rng), // Tree trunks: { cell, hits }
    weedAttacks: [], // Weeds attacking turnips (see attacks.js)
    giantAttacks: [], // Giants attacking weeds
    player: { ...PLAYER_START, facingLeft: false },
    heldTool: null,
    axeLogs: 0, // Logs felled by the current axe (1 = cracked)
    sack: 0, // Ripe turnips carried
    deposited: 0, // Turnips delivered in total
    gold: 0,
    rent: STARTING_RENT, // Gold owed when the rent bar fills
    delivery: null, // The latest delivery { id, earned }, for the pop-up
  };
};
