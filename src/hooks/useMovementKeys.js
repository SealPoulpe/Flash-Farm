import { useEffect, useRef } from "react";

const KEY_MOVES = {
  w: [-1, 0],
  s: [1, 0],
  a: [0, -1],
  d: [0, 1],
};

// Calls onMove(dRow, dCol) whenever a WASD key is pressed.
export const useMovementKeys = (onMove) => {
  // Keep the latest callback without re-adding the listener each render.
  const onMoveRef = useRef(onMove);
  useEffect(() => {
    onMoveRef.current = onMove;
  }, [onMove]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const move = KEY_MOVES[e.key.toLowerCase()];
      if (!move) return;
      e.preventDefault();
      onMoveRef.current(...move);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
};
