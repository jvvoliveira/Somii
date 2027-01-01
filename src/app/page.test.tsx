import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { LandingPage } from "./landing-page";

test("identifica a marca Somii para quem usa leitor de tela", () => {
  render(<LandingPage />);

  expect(screen.getByRole("img", { name: "Somii" })).toBeVisible();
});
