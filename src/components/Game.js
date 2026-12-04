import { useCallback, useReducer } from "react";
import { TICK_MS } from "../game/config";
import { gameReducer } from "../game/reducer";
import { createInitialState } from "../game/setup";
import { useInterval } from "../hooks/useInterval";
import { useMovementKeys } from "../hooks/useMovementKeys";
import { Board } from "./Board";
import { StatusBar } from "./hud/StatusBar";

export const Game = () => {
  const [game, dispatch] = useReducer(gameReducer, undefined, () => createInitialState());

  useInterval(() => dispatch({ type: "tick", now: Date.now() }), TICK_MS);
  useMovementKeys(
    useCallback((dRow, dCol) => dispatch({ type: "move", dRow, dCol, now: Date.now() }), [])
  );

  return (
    <>
      <Board game={game} />
      <br />
      <StatusBar sack={game.sack} deposited={game.deposited} heldTool={game.heldTool} />
    </>
  );
};
