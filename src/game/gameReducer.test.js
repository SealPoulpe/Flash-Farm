import {
  ATTACK_TOTAL_MS,
  GIANT_HITS,
  GOLD_PER_TURNIP,
  INFEST_TOTAL_MS,
  LARGE_AT_MS,
  MERGE_DELAY_MS,
  REINFECT_COOLDOWN_MS,
  SMALL_AT_MS,
  STARTING_RENT,
  TRUNK_HITS,
  TURNIP_GROW_MS,
  TURNIP_STEPS,
} from "./config";
import { STAGES, createFallingSeed, createLandedWeed, createTurnip } from "./blocks";
import { cellCenter } from "./geometry";
import { PLAYER_START, cellIndex } from "./grid";
import { gameReducer } from "./reducer";
import { canReachStoneRow, createInitialState } from "./setup";
import { TOOLS } from "./tools";

const NOW = 1_000_000;
// Never drops a seed (DROP_CHANCE is far below 0.5) and always gives a new
// weed one takeover attempt.
const rng = () => 0.5;

const emptyState = (overrides = {}) => ({
  ...createInitialState({ now: NOW, rng: () => 0.99 }), // 0.99: no trunks or weeds
  nextKey: 100,
  ...overrides,
});

const at = (row, col, facingLeft = false) => ({ row, col, facingLeft });
const move = (state, dRow, dCol, now = NOW) => gameReducer(state, { type: "move", dRow, dCol, now });
const tick = (state, now = NOW) => gameReducer(state, { type: "tick", now, rng });
const up = (state, now) => move(state, -1, 0, now);
const largeWeed = (key, row, col, overrides = {}) => ({
  ...createLandedWeed({ key, row, col, now: NOW, age: LARGE_AT_MS, rng }),
  ...overrides,
});
const ripeTurnip = (key, row, col) => ({
  ...createTurnip({ key, row, col, now: NOW - TURNIP_GROW_MS }),
  turnipStep: TURNIP_STEPS,
});
const giant = (key, row, col) => ({ key, row, col, landed: true, stage: STAGES.GIANT });
const blockWithKey = (state, key) => state.blocks.find((b) => b.key === key);

describe("starting state", () => {
  test("the player starts on an empty square and can reach the stone row", () => {
    const state = createInitialState({ now: NOW });
    const start = cellIndex(PLAYER_START.row, PLAYER_START.col);
    expect(state.player).toEqual({ ...PLAYER_START, facingLeft: false });
    expect(state.trunks.map((t) => t.cell)).not.toContain(start);
    expect(canReachStoneRow(new Set(state.trunks.map((t) => t.cell)))).toBe(true);
  });

  test("rent starts at the starting amount, with no gold", () => {
    const state = createInitialState({ now: NOW });
    expect(state.rent).toBe(STARTING_RENT);
    expect(state.gold).toBe(0);
  });
});

describe("moving", () => {
  test("turns to face the way the player moves", () => {
    const state = move(emptyState({ player: at(4, 2) }), 0, -1);
    expect(state.player).toEqual(at(4, 1, true));
  });

  test("a trunk blocks the way", () => {
    const state = up(emptyState({ trunks: [{ cell: cellIndex(4, 0), hits: 0 }] }));
    expect(state.player).toEqual(at(5, 0));
  });

  test("can't leave the board", () => {
    const state = move(emptyState({ player: at(0, 0) }), -1, 0);
    expect(state.player).toEqual(at(0, 0));
  });

  test("can step down onto the power-up row, along it, and back up", () => {
    let state = move(emptyState({ player: at(5, 2) }), 1, 0);
    expect(state.player).toEqual(at(6, 2));
    state = move(state, 0, 1);
    expect(state.player).toEqual(at(6, 3));
    state = move(state, 1, 0); // Nothing below the power-up row
    expect(state.player).toEqual(at(6, 3));
    state = up(state);
    expect(state.player).toEqual(at(5, 3));
  });

  test("the power-up row stops at the field's edges", () => {
    const state = move(emptyState({ player: at(6, 0) }), 0, -1);
    expect(state.player).toEqual(at(6, 0, true));
  });

  test("squares beside the field are never blocked by field cells", () => {
    // (5, -1) would be cell 29 if computed as row * 6 + col.
    const state = move(emptyState({ trunks: [{ cell: 29, hits: 0 }] }), 0, -1);
    expect(state.player).toEqual(at(5, -1, true));
  });
});

describe("the axe", () => {
  const withAxe = (overrides) => emptyState({ heldTool: TOOLS.AXE, ...overrides });

  test("fells a trunk after enough hits, cracking the axe", () => {
    let state = withAxe({ trunks: [{ cell: cellIndex(4, 0), hits: 0 }] });
    for (let i = 1; i < TRUNK_HITS; i++) {
      state = up(state);
      expect(state.trunks[0].hits).toBe(i);
    }
    state = up(state);
    expect(state.trunks).toEqual([]);
    expect(state.axeLogs).toBe(1);
    expect(state.heldTool).toBe(TOOLS.AXE);
    expect(state.player).toEqual(at(5, 0)); // Felling doesn't move the player
  });

  test("breaks on the second log and goes back to the shed", () => {
    let state = withAxe({ axeLogs: 1, trunks: [{ cell: cellIndex(4, 0), hits: TRUNK_HITS - 1 }] });
    state = up(state);
    expect(state.heldTool).toBeNull();
    expect(state.axeLogs).toBe(0);
  });

  test("breaks on felling a giant", () => {
    let state = withAxe({ blocks: [giant(1, 3, 0)] });
    for (let i = 0; i < GIANT_HITS; i++) state = up(up(state)); // First up walks to row 4
    expect(state.blocks).toEqual([]);
    expect(state.heldTool).toBeNull();
  });

  test("without the axe, bumping does nothing", () => {
    const before = emptyState({ trunks: [{ cell: cellIndex(4, 0), hits: 0 }] });
    expect(up(before).trunks).toBe(before.trunks);
  });

  test("a cracked axe is repaired when returned to the shed", () => {
    const state = move(withAxe({ axeLogs: 1, player: at(5, 6) }), 0, 1);
    expect(state.heldTool).toBeNull();
    expect(state.axeLogs).toBe(0);
  });
});

describe("the shed", () => {
  test("picks up a tool, swaps it for another, and puts it back", () => {
    let state = move(emptyState({ player: at(5, 6) }), 0, 1); // Axe square
    expect(state.heldTool).toBe(TOOLS.AXE);
    state = up(state); // Scythe square
    expect(state.heldTool).toBe(TOOLS.SCYTHE);
    state = up(move(state, 1, 0)); // Off and back on
    expect(state.heldTool).toBe(TOOLS.SCYTHE);
  });
});

describe("harvesting and delivering", () => {
  test("the basket harvests a ripe turnip, and delivering pays gold", () => {
    let state = emptyState({ heldTool: TOOLS.BASKET, blocks: [ripeTurnip(1, 4, 0)] });
    state = up(state);
    expect(state.sack).toBe(1);
    expect(state.blocks).toEqual([]);

    state = move(move(state, 1, 0), 0, -1); // Back down, then onto the shipping box
    expect(state.sack).toBe(0);
    expect(state.deposited).toBe(1);
    expect(state.gold).toBe(GOLD_PER_TURNIP);
    expect(state.delivery).toEqual({ id: 1, earned: GOLD_PER_TURNIP });
  });

  test("the basket leaves unripe turnips and doesn't overfill the sack", () => {
    const unripe = createTurnip({ key: 1, row: 4, col: 0, now: NOW });
    expect(up(emptyState({ heldTool: TOOLS.BASKET, blocks: [unripe] })).blocks).toEqual([unripe]);

    const full = emptyState({ heldTool: TOOLS.BASKET, sack: 5, blocks: [ripeTurnip(1, 4, 0)] });
    expect(up(full).sack).toBe(5);
    expect(up(full).blocks).toHaveLength(1);
  });

  test("delivering an empty sack does nothing", () => {
    const state = move(emptyState(), 0, -1);
    expect(state.delivery).toBeNull();
  });
});

describe("the seed bag", () => {
  test("plants a turnip on an empty square", () => {
    const state = up(emptyState({ heldTool: TOOLS.SEEDS }));
    expect(state.blocks).toEqual([createTurnip({ key: 100, row: 4, col: 0, now: NOW })]);
    expect(state.nextKey).toBe(101);
  });

  test("doesn't plant over weeds or on the stone row", () => {
    const seed = createLandedWeed({ key: 1, row: 4, col: 0, now: NOW, age: 0, rng });
    expect(up(emptyState({ heldTool: TOOLS.SEEDS, blocks: [seed] })).blocks).toEqual([seed]);
    expect(move(emptyState({ heldTool: TOOLS.SEEDS }), 0, 1).blocks).toEqual([]);
  });
});

describe("the scythe", () => {
  test("cuts down whatever has landed, turnips included", () => {
    const weed = createLandedWeed({ key: 1, row: 4, col: 0, now: NOW, age: SMALL_AT_MS, rng });
    expect(up(emptyState({ heldTool: TOOLS.SCYTHE, blocks: [weed] })).blocks).toEqual([]);
    const turnip = ripeTurnip(1, 4, 0);
    expect(up(emptyState({ heldTool: TOOLS.SCYTHE, blocks: [turnip] })).blocks).toEqual([]);
  });
});

describe("ticks", () => {
  test("return the same state when nothing changes", () => {
    const state = emptyState({ blocks: [ripeTurnip(1, 4, 0)] });
    expect(tick(state)).toBe(state);
  });

  test("grow weeds through their stages", () => {
    const seed = createLandedWeed({ key: 1, row: 2, col: 2, now: NOW, age: 0, rng });
    let state = emptyState({ blocks: [seed] });
    state = tick(state, NOW + SMALL_AT_MS);
    expect(state.blocks[0].stage).toBe(STAGES.SMALL);
    state = tick(state, NOW + LARGE_AT_MS);
    expect(state.blocks[0].stage).toBe(STAGES.LARGE);
  });

  test("four connected large weeds merge into a giant that blocks the player", () => {
    const old = { landedAt: NOW - LARGE_AT_MS - MERGE_DELAY_MS };
    let state = emptyState({
      player: at(5, 0),
      blocks: [
        largeWeed(1, 3, 0, old),
        largeWeed(2, 3, 1, old),
        largeWeed(3, 4, 0, old),
        largeWeed(4, 4, 1, old),
      ],
    });
    state = tick(state);
    expect(state.blocks).toEqual([{ key: 100, row: 3, col: 0, landed: true, stage: STAGES.GIANT }]);
    expect(up(state).player).toEqual(at(5, 0));
  });
});

describe("weed attacks", () => {
  const setup = () =>
    emptyState({
      player: at(4, 1),
      blocks: [largeWeed(1, 3, 0, { takeoversLeft: 1 }), ripeTurnip(2, 4, 0)],
    });

  test("a large weed turns a neighbouring turnip into a weed", () => {
    let state = tick(setup());
    expect(state.weedAttacks).toMatchObject([
      { weedKey: 1, turnipKey: 2, row: 3, col: 0, direction: "down" },
    ]);
    expect(blockWithKey(state, 1).takeoversLeft).toBe(0);

    state = tick(state, NOW + ATTACK_TOTAL_MS);
    expect(blockWithKey(state, 2).stage).toBe(STAGES.SMALL);
    expect(state.weedAttacks).toEqual([]);
  });

  test("walking onto the turnip clears the attack and refunds the attempt", () => {
    let state = tick(setup());
    state = move(state, 0, -1, NOW + 100);
    expect(state.weedAttacks).toEqual([]);
    expect(blockWithKey(state, 1).takeoversLeft).toBe(1);
    expect(blockWithKey(state, 2).protectedUntil).toBe(NOW + 100 + REINFECT_COOLDOWN_MS);

    expect(tick(state, NOW + 200).weedAttacks).toEqual([]); // Still protected
    expect(tick(state, NOW + 100 + REINFECT_COOLDOWN_MS).weedAttacks).toHaveLength(1);
  });
});

describe("seed infestation", () => {
  const setup = () => {
    const seed = {
      ...createFallingSeed({ key: 3, row: 4, col: 0, rng, targetsCrop: 2 }),
      y: cellCenter(4) - 0.5,
    };
    return emptyState({ player: at(5, 0), blocks: [ripeTurnip(2, 4, 0), seed] });
  };

  test("a seed landing on a turnip starts a ring round it, then takes it over", () => {
    let state = tick(setup());
    expect(state.blocks).toHaveLength(1);
    expect(blockWithKey(state, 2).infestedAt).toBe(NOW);

    state = tick(state, NOW + INFEST_TOTAL_MS);
    expect(blockWithKey(state, 2).stage).toBe(STAGES.SMALL);
  });

  test("walking onto the turnip clears the ring", () => {
    const state = up(tick(setup()), NOW + 100);
    const turnip = blockWithKey(state, 2);
    expect(turnip.infestedAt).toBeUndefined();
    expect(turnip.stage).toBe(STAGES.TURNIP);
  });
});

describe("giant attacks", () => {
  test("a giant turns a neighbouring weed into a trunk", () => {
    const weed = createLandedWeed({ key: 2, row: 2, col: 0, now: NOW, age: SMALL_AT_MS, rng });
    let state = tick(emptyState({ blocks: [giant(1, 0, 0), weed] }));
    expect(state.giantAttacks).toMatchObject([
      { giantKey: 1, targetKey: 2, row: 1, col: 0, direction: "down" },
    ]);

    state = tick(state, NOW + ATTACK_TOTAL_MS);
    expect(blockWithKey(state, 2)).toBeUndefined();
    expect(state.trunks).toEqual([{ cell: cellIndex(2, 0), hits: 0 }]);
    expect(state.giantAttacks).toEqual([]);
  });
});

test("unknown actions throw", () => {
  expect(() => gameReducer(emptyState(), { type: "jump" })).toThrow("Unknown action: jump");
});
