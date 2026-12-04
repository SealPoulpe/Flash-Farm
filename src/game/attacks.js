// Vine attacks. Each attack is drawn as a vine from the attacker's square to
// the target's, followed by a ring round the target; `row`/`col` is where the
// vine starts and `direction` is toward the target.
//
//  - Weed attacks: a large weed turns a neighbouring turnip into a weed.
//  - Giant attacks: a giant plant turns a neighbouring weed into a tree stump.

import { ATTACK_TOTAL_MS } from "./config";
import { STAGES, isProtected, isWeedShrub, turnIntoWeed } from "./blocks";
import { DIRECTIONS, cellIndex, isInGrid } from "./grid";
import { shuffled } from "./random";

// Weed attacks on turnips. A large weed next to a turnip (at any stage of
// growth) sends a vine to it; ATTACK_TOTAL_MS later the turnip becomes a small
// weed. Each weed has a limited number of attempts (`takeoversLeft`); starting
// an attack uses one, whether or not it succeeds. With more neighbouring
// turnips than attempts, a weed picks at random. An attack is called off if
// the weed or the turnip goes away. Each turnip has at most one attacker.
// Returns { attacks, blocks }, or null if nothing changed.
export const updateWeedAttacks = (attacks, blocks, now, makeKey, rng) => {
  const byKey = new Map(blocks.map((b) => [b.key, b]));
  let next = attacks.filter((a) => {
    const weed = byKey.get(a.weedKey);
    const turnip = byKey.get(a.turnipKey);
    return weed?.stage === STAGES.LARGE && turnip?.stage === STAGES.TURNIP;
  });
  let changed = next.length !== attacks.length;

  // Finished attacks turn their turnip into a small weed.
  const done = new Set(
    next.filter((a) => now - a.startedAt >= ATTACK_TOTAL_MS).map((a) => a.turnipKey)
  );
  let nextBlocks = blocks;
  if (done.size > 0) {
    nextBlocks = blocks.map((b) => (done.has(b.key) ? turnIntoWeed(b, now, rng) : b));
    next = next.filter((a) => !done.has(a.turnipKey));
    changed = true;
  }

  // Large weeds with attempts left start on neighbouring turnips.
  const attacked = new Set(next.map((a) => a.turnipKey));
  const turnipAt = new Map(
    nextBlocks
      .filter((b) => b.stage === STAGES.TURNIP)
      .map((b) => [cellIndex(b.row, b.col), b])
  );
  const used = new Map(); // weed key -> attempts used this tick
  nextBlocks
    .filter((b) => b.stage === STAGES.LARGE && b.takeoversLeft > 0)
    .forEach((weed) => {
      let left = weed.takeoversLeft;
      shuffled(Object.entries(DIRECTIONS), rng).forEach(([direction, [dRow, dCol]]) => {
        const r = weed.row + dRow;
        const c = weed.col + dCol;
        if (left <= 0 || !isInGrid(r, c)) return;
        const turnip = turnipAt.get(cellIndex(r, c));
        if (!turnip || attacked.has(turnip.key) || isProtected(turnip, now)) return;
        attacked.add(turnip.key);
        left -= 1;
        used.set(weed.key, weed.takeoversLeft - left);
        next.push({
          key: makeKey(),
          weedKey: weed.key,
          turnipKey: turnip.key,
          row: weed.row,
          col: weed.col,
          direction,
          startedAt: now,
        });
        changed = true;
      });
    });

  if (used.size > 0) {
    nextBlocks = nextBlocks.map((b) =>
      used.has(b.key) ? { ...b, takeoversLeft: b.takeoversLeft - used.get(b.key) } : b
    );
  }

  return changed ? { attacks: next, blocks: nextBlocks } : null;
};

// Squares orthogonally next to a giant's 2x2 area. For each, the giant's own
// cell it borders (where its vine starts) and the direction to it.
export const giantNeighbours = ({ row: r, col: c }) =>
  [
    { row: r - 1, col: c, from: [r, c], direction: "up" },
    { row: r - 1, col: c + 1, from: [r, c + 1], direction: "up" },
    { row: r + 2, col: c, from: [r + 1, c], direction: "down" },
    { row: r + 2, col: c + 1, from: [r + 1, c + 1], direction: "down" },
    { row: r, col: c - 1, from: [r, c], direction: "left" },
    { row: r + 1, col: c - 1, from: [r + 1, c], direction: "left" },
    { row: r, col: c + 2, from: [r, c + 1], direction: "right" },
    { row: r + 1, col: c + 2, from: [r + 1, c + 1], direction: "right" },
  ].filter((n) => isInGrid(n.row, n.col));

// Giant attacks on weeds. A giant sends a grey vine to every small or large
// weed next to it; ATTACK_TOTAL_MS later the weed becomes a tree stump. An
// attack is called off if the giant or the weed goes away. Each weed has at
// most one attacker. Returns { attacks, blocks, trunks }, or null if nothing
// changed.
export const updateGiantAttacks = (attacks, blocks, trunks, now, makeKey) => {
  const byKey = new Map(blocks.map((b) => [b.key, b]));
  let next = attacks.filter((a) => {
    const giant = byKey.get(a.giantKey);
    const target = byKey.get(a.targetKey);
    return giant?.stage === STAGES.GIANT && target && isWeedShrub(target);
  });
  let changed = next.length !== attacks.length;

  // Finished attacks turn their weed into a stump.
  const done = new Set(
    next.filter((a) => now - a.startedAt >= ATTACK_TOTAL_MS).map((a) => a.targetKey)
  );
  let nextBlocks = blocks;
  let nextTrunks = trunks;
  if (done.size > 0) {
    const trunkCells = new Set(trunks.map((t) => t.cell));
    const newTrunks = blocks
      .filter((b) => done.has(b.key))
      .map((b) => cellIndex(b.row, b.col))
      .filter((cell) => !trunkCells.has(cell))
      .map((cell) => ({ cell, hits: 0 }));
    nextBlocks = blocks.filter((b) => !done.has(b.key));
    nextTrunks = [...trunks, ...newTrunks];
    next = next.filter((a) => !done.has(a.targetKey));
    changed = true;
  }

  // Giants start on any neighbouring weed not already under attack.
  const attacked = new Set(next.map((a) => a.targetKey));
  const weedAt = new Map(nextBlocks.filter(isWeedShrub).map((b) => [cellIndex(b.row, b.col), b]));
  nextBlocks
    .filter((b) => b.stage === STAGES.GIANT)
    .forEach((giant) => {
      giantNeighbours(giant).forEach((n) => {
        const weed = weedAt.get(cellIndex(n.row, n.col));
        if (!weed || attacked.has(weed.key)) return;
        attacked.add(weed.key);
        next.push({
          key: makeKey(),
          giantKey: giant.key,
          targetKey: weed.key,
          row: n.from[0],
          col: n.from[1],
          direction: n.direction,
          startedAt: now,
        });
        changed = true;
      });
    });

  return changed ? { attacks: next, blocks: nextBlocks, trunks: nextTrunks } : null;
};
