import { SHIPPING_BOX } from "../../game/grid";
import { CELL, squareCenter } from "../../game/geometry";
import { PixelText } from "../pixel/PixelText";
import "./DeliveryPopup.css";

const GAP = 8; // Space between the pop-up and the shipping box below it

// Bottom-right corner of the pop-up: just above the box's top-right corner,
// so it stays in the margin left of the field.
const box = squareCenter(SHIPPING_BOX.row, SHIPPING_BOX.col);
const LEFT = box.x + CELL / 2;
const TOP = box.y - CELL / 2 - GAP;

// The gold earned by the latest delivery. Keyed by the delivery's id, so each
// delivery replays the animation.
export const DeliveryPopup = ({ delivery }) =>
  delivery && (
    <div
      key={delivery.id}
      className="delivery-popup"
      style={{ left: `${LEFT}px`, top: `${TOP}px` }}
    >
      <PixelText text={`+${delivery.earned} Gold`} color="#ffd800" pixel={2} />
    </div>
  );
