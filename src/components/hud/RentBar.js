import { RENT_PERIOD_MS } from "../../game/config";
import { GLYPH_HEIGHT, PixelText } from "../pixel/PixelText";
import "./RentBar.css";

const TEXT_PIXEL = 3;
const TEXT_HEIGHT = GLYPH_HEIGHT * TEXT_PIXEL;
const TEXT_GAP = 6;
const BAR_HEIGHT = 18;
const RENT_BAR_GAP_BELOW = 10;
// Total height of the label and bar, so the board can make room above the field.
export const RENT_BAR_HEIGHT = TEXT_HEIGHT + TEXT_GAP + BAR_HEIGHT + RENT_BAR_GAP_BELOW;

const FILL_STEPS = Math.round(RENT_PERIOD_MS / 1000); // One chunk per second

// "Rent is due: N gold" and a bar that fills over RENT_PERIOD_MS from when the game
// starts, then stays full. It fills in one chunk per second for a pixel feel.
export const RentBar = ({ rent, left, top, width }) => (
  <div className="rent" style={{ left: `${left}px`, top: `${top}px`, width: `${width}px` }}>
    <PixelText text={`Rent is due: ${rent} gold`} pixel={TEXT_PIXEL} />
    <div
      className="rent-bar"
      style={{ marginTop: `${TEXT_GAP}px`, height: `${BAR_HEIGHT}px` }}
    >
      <div
        className="rent-bar-fill"
        style={{
          animationDuration: `${RENT_PERIOD_MS}ms`,
          animationTimingFunction: `steps(${FILL_STEPS}, end)`,
        }}
      />
    </div>
  </div>
);
