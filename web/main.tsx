import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import type { Detail, Listing } from "../shared/contracts";
import { Catalogue } from "./Catalogue";
import { ProductPage } from "./ProductPage";
import { Shortlist, Heart, useSaved } from "./Shortlist";
import { Brand, Arrow, categoryUrl } from "./ui";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";

const params = new URLSearchParams(location.search);
const id = params.get("product");
const term = params.get("q")?.trim() || "";
const category = term ? "" : params.get("category") || "";
const saved = params.has("saved") && !term && !category;
const all = params.has("all") && !term && !category && !saved;
const filter = term
  ? "?q=" + encodeURIComponent(term)
  : category
    ? categoryUrl(category)
    : "";
const url = id
  ? "/api/products/" + encodeURIComponent(id)
  : "/api/products" + filter;

function Header({
  categories,
  active,
}: {
  categories: string[];
  active: string;
}) {
  const { ids } = useSaved();
  const links = [
    ["Home", "/"],
    ["All lighting", "?all"],
    ...categories.map((c) => [c, categoryUrl(c)]),
  ];
  return (
    <header>
      <div className="wrap masthead">
        <Brand />
        <nav aria-label="Catalogue">
          {links.map(([label, href]) => (
            <a
              key={href}
              aria-current={active === href ? "page" : undefined}
              href={href}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="tools">
          <form role="search" action="/" className="search">
            <input
              name="q"
              type="search"
              placeholder="Search lights"
              aria-label="Search lights"
              defaultValue={term}
              maxLength={100}
              pattern={String.raw`.*\S.*`}
              title="Enter a word or phrase"
              required
            />
            <button aria-label="Search">
              <svg
                viewBox="0 0 24 24"
                width="21"
                height="21"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <circle cx="10" cy="10" r="7.2" />
                <path d="m15 15 6 6" />
              </svg>
            </button>
          </form>
          <a
            className="saved-link"
            aria-current={saved ? "page" : undefined}
            href="?saved"
            aria-label={"Saved lights (" + ids.length + ")"}
            title="Saved lights"
          >
            <Heart filled={saved} />
            {ids.length > 0 && <span>{ids.length}</span>}
          </a>
        </div>
      </div>
    </header>
  );
}

function pageTitle(data: Listing | Detail) {
  if ("id" in data) return data.title + " " + data.category + " Lamp";
  if (term) return "Search for " + term;
  if (category) return category + " lamps";
  if (saved) return "Saved lights";
  return all ? "All lighting" : "Lighting studio";
}

function App() {
  const [data, set] = useState<Listing | Detail>();
  const [error, fail] = useState("");
  useEffect(() => {
    fetch(url)
      .then(async (response) => {
        if (!response.ok)
          return fail(
            response.status === 404
              ? "Product unavailable"
              : "Could not load the catalogue",
          );
        const result: Listing | Detail = await response.json();
        document.title = pageTitle(result) + " · Lumen";
        set(result);
      })
      .catch(() => fail("Could not load the catalogue"));
  }, []);
  const active =
    data && "id" in data
      ? categoryUrl(data.category)
      : saved
        ? "?saved"
        : all
          ? "?all"
          : filter || "/";
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header categories={data?.categories ?? []} active={active} />
      <main id="main">
        {error ? (
          <div role="alert" className="wrap empty">
            <p>{error}</p>
            <a className="text-link" href="/">
              Return home
            </a>
          </div>
        ) : !data ? (
          <p className="wrap empty" role="status">
            Loading lights…
          </p>
        ) : "id" in data ? (
          <ProductPage product={data} />
        ) : (
          <Catalogue
            data={data}
            term={term}
            category={category}
            all={all}
            saved={saved}
          />
        )}
      </main>
      <footer className="wrap">
        <Brand />
        <a className="text-link" href="#root">
          Back to top <Arrow direction="upRight" />
        </a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Shortlist>
    <App />
  </Shortlist>,
);
