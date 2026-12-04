import { POWER_UP_COLS, POWER_UP_ROW } from "../../game/grid";
import { CELL, squareCenter } from "../../game/geometry";
import "./stations.css";

// The row of blue squares below the field, where power-ups will go.
export const PowerUpRow = () =>
  POWER_UP_COLS.map((col) => {
    const { x, y } = squareCenter(POWER_UP_ROW, col);
    return (
      <div
        key={col}
        className="station-square power-up-square"
        style={{ left: `${x}px`, top: `${y}px`, width: `${CELL}px`, height: `${CELL}px` }}
      />
    );
  });
