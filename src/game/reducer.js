// The game state reducer. Actions:
//   { type: "tick", now, rng? }        advance the field by one tick
//   { type: "move", dRow, dCol, now }  move the player one square
// `rng` defaults to Math.random; tests pass their own.

import { movePlayer } from "./player";
import { advanceTick } from "./tick";

export const gameReducer = (state, action) => {
  switch (action.type) {
    case "tick":
      return advanceTick(state, action.now, action.rng ?? Math.random);
    case "move":
      return movePlayer(state, action.dRow, action.dCol, action.now);
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
};
