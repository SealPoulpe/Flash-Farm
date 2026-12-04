// Tunable game rules: timings, chances and limits. Times are in milliseconds.

// Simulation step.
export const TICK_MS = 10;

// Weed seeds dropping onto the field.
export const DROP_CHANCE = 0.005; // Chance per tick of a seed dropping (~1 every 2s)
export const SEED_START_SPEED = 1; // px per tick
export const SEED_ACCELERATION = 1.03; // Speed multiplier per tick while falling

// Weed growth, measured from when the seed lands.
export const SMALL_AT_MS = 4000;
export const LARGE_AT_MS = SMALL_AT_MS + 8000;

// How many turnips a new weed may try to take over, as [chance, attempts].
export const TAKEOVER_ODDS = [
  [0.6, 1],
  [0.3, 2],
  [0.1, Infinity],
];

// Turnips (the player's crop).
export const TURNIP_GROW_MS = 20000;
export const TURNIP_STEPS = 7; // Growth steps after the seed; the last one is ripe

// Vines between neighbouring large weeds, and merging into giants.
export const VINE_GROW_MS = 3000;
export const VINE_CONNECT_MS = 300;
// Merge a little after the vines have connected and darkened, so it's visible.
export const MERGE_DELAY_MS = VINE_GROW_MS + VINE_CONNECT_MS + 400;

// Vine attacks: reach the target, wrap a ring round it, then retract.
export const ATTACK_REACH_MS = VINE_GROW_MS;
export const ATTACK_CIRCLE_MS = 5000;
export const ATTACK_RETRACT_MS = 1000;
export const ATTACK_TOTAL_MS = ATTACK_REACH_MS + ATTACK_CIRCLE_MS + ATTACK_RETRACT_MS;
// A weed seed landing on a turnip wraps a ring round it straight away.
export const INFEST_TOTAL_MS = ATTACK_CIRCLE_MS + ATTACK_RETRACT_MS;
// After the player clears vines from a turnip, weeds wait this long to retry.
export const REINFECT_COOLDOWN_MS = 2000;

// Chopping with the axe.
export const GIANT_HITS = 5;
export const TRUNK_HITS = 3;
// The axe cracks after one log and breaks after this many (or on a giant).
export const AXE_LOGS_BEFORE_BREAKING = 2;

// Economy.
export const SACK_CAPACITY = 5;
export const GOLD_PER_TURNIP = 5;
export const RENT_PERIOD_MS = 3 * 60 * 1000;
export const STARTING_RENT = 250;

// Chances per plantable square when the field is first set up.
export const TRUNK_CHANCE = 0.2;
export const START_LARGE_WEED_CHANCE = 0.1;
export const START_SEED_CHANCE = 0.05;
