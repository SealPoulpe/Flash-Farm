import { SACK_CAPACITY } from "../../game/config";
import { TOOL_NAMES } from "../../game/tools";

export const StatusBar = ({ sack, deposited, heldTool }) => (
  <div>
    Sack: {sack} / {SACK_CAPACITY} &nbsp;·&nbsp; Deposited: {deposited} &nbsp;·&nbsp; Holding:{" "}
    {heldTool ? TOOL_NAMES[heldTool] : "nothing"}
  </div>
);
