// Randomness helpers. `rng` is a function returning a number in [0, 1), like
// Math.random; passing it in keeps the game logic testable.

export const pickRandom = (items, rng) => items[Math.floor(rng() * items.length)];

// Fisher-Yates shuffle (returns a new array).
export const shuffled = (items, rng) => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Picks an outcome from [[chance, value], ...] pairs whose chances sum to 1.
export const pickWeighted = (odds, rng) => {
  let r = rng();
  for (const [chance, value] of odds) {
    if (r < chance) return value;
    r -= chance;
  }
  return odds[odds.length - 1][1];
};
