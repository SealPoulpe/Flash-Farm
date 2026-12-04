// "Blocks" are everything that grows on the field. Fields by kind:
//
//  all:      key, row, col, stage, landed, landedAt
//  weeds:    y and speed (px, while a seed is falling), takeoversLeft (see
//            rollTakeovers), targetsCrop (key of the turnip a falling seed
//            will land on)
//  turnips:  y, turnipStep (0 = seed, TURNIP_STEPS = ripe), infestedAt (a weed
//            seed landed on it), protectedUntil (just cleared by the player)
//  giants:   row/col of the top-left of the 2x2 area they cover, hits (axe)

import {
  LARGE_AT_MS,
  SEED_START_SPEED,
  SMALL_AT_MS,
  TAKEOVER_ODDS,
  TURNIP_GROW_MS,
  TURNIP_STEPS,
} from "./config";
import { cellCenter } from "./geometry";
import { GRID_SIZE, cellIndex } from "./grid";
import { pickWeighted } from "./random";

export const STAGES = {
  SEED: "seed", // Weed seed (white)
  SMALL: "small", // Small weed
  LARGE: "large", // Large weed
  GIANT: "giant", // Four connected large weeds merged over a 2x2 area
  TURNIP: "turnip", // The player's crop, from yellow seed to ripe
};

// Which stage a weed should be in, given how long ago its seed landed.
export const weedStageFor = (elapsedMs) => {
  if (elapsedMs >= LARGE_AT_MS) return STAGES.LARGE;
  if (elapsedMs >= SMALL_AT_MS) return STAGES.SMALL;
  return STAGES.SEED;
};

// Which growth step a turnip planted `elapsedMs` ago is at.
export const turnipStepFor = (elapsedMs) =>
  Math.min(TURNIP_STEPS, Math.floor((elapsedMs * TURNIP_STEPS) / TURNIP_GROW_MS));

export const isRipe = (block) =>
  block.stage === STAGES.TURNIP && block.turnipStep === TURNIP_STEPS;

export const isWeedShrub = (block) =>
  block.landed && (block.stage === STAGES.SMALL || block.stage === STAGES.LARGE);

// A turnip recently cleared by the player can't be targeted again yet.
export const isProtected = (turnip, now) => turnip.protectedUntil > now;

// Grid cells a block covers.
export const cellsOf = (block) => {
  const cell = cellIndex(block.row, block.col);
  return block.stage === STAGES.GIANT
    ? [cell, cell + 1, cell + GRID_SIZE, cell + GRID_SIZE + 1]
    : [cell];
};

// The non-giant block in a grid square, if any. Prefers a landed block, since
// a weed seed can be falling onto a turnip.
export const blockAt = (blocks, row, col) => {
  const here = blocks.filter((b) => b.stage !== STAGES.GIANT && b.row === row && b.col === col);
  return here.find((b) => b.landed) || here[0];
};

// Cells the player can't walk onto: giant plants and tree trunks.
export const blockedCells = (blocks, trunks) =>
  new Set([
    ...blocks.filter((b) => b.stage === STAGES.GIANT).flatMap(cellsOf),
    ...trunks.map((t) => t.cell),
  ]);

// How many takeover attempts a new weed gets.
export const rollTakeovers = (rng) => pickWeighted(TAKEOVER_ODDS, rng);

// A weed seed starting to fall at the top of the field toward a square.
export const createFallingSeed = ({ key, row, col, rng, targetsCrop }) => ({
  key,
  row,
  col,
  y: 0,
  speed: SEED_START_SPEED,
  landed: false,
  stage: STAGES.SEED,
  takeoversLeft: rollTakeovers(rng),
  targetsCrop,
});

// A weed already on the field, as if its seed landed `age` ms ago.
export const createLandedWeed = ({ key, row, col, now, age, rng }) => ({
  key,
  row,
  col,
  y: cellCenter(row),
  landed: true,
  landedAt: now - age,
  stage: weedStageFor(age),
  takeoversLeft: rollTakeovers(rng),
});

// A yellow seed the player has just planted.
export const createTurnip = ({ key, row, col, now }) => ({
  key,
  row,
  col,
  y: cellCenter(row),
  landed: true,
  landedAt: now,
  stage: STAGES.TURNIP,
  turnipStep: 0,
});

// A turnip taken over by weeds becomes a small weed in the same square.
export const turnIntoWeed = (turnip, now, rng) =>
  createLandedWeed({ key: turnip.key, row: turnip.row, col: turnip.col, now, age: SMALL_AT_MS, rng });
