import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import type { Detail, Listing } from "../shared/contracts";
import { Catalogue } from "./Catalogue";
import { Enquire } from "./Enquire";
import { Brand, Arrow, Rating, categoryUrl } from "./ui";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";

const params = new URLSearchParams(location.search);
const id = params.get("product");
const term = params.get("q")?.trim() || "";
const category = term ? "" : params.get("category") || "";
const all = params.has("all") && !term && !category;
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
        <form role="search" action="/" className="search">
          <input
            name="q"
            type="search"
            placeholder="Search lights"
            aria-label="Search lights"
            defaultValue={term}
            maxLength={100}
            pattern=".*\S.*"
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
      </div>
    </header>
  );
}

function ProductPage({ product: p }: { product: Detail }) {
  return (
    <article className="wrap">
      <a className="back" href={categoryUrl(p.category)}>
        <Arrow direction="left" />
        {p.category} lamps
      </a>
      <div className="detail">
        <img
          src={p.image}
          alt={p.alt}
          style={{ objectPosition: p.focus + "% center" }}
        />
        <section>
          <div className="row">
            <span className="kicker">{p.category} lamp</span>
            <Rating value={p.rating} />
          </div>
          <h1>{p.title}</h1>
          <strong className="price">${p.price} USD</strong>
          <p>{p.description}</p>
          <Enquire id={p.id} />
        </section>
      </div>
    </article>
  );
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
        document.title =
          ("id" in result
            ? result.title + " " + result.category + " Lamp"
            : term
              ? "Search for " + term
              : category
                ? category + " lamps"
                : all
                  ? "All lighting"
                  : "Lighting studio") + " · Lumen";
        set(result);
      })
      .catch(() => fail("Could not load the catalogue"));
  }, []);
  const active =
    data && "id" in data
      ? categoryUrl(data.category)
      : all
        ? "?all"
        : filter || "/";
  return (
    <>
      <Header categories={data?.categories ?? []} active={active} />
      <main>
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
          <Catalogue data={data} term={term} category={category} all={all} />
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
createRoot(document.getElementById("root")!).render(<App />);
