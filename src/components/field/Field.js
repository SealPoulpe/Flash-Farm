import { STAGES } from "../../game/blocks";
import { SHIPPING_BOX, cellCol, cellRow } from "../../game/grid";
import { CELL, CELL_STEP, FIELD_SIZE, GRID_GAP, cellCenter, squareCenter } from "../../game/geometry";
import { largeWeedCells, vineDirections } from "../../game/vines";
import { DeliveryPopup } from "../hud/DeliveryPopup";
import { GoldTotal } from "../hud/GoldTotal";
import { Player } from "../player/Player";
import { PowerUpRow } from "../stations/PowerUpRow";
import { Shed } from "../stations/Shed";
import { ShippingBox } from "../stations/ShippingBox";
import { SHIPPING_MAN_WIDTH, ShippingMan } from "../stations/ShippingMan";
import { GiantPlant } from "./GiantPlant";
import { Grid } from "./Grid";
import { Trunk } from "./Trunk";
import { Turnip } from "./Turnip";
import { Vine } from "./Vine";
import { VineAttack, VineRing } from "./VineAttack";
import { WeedPlant } from "./WeedPlant";
import "./Field.css";

const BOX = squareCenter(SHIPPING_BOX.row, SHIPPING_BOX.col);

// The shipping man stands just left of the box, his feet level with its bottom.
const SHIPPING_MAN_GAP = 6;
const SHIPPING_MAN_X = BOX.x - CELL / 2 - SHIPPING_MAN_GAP - SHIPPING_MAN_WIDTH / 2;
const SHIPPING_MAN_BOTTOM = BOX.y + CELL / 2;

// Space the shipping box and shipping man take up left of the field.
export const FIELD_LEFT_MARGIN = GRID_GAP + CELL + SHIPPING_MAN_GAP + SHIPPING_MAN_WIDTH + 4;

const Block = ({ block }) => {
  switch (block.stage) {
    case STAGES.TURNIP:
      return <Turnip x={cellCenter(block.col)} y={block.y} step={block.turnipStep} variantKey={block.key} />;
    case STAGES.GIANT:
      // Centred on its 2x2 area.
      return (
        <GiantPlant
          x={cellCenter(block.col) + CELL_STEP / 2}
          y={cellCenter(block.row) + CELL_STEP / 2}
          hits={block.hits}
        />
      );
    default:
      return <WeedPlant x={cellCenter(block.col)} y={block.y} stage={block.stage} variantKey={block.key} />;
  }
};

// The play field and everything on and beside it. Positioned (left, top) on
// the board; the things beside it are positioned relative to it.
export const Field = ({ game, left, top }) => {
  const { blocks, trunks, weedAttacks, giantAttacks, player, heldTool, axeLogs } = game;
  const largeCells = largeWeedCells(blocks);

  return (
    <div
      className="field"
      style={{ left: `${left}px`, top: `${top}px`, width: `${FIELD_SIZE}px`, height: `${FIELD_SIZE}px` }}
    >
      {trunks.map((t) => (
        <Trunk
          key={`trunk-${t.cell}`}
          x={cellCenter(cellCol(t.cell))}
          y={cellCenter(cellRow(t.cell))}
          hits={t.hits}
        />
      ))}
      {blocks
        .filter((b) => b.stage === STAGES.LARGE)
        .flatMap((b) =>
          vineDirections(b.row, b.col, largeCells).map((direction) => (
            <Vine
              key={`vine-${b.key}-${direction}`}
              x={cellCenter(b.col)}
              y={cellCenter(b.row)}
              direction={direction}
            />
          ))
        )}
      {blocks.map((b) => (
        <Block key={b.key} block={b} />
      ))}
      {weedAttacks.map((a) => (
        <VineAttack
          key={a.key}
          x={cellCenter(a.col)}
          y={cellCenter(a.row)}
          direction={a.direction}
          distance={CELL_STEP}
        />
      ))}
      {giantAttacks.map((a) => (
        <VineAttack
          key={a.key}
          x={cellCenter(a.col)}
          y={cellCenter(a.row)}
          direction={a.direction}
          distance={CELL_STEP}
          color="gray"
        />
      ))}
      {blocks
        .filter((b) => b.stage === STAGES.TURNIP && b.infestedAt)
        .map((b) => (
          <VineRing
            key={`infest-${b.key}-${b.infestedAt}`}
            x={cellCenter(b.col)}
            y={cellCenter(b.row)}
          />
        ))}
      <Grid />
      <ShippingBox {...BOX} size={CELL} />
      <GoldTotal gold={game.gold} />
      <ShippingMan x={SHIPPING_MAN_X} bottom={SHIPPING_MAN_BOTTOM} />
      <Shed heldTool={heldTool} axeCracked={axeLogs > 0} />
      <PowerUpRow />
      <DeliveryPopup delivery={game.delivery} />
      <Player
        {...squareCenter(player.row, player.col)}
        facingLeft={player.facingLeft}
        sackCount={game.sack}
        heldTool={heldTool}
        axeCracked={axeLogs > 0}
      />
    </div>
  );
};
