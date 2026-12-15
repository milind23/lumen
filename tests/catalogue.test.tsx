// @vitest-environment jsdom
import React from "react";
import { afterEach, it, expect } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { localSource } from "../api/local-source";
import { select } from "../api/catalogue";
import { Shortlist } from "../web/Shortlist";
import { Catalogue } from "../web/Catalogue";

afterEach(() => {
  cleanup();
  localStorage.clear();
});
it("links each of the five chosen tiles to its own product", async () => {
  const data = select(await localSource.list(), {});
  render(
    <Shortlist>
      <Catalogue data={data} term="" category="" all={false} />
    </Shortlist>,
  );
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
  render(
    <Shortlist>
      <Catalogue data={data} term="" category="Floor" all={false} />
    </Shortlist>,
  );
  expect(screen.getAllByText("Top rated")).toHaveLength(2);
  expect(screen.getAllByRole("link")).toHaveLength(4);
});
it("gives an empty search a way back to the catalogue", async () => {
  const data = select(await localSource.list(), { q: "absent" });
  render(
    <Shortlist>
      <Catalogue data={data} term="absent" category="" all={false} />
    </Shortlist>,
  );
  expect(
    screen
      .getByRole("link", { name: "Browse all lights" })
      .getAttribute("href"),
  ).toBe("?all");
});

it("keeps picks in the browser and removes a lamp from the saved page", async () => {
  const data = select(await localSource.list(), {});
  const home = render(
    <Shortlist>
      <Catalogue data={data} term="" category="" all={false} />
    </Shortlist>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Save Sola" }));
  home.unmount();
  render(
    <Shortlist>
      <Catalogue data={data} term="" category="" all={false} saved />
    </Shortlist>,
  );
  const remove = screen.getByRole("button", { name: "Save Sola" });
  expect(remove.getAttribute("aria-pressed")).toBe("true");
  expect(screen.queryByText("Bell")).toBeNull();
  fireEvent.click(remove);
  expect(screen.getByText(/Select the heart/)).toBeTruthy();
});
it("keeps category badges with the right lamps when sorting by price", async () => {
  const data = select(await localSource.list(), { category: "Table" });
  render(
    <Shortlist>
      <Catalogue data={data} term="" category="Table" all={false} />
    </Shortlist>,
  );
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "low" } });
  const links = screen.getAllByRole("link");
  expect(links[0].textContent).toContain("Fold");
  expect(
    links
      .filter((a) => a.textContent?.includes("Top rated"))
      .map((a) => a.getAttribute("href")),
  ).toEqual(["?product=1", "?product=3"]);
});
