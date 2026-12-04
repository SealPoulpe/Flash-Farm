// The board in grid terms (rows and columns). Row/column positions outside
// the 6x6 field are used for the squares beside it: the shipping box to the
// left (column -1), the tool shed to the right (columns 6 and 7) and the
// power-up squares below (row 6).

import { TOOLS } from "./tools";

export const GRID_SIZE = 6;

export const DIRECTIONS = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1],
};

// Grid squares are also identified by a single cell index.
export const cellIndex = (row, col) => row * GRID_SIZE + col;
export const cellRow = (cell) => Math.floor(cell / GRID_SIZE);
export const cellCol = (cell) => cell % GRID_SIZE;
export const ALL_CELLS = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => i);

export const isInGrid = (row, col) => row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE;

// The bottom row is grey stone: walkable, but nothing grows there.
export const STONE_ROW = GRID_SIZE - 1;
export const isPlantable = (row, col) => isInGrid(row, col) && row !== STONE_ROW;

// The shipping box, just left of the bottom-left grid square.
export const SHIPPING_BOX = { row: GRID_SIZE - 1, col: -1 };
export const isShippingBox = (row, col) => row === SHIPPING_BOX.row && col === SHIPPING_BOX.col;

// The tool shed: two columns of four squares right of the bottom four rows.
// The left column is empty; the right column holds the tools, top to bottom.
export const SHED_COLS = [GRID_SIZE, GRID_SIZE + 1];
export const SHED_ROWS = [GRID_SIZE - 4, GRID_SIZE - 3, GRID_SIZE - 2, GRID_SIZE - 1];
const SHED_TOOLS = {
  [GRID_SIZE - 4]: TOOLS.BASKET,
  [GRID_SIZE - 3]: TOOLS.SEEDS,
  [GRID_SIZE - 2]: TOOLS.SCYTHE,
  [GRID_SIZE - 1]: TOOLS.AXE,
};
export const isShed = (row, col) => SHED_ROWS.includes(row) && SHED_COLS.includes(col);
// The tool kept on a shed square, if any.
export const shedToolAt = (row, col) => (col === SHED_COLS[1] ? SHED_TOOLS[row] : undefined);

// The power-up squares: a row below the field, one under each column.
export const POWER_UP_ROW = GRID_SIZE;
export const POWER_UP_COLS = Array.from({ length: GRID_SIZE }, (_, i) => i);
export const isPowerUpSquare = (row, col) => row === POWER_UP_ROW && POWER_UP_COLS.includes(col);

export const isWalkable = (row, col) =>
  isInGrid(row, col) || isShippingBox(row, col) || isShed(row, col) || isPowerUpSquare(row, col);

// The player starts just right of the shipping box.
export const PLAYER_START = { row: SHIPPING_BOX.row, col: SHIPPING_BOX.col + 1 };
