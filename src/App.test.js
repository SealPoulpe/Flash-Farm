import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders the game with its status line", () => {
  render(<App />);
  expect(screen.getByText(/Sack: 0 \/ 5/)).toBeInTheDocument();
});
