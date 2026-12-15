// @vitest-environment jsdom
import React from "react";
import { afterEach, it, expect } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { localSource } from "../api/local-source";
import { select } from "../api/catalogue";
import { Catalogue } from "../web/Catalogue";

afterEach(cleanup);
it("links each of the five chosen tiles to its own product", async () => {
  const data = select(await localSource.list(), {});
  render(<Catalogue data={data} term="" category="" all={false} />);
  for (const lamp of data.featured) {
    expect(
      screen.getByText(lamp.title).closest("a")?.getAttribute("href"),
    ).toBe("?product=" + lamp.id);
  }
  const before = screen
    .getByRole("link", { name: "Arc Floor Lamp" })
    .getAttribute("href");
  fireEvent.click(screen.getByRole("button", { name: "Next lamp" }));
  expect(
    screen.getByRole("link", { name: "Sola Table Lamp" }).getAttribute("href"),
  ).not.toBe(before);
});
it("identifies the two highest rated lamps and includes both other lamps", async () => {
  const data = select(await localSource.list(), { category: "Floor" });
  render(<Catalogue data={data} term="" category="Floor" all={false} />);
  expect(screen.getAllByText("Top rated")).toHaveLength(2);
  expect(screen.getAllByRole("link")).toHaveLength(4);
});
it("gives an empty search a way back to the catalogue", async () => {
  const data = select(await localSource.list(), { q: "absent" });
  render(<Catalogue data={data} term="absent" category="" all={false} />);
  expect(
    screen
      .getByRole("link", { name: "Browse all lights" })
      .getAttribute("href"),
  ).toBe("?all");
});
