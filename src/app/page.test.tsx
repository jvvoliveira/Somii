import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Home from "./page";

test("identifica a marca Somii para quem usa leitor de tela", () => {
  render(<Home />);

  expect(screen.getByRole("img", { name: "Somii" })).toBeVisible();
});
