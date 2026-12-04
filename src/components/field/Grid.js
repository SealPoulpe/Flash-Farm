import { GRID_SIZE, STONE_ROW, cellRow } from "../../game/grid";
import { GRID_GAP, GRID_PAD } from "../../game/geometry";
import "./Grid.css";

const CELLS = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => i);

// The field's bevelled, border-only squares; the bottom row is stone.
export const Grid = () => (
  <div
    className="grid"
    style={{
      padding: `${GRID_PAD}px`,
      gap: `${GRID_GAP}px`,
      gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
      gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
    }}
  >
    {CELLS.map((cell) => (
      <div
        key={cell}
        className={cellRow(cell) === STONE_ROW ? "grid-square stone" : "grid-square"}
      />
    ))}
  </div>
);
