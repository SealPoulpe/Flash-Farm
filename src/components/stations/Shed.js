import { SHED_COLS, SHED_ROWS, shedToolAt } from "../../game/grid";
import { CELL, squareCenter } from "../../game/geometry";
import { ToolSprite } from "./ToolSprite";
import "./stations.css";

// One stone square of the shed, showing its tool if it's there.
const ShedSquare = ({ x, y, tool, cracked }) => (
  <div
    className="station-square shed-square"
    style={{ left: `${x}px`, top: `${y}px`, width: `${CELL}px`, height: `${CELL}px` }}
  >
    {tool && <ToolSprite tool={tool} pixel={4} cracked={cracked} />}
  </div>
);

// The tool shed right of the field. A tool the player is holding is missing
// from its square.
export const Shed = ({ heldTool, axeCracked }) =>
  SHED_ROWS.flatMap((row) =>
    SHED_COLS.map((col) => {
      const tool = shedToolAt(row, col);
      return (
        <ShedSquare
          key={`${row}-${col}`}
          {...squareCenter(row, col)}
          tool={tool !== heldTool ? tool : undefined}
          cracked={axeCracked}
        />
      );
    })
  );
