import { SHED_COLS, SHED_ROWS } from "../../game/grid";
import { CELL, squareCenter } from "../../game/geometry";
import { GLYPH_HEIGHT, PixelText } from "../pixel/PixelText";
import "./GoldTotal.css";

const PIXEL = 3;
const GAP = 8; // Space between the text and the shed below it

// Above the shed's top-left square.
const shedTopLeft = squareCenter(SHED_ROWS[0], SHED_COLS[0]);
const LEFT = shedTopLeft.x - CELL / 2;
const TOP = shedTopLeft.y - CELL / 2 - GAP - GLYPH_HEIGHT * PIXEL;

export const GoldTotal = ({ gold }) => (
  <div className="gold-total" style={{ left: `${LEFT}px`, top: `${TOP}px` }}>
    <PixelText text={`Gold: ${gold}`} color="#ffd800" pixel={PIXEL} />
  </div>
);
