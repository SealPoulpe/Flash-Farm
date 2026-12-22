import { CELL, FIELD_BORDER, FIELD_SIZE, GRID_GAP } from "../game/geometry";
import { useFitScale } from "../hooks/useFitScale";
import { CROWD_HEIGHT, Crowd } from "./hud/Crowd";
import { FIELD_LEFT_MARGIN, Field } from "./field/Field";
import { RENT_BAR_HEIGHT, RentBar } from "./hud/RentBar";
import { TITLE_HEIGHT, Title } from "./hud/Title";
import "./Board.css";

// The whole board: the title and rent bar above the field, the shipping box and man on
// its left, the tool shed on its right, the power-up squares below and the
// crowd of spectators along the bottom.
const LEFT = FIELD_BORDER + FIELD_LEFT_MARGIN; // The shipping box and man
const RIGHT = 2 * (GRID_GAP + CELL); // The tool shed
const FIELD_OUTER_SIZE = FIELD_SIZE + 2 * FIELD_BORDER;
const WIDTH = LEFT + FIELD_OUTER_SIZE + RIGHT;
const BELOW = GRID_GAP + CELL; // The power-up squares
const FIELD_TOP = TITLE_HEIGHT + RENT_BAR_HEIGHT;
const CROWD_GAP = 8;
const CROWD_TOP = FIELD_TOP + FIELD_OUTER_SIZE + BELOW + CROWD_GAP;
const HEIGHT = CROWD_TOP + CROWD_HEIGHT;

const STATUS_HEIGHT = 60; // Room left below the board for the status line

// Laid out at full size, then scaled to fit the window.
export const Board = ({ game }) => {
  const scale = useFitScale(WIDTH, HEIGHT, STATUS_HEIGHT);
  return (
    <div className="board-fit" style={{ width: `${WIDTH * scale}px`, height: `${HEIGHT * scale}px` }}>
      <div
        className="board"
        style={{ width: `${WIDTH}px`, height: `${HEIGHT}px`, transform: `scale(${scale})` }}
      >
        <Title left={LEFT} width={FIELD_OUTER_SIZE} />
        <RentBar rent={game.rent} left={LEFT} top={TITLE_HEIGHT} width={FIELD_OUTER_SIZE} />
        <Field game={game} left={LEFT} top={FIELD_TOP} />
        <Crowd left={0} top={CROWD_TOP} width={WIDTH} cheerId={game.delivery?.id} />
      </div>
    </div>
  );
};
