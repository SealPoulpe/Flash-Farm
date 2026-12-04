// Renders pixel art from an array of strings, one character per pixel.
// Characters found in `colors` are drawn as squares; anything else is transparent.
const PixelSprite = ({ rows, colors, pixel = 3 }) => {
  const width = rows[0].length;
  const height = rows.length;
  const rects = [];
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (colors[ch]) {
        rects.push(
          <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={colors[ch]} />
        );
      }
    });
  });
  return (
    <svg
      width={width * pixel}
      height={height * pixel}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
    >
      {rects}
    </svg>
  );
};

export { PixelSprite };
