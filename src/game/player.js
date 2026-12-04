// What happens when the player moves: walking onto squares, using tools, and
// swinging the axe at whatever blocks the way.

import {
  AXE_LOGS_BEFORE_BREAKING,
  GIANT_HITS,
  GOLD_PER_TURNIP,
  REINFECT_COOLDOWN_MS,
  SACK_CAPACITY,
  TRUNK_HITS,
} from "./config";
import { STAGES, blockAt, blockedCells, cellsOf, createTurnip, isRipe } from "./blocks";
import { cellIndex, isInGrid, isPlantable, isShippingBox, isWalkable, shedToolAt } from "./grid";
import { TOOLS } from "./tools";

// A broken axe goes back to the shed as good as new.
const breakAxe = (state) => ({ ...state, heldTool: null, axeLogs: 0 });

// Bumping into a giant plant or trunk with the axe swings at it. A giant
// growing over a trunk is hit first. Felling a giant breaks the axe; felling a
// log cracks it, and the next log breaks it.
const swingAxe = (state, cell) => {
  const giant = state.blocks.find((b) => b.stage === STAGES.GIANT && cellsOf(b).includes(cell));
  if (giant) {
    const hits = (giant.hits || 0) + 1;
    if (hits < GIANT_HITS) {
      return { ...state, blocks: state.blocks.map((b) => (b === giant ? { ...b, hits } : b)) };
    }
    return breakAxe({ ...state, blocks: state.blocks.filter((b) => b !== giant) });
  }

  const trunk = state.trunks.find((t) => t.cell === cell);
  if (!trunk) return state;
  const hits = trunk.hits + 1;
  if (hits < TRUNK_HITS) {
    return { ...state, trunks: state.trunks.map((t) => (t === trunk ? { ...t, hits } : t)) };
  }
  const felled = { ...state, trunks: state.trunks.filter((t) => t !== trunk) };
  const axeLogs = state.axeLogs + 1;
  return axeLogs >= AXE_LOGS_BEFORE_BREAKING ? breakAxe(felled) : { ...felled, axeLogs };
};

// Delivering at the shipping box empties the sack for gold.
const deliver = (state) => {
  if (state.sack === 0) return state;
  const earned = state.sack * GOLD_PER_TURNIP;
  return {
    ...state,
    sack: 0,
    deposited: state.deposited + state.sack,
    gold: state.gold + earned,
    delivery: { id: (state.delivery?.id ?? 0) + 1, earned },
  };
};

// Stepping onto a tool's shed square picks it up, or puts it back if it's
// already held. Returning the axe (directly or by swapping) repairs it.
const visitShed = (state, tool) => {
  const heldTool = state.heldTool === tool ? null : tool;
  const returningAxe = state.heldTool === TOOLS.AXE && heldTool !== TOOLS.AXE;
  return { ...state, heldTool, axeLogs: returningAxe ? 0 : state.axeLogs };
};

// Walking onto a turnip that is being encircled clears it: both a ring from a
// weed seed that landed on it and any weeds' vine attacks. The weeds get their
// attempts back and may try again after a cooldown.
const clearVines = (state, turnip, now) => {
  const attackers = state.weedAttacks.filter((a) => a.turnipKey === turnip.key);
  if (!turnip.infestedAt && attackers.length === 0) return state;

  const refunds = new Map();
  attackers.forEach((a) => refunds.set(a.weedKey, (refunds.get(a.weedKey) || 0) + 1));
  const cleared = { ...turnip, infestedAt: undefined, protectedUntil: now + REINFECT_COOLDOWN_MS };
  return {
    ...state,
    blocks: state.blocks.map((b) => {
      if (b === turnip) return cleared;
      if (refunds.has(b.key)) return { ...b, takeoversLeft: b.takeoversLeft + refunds.get(b.key) };
      return b;
    }),
    weedAttacks: state.weedAttacks.filter((a) => a.turnipKey !== turnip.key),
  };
};

// Using the held tool on a grid square the player steps onto:
//  - basket: harvests a ripe turnip into the sack, if there's room;
//  - scythe: cuts down anything that has landed there, turnips included;
//  - seed bag: plants a yellow seed, but only on an empty plantable square.
const applyTool = (state, row, col, now) => {
  const here = blockAt(state.blocks, row, col);
  const without = (block) => ({ ...state, blocks: state.blocks.filter((b) => b !== block) });

  switch (state.heldTool) {
    case TOOLS.BASKET:
      if (here && isRipe(here) && state.sack < SACK_CAPACITY) {
        return { ...without(here), sack: state.sack + 1 };
      }
      return state;
    case TOOLS.SCYTHE:
      return here?.landed ? without(here) : state;
    case TOOLS.SEEDS:
      if (here || !isPlantable(row, col)) return state;
      return {
        ...state,
        nextKey: state.nextKey + 1,
        blocks: [...state.blocks, createTurnip({ key: state.nextKey, row, col, now })],
      };
    default:
      return state;
  }
};

const arriveAt = (state, row, col, now) => {
  if (isShippingBox(row, col)) return deliver(state);

  const shedTool = shedToolAt(row, col);
  if (shedTool) return visitShed(state, shedTool);

  if (!isInGrid(row, col)) return state;
  const here = blockAt(state.blocks, row, col);
  const cleared = here?.stage === STAGES.TURNIP ? clearVines(state, here, now) : state;
  return applyTool(cleared, row, col, now);
};

// Moves the player one square (dRow, dCol), if that square can be walked onto.
export const movePlayer = (state, dRow, dCol, now) => {
  const facingLeft = dCol !== 0 ? dCol < 0 : state.player.facingLeft;
  const turned = { ...state, player: { ...state.player, facingLeft } };
  const row = state.player.row + dRow;
  const col = state.player.col + dCol;
  if (!isWalkable(row, col)) return turned;

  if (isInGrid(row, col)) {
    const cell = cellIndex(row, col);
    if (blockedCells(state.blocks, state.trunks).has(cell)) {
      return turned.heldTool === TOOLS.AXE ? swingAxe(turned, cell) : turned;
    }
  }

  return arriveAt({ ...turned, player: { ...turned.player, row, col } }, row, col, now);
};
