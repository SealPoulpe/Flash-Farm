import { useEffect, useState } from "react";

const WINDOW_MARGIN = 24;

const fitScale = (width, height, reservedHeight) =>
  Math.min(
    1,
    (window.innerWidth - 2 * WINDOW_MARGIN) / width,
    (window.innerHeight - 2 * WINDOW_MARGIN - reservedHeight) / height
  );

// Scale factor that fits content of the given size in the window, leaving
// `reservedHeight` px free below it. Never enlarges the content.
export const useFitScale = (width, height, reservedHeight = 0) => {
  const [scale, setScale] = useState(() => fitScale(width, height, reservedHeight));

  useEffect(() => {
    const update = () => setScale(fitScale(width, height, reservedHeight));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [width, height, reservedHeight]);

  return scale;
};
