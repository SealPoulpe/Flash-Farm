// Pixel geometry of the field. Shared by the simulation (falling seeds move in
// px) and the components that draw everything.

import { GRID_SIZE } from "./grid";

export const CELL = 72; // Size of one grid square
export const GRID_PAD = 10; // Space between the field's border and the squares
export const GRID_GAP = 10; // Space between squares
export const FIELD_BORDER = 2;
export const CELL_STEP = CELL + GRID_GAP; // Centre-to-centre distance
export const FIELD_SIZE = 2 * GRID_PAD + GRID_SIZE * CELL + (GRID_SIZE - 1) * GRID_GAP;

// Pixel position of the centre of a grid square along one axis, measured
// from the inside of the field's border.
export const cellCenter = (index) => GRID_PAD + index * CELL_STEP + CELL / 2;

// Squares beside and below the field sit one gap outside its border.
const LEFT_SIDE_X = -(FIELD_BORDER + GRID_GAP + CELL / 2);
const RIGHT_SIDE_X = FIELD_SIZE + FIELD_BORDER + GRID_GAP + CELL / 2;
const BELOW_Y = FIELD_SIZE + FIELD_BORDER + GRID_GAP + CELL / 2;

const columnX = (col) => {
  if (col < 0) return LEFT_SIDE_X;
  if (col >= GRID_SIZE) return RIGHT_SIDE_X + (col - GRID_SIZE) * CELL_STEP;
  return cellCenter(col);
};

const rowY = (row) =>
  row >= GRID_SIZE ? BELOW_Y + (row - GRID_SIZE) * CELL_STEP : cellCenter(row);

// Pixel centre of any square, including the ones beside and below the field.
export const squareCenter = (row, col) => ({ x: columnX(col), y: rowY(row) });
