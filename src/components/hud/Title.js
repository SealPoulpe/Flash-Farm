import { PixelSprite } from "../pixel/PixelSprite";
import "./Title.css";

// Chunky title letters, 8 pixels tall with strokes 2 pixels wide.
const LETTERS = {
  F: ["######", "######", "##....", "#####.", "#####.", "##....", "##....", "##...."],
  L: ["##....", "##....", "##....", "##....", "##....", "##....", "######", "######"],
  A: [".####.", "######", "##..##", "##..##", "######", "######", "##..##", "##..##"],
  S: [".#####", "######", "##....", "#####.", ".#####", "....##", "######", "#####."],
  H: ["##..##", "##..##", "##..##", "######", "######", "##..##", "##..##", "##..##"],
  R: ["#####.", "######", "##..##", "######", "#####.", "##.##.", "##..##", "##..##"],
  M: ["##....##", "###..###", "########", "########", "##.##.##", "##....##", "##....##", "##....##"],
};
const LETTER_HEIGHT = 8;
const LIGHT_ROWS = 4; // The top half of each letter is the lighter shade
const WORD_GAP = "....";

// Y/O = light/dark gold ("FLASH"), L/G = light/dark green ("FARM"), K = shadow
const COLORS = { Y: "#ffe066", O: "#f2b230", L: "#9be36b", G: "#5cb846", K: "#14171b" };

// One row of a word, its filled pixels shaded by height.
const wordRow = (word, y, light, dark) =>
  [...word]
    .map((ch) => LETTERS[ch][y])
    .join(".")
    .replace(/#/g, y < LIGHT_ROWS ? light : dark);

const LETTER_ROWS = Array.from(
  { length: LETTER_HEIGHT },
  (_, y) => wordRow("FLASH", y, "Y", "O") + WORD_GAP + wordRow("FARM", y, "L", "G")
);

// Adds a hard shadow one pixel down and right, behind the letters.
const withShadow = (rows) => {
  const blank = ".".repeat(rows[0].length + 1);
  const padded = [...rows.map((row) => `${row}.`), blank];
  return padded.map((row, y) =>
    [...row]
      .map((ch, x) => (ch === "." && y > 0 && x > 0 && padded[y - 1][x - 1] !== "." ? "K" : ch))
      .join("")
  );
};

const ROWS = withShadow(LETTER_ROWS);
const PIXEL = 6;
const GAP_BELOW = 18;
// Total height of the title, so the board can make room above the rent bar.
export const TITLE_HEIGHT = ROWS.length * PIXEL + GAP_BELOW;

export const Title = ({ left, width }) => (
  <h1 className="title" aria-label="Flash Farm" style={{ left: `${left}px`, width: `${width}px` }}>
    <PixelSprite rows={ROWS} colors={COLORS} pixel={PIXEL} />
  </h1>
);
