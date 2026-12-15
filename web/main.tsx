import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import type { Product, Listing } from "../shared/contracts";
import { Enquire } from "./Enquire";
import "./style.css";
const params = new URLSearchParams(location.search);
const id = params.get("product"),
  q = params.get("q"),
  category = params.get("category");
const url = id
  ? "/api/products/" + encodeURIComponent(id)
  : "/api/products" + location.search;
function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid">
      {products.map((p) => (
        <a key={p.id} href={"?product=" + p.id}>
          <img src={p.image} alt={p.title + " " + p.category + " light"} />
          <div className="line">
            <strong>{p.title}</strong> ${p.price}
          </div>
          <small>
            {p.category} light · ★ {p.rating}
          </small>
        </a>
      ))}
    </div>
  );
}
function Catalogue({ data }: { data: Listing }) {
  return (
    <>
      <nav>
        {["All", ...data.categories].map((c) => (
          <a
            key={c}
            aria-current={!q && c === (category || "All") ? "page" : undefined}
            href={c === "All" ? "/" : "?category=" + encodeURIComponent(c)}
          >
            {c}
          </a>
        ))}
      </nav>
      <p className="caption">
        {q
          ? "Search results"
          : category
            ? "Top rated · " + category
            : "The studio edit / 01"}
      </p>
      <h1>
        {q
          ? "“" + q + "”"
          : category
            ? category + " lighting"
            : "Light, carefully chosen."}
      </h1>
      <Grid products={data.featured} />
      {!data.items.length && !data.featured.length && (
        <p>
          No lights found. <a href="/">Browse all lights</a>
        </p>
      )}
      {!q && data.items.length > 0 && (
        <h2>More {category?.toLowerCase()} lighting</h2>
      )}
      <Grid products={data.items} />
    </>
  );
}
function App() {
  const [data, set] = useState<Listing | Product>();
  const [error, fail] = useState("");
  useEffect(() => {
    fetch(url)
      .then(async (r) => {
        if (!r.ok)
          return fail(
            r.status === 404
              ? "Product unavailable"
              : "Could not load the catalogue",
          );
        set(await r.json());
      })
      .catch(() => fail("Could not load the catalogue"));
  }, []);
  return (
    <>
      <header>
        <a className="brand" href="/">
          ✳ lumen
        </a>
        <form role="search" action="/">
          <input
            name="q"
            aria-label="Search lights"
            placeholder="Search lights"
            defaultValue={q ?? ""}
            required
            pattern=".*\S.*"
            maxLength={100}
          />
          <button>Search</button>
        </form>
      </header>
      <main>
        {error ? (
          <p role="alert">
            {error} <a href="/">Return home</a>
          </p>
        ) : !data ? (
          <p role="status">Loading…</p>
        ) : "id" in data ? (
          <article>
            <img src={data.image} alt={data.title + " light"} />
            <section>
              <a href={"?category=" + encodeURIComponent(data.category)}>
                ← {data.category} lighting
              </a>
              <h1>{data.title}</h1>
              <strong>
                ${data.price} · ★ {data.rating}
              </strong>
              <p>{data.description}</p>
              <Enquire id={data.id} />
            </section>
          </article>
        ) : (
          <Catalogue data={data} />
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
