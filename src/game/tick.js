// Everything that happens on the field by itself, once per tick.

import { DROP_CHANCE, INFEST_TOTAL_MS, SEED_ACCELERATION } from "./config";
import {
  STAGES,
  cellsOf,
  createFallingSeed,
  isProtected,
  turnIntoWeed,
  turnipStepFor,
  weedStageFor,
} from "./blocks";
import { updateGiantAttacks, updateWeedAttacks } from "./attacks";
import { cellCenter } from "./geometry";
import { ALL_CELLS, cellCol, cellIndex, cellRow, isPlantable } from "./grid";
import { pickRandom } from "./random";
import { mergeLargeWeeds } from "./vines";

// Falling seeds move toward their square; landed blocks grow. A turnip whose
// infesting weed seed has finished its ring becomes a weed.
const growAndFall = (block, now, rng) => {
  switch (block.stage) {
    case STAGES.GIANT:
      return block;
    case STAGES.TURNIP: {
      if (block.infestedAt && now - block.infestedAt >= INFEST_TOTAL_MS) {
        return turnIntoWeed(block, now, rng);
      }
      const turnipStep = turnipStepFor(now - block.landedAt);
      return turnipStep === block.turnipStep ? block : { ...block, turnipStep };
    }
    default: {
      if (block.landed) {
        const stage = weedStageFor(now - block.landedAt);
        return stage === block.stage ? block : { ...block, stage };
      }
      const targetY = cellCenter(block.row);
      const y = block.y + block.speed;
      return y >= targetY
        ? { ...block, y: targetY, landed: true, landedAt: now }
        : { ...block, y, speed: block.speed * SEED_ACCELERATION };
    }
  }
};

// A weed seed that has just landed on a turnip disappears into it and starts a
// vine ring round it (`infestedAt`). If the turnip went away while the seed
// was falling, the seed lands as a normal seed, or vanishes if something else
// (e.g. the weed that took the turnip over) is now in the square.
const settleSeedsOnTurnips = (blocks, now) => {
  const landedOnTurnips = blocks.filter((b) => b.targetsCrop && b.landed);
  if (landedOnTurnips.length === 0) return blocks;

  const targets = new Set(landedOnTurnips.map((b) => b.targetsCrop));
  const live = new Set(
    blocks
      .filter((b) => targets.has(b.key) && b.stage === STAGES.TURNIP && !b.infestedAt)
      .map((b) => b.key)
  );
  const occupied = new Set(blocks.filter((b) => b.landed && !b.targetsCrop).flatMap(cellsOf));
  return blocks
    .filter(
      (b) =>
        !(
          b.targetsCrop &&
          b.landed &&
          (live.has(b.targetsCrop) || occupied.has(cellIndex(b.row, b.col)))
        )
    )
    .map((b) => {
      if (live.has(b.key)) return { ...b, infestedAt: now };
      if (b.targetsCrop && b.landed) return { ...b, targetsCrop: undefined };
      return b;
    });
};

// A new weed seed aimed at an empty plantable square, or at a turnip (growing
// or ripe) that isn't already being taken over. Null if there's nowhere to go.
const dropSeed = (blocks, now, makeKey, rng) => {
  const taken = new Set(blocks.flatMap(cellsOf));
  const targeted = new Set(blocks.filter((b) => b.targetsCrop).map((b) => b.targetsCrop));
  const turnipAt = new Map(
    blocks
      .filter(
        (b) =>
          b.stage === STAGES.TURNIP &&
          !b.infestedAt &&
          !isProtected(b, now) &&
          !targeted.has(b.key)
      )
      .map((b) => [cellIndex(b.row, b.col), b])
  );
  const free = ALL_CELLS.filter(
    (cell) => isPlantable(cellRow(cell), cellCol(cell)) && (!taken.has(cell) || turnipAt.has(cell))
  );
  if (free.length === 0) return null;

  const cell = pickRandom(free, rng);
  return createFallingSeed({
    key: makeKey(),
    row: cellRow(cell),
    col: cellCol(cell),
    rng,
    targetsCrop: turnipAt.get(cell)?.key,
  });
};

// Advances the field by one tick. Returns the same state object if nothing
// changed, so React can skip re-rendering.
export const advanceTick = (state, now, rng) => {
  let nextKey = state.nextKey;
  const makeKey = () => nextKey++;
  let { blocks, weedAttacks, giantAttacks, trunks } = state;

  blocks = blocks.map((b) => growAndFall(b, now, rng));
  blocks = settleSeedsOnTurnips(blocks, now);
  blocks = mergeLargeWeeds(blocks, now, makeKey) ?? blocks;

  const afterWeeds = updateWeedAttacks(weedAttacks, blocks, now, makeKey, rng);
  if (afterWeeds) ({ attacks: weedAttacks, blocks } = afterWeeds);

  const afterGiants = updateGiantAttacks(giantAttacks, blocks, trunks, now, makeKey);
  if (afterGiants) ({ attacks: giantAttacks, blocks, trunks } = afterGiants);

  if (rng() < DROP_CHANCE) {
    const seed = dropSeed(blocks, now, makeKey, rng);
    if (seed) blocks = [...blocks, seed];
  }

  const changed =
    blocks.some((b, i) => b !== state.blocks[i]) ||
    blocks.length !== state.blocks.length ||
    weedAttacks !== state.weedAttacks ||
    giantAttacks !== state.giantAttacks ||
    trunks !== state.trunks;
  if (!changed) return state;
  return { ...state, nextKey, blocks, weedAttacks, giantAttacks, trunks };
};
