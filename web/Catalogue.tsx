import React, { useState } from "react";
import type { Product, Listing } from "../shared/contracts";
import { Arrow, Rating, productUrl } from "./ui";

function Spotlight({ products }: { products: Product[] }) {
  const [index, show] = useState(0);
  const lamp = products[index];
  const step = (delta: number) =>
    show((current) => (current + delta + products.length) % products.length);
  return (
    <section className="hero" aria-label="Lighting in rooms">
      <img
        className="hero-img"
        key={lamp.id}
        src={lamp.wide}
        alt={lamp.alt}
        style={{ objectPosition: lamp.focus + "% 41%" }}
        fetchPriority="high"
      />
      <div className="wrap hero-content">
        <div>
          <h1>
            The art of <em>light.</em>
          </h1>
          <p>Sculptural lighting for everyday spaces.</p>
          <a className="action light" href="?all">
            Explore collection <Arrow />
          </a>
        </div>
        <div className="hero-bottom">
          {products.length > 1 && (
            <div className="controls">
              <button aria-label="Previous lamp" onClick={() => step(-1)}>
                <Arrow direction="left" />
              </button>
              <button aria-label="Next lamp" onClick={() => step(1)}>
                <Arrow />
              </button>
              <div className="steps" aria-hidden="true">
                {products.map((p) => (
                  <span className={p === lamp ? "current" : ""} key={p.id} />
                ))}
              </div>
            </div>
          )}
          <a className="credit" aria-live="polite" href={productUrl(lamp.id)}>
            {lamp.title} {lamp.category} Lamp <Arrow direction="upRight" />
          </a>
        </div>
      </div>
    </section>
  );
}
function Tile({ lamp, top }: { lamp: Product; top: boolean }) {
  return (
    <a className="tile" href={productUrl(lamp.id)}>
      <div className="photo">
        <img
          src={lamp.thumbnail}
          alt={lamp.alt}
          loading="lazy"
          style={{ objectPosition: lamp.focus + "% center" }}
        />
        {top && <span className="badge">Top rated</span>}
      </div>
      <div className="row">
        <strong>{lamp.title}</strong>
        <Rating value={lamp.rating} />
      </div>
      <div className="row meta">
        <span>{lamp.category} lamp</span>
        <span>${lamp.price}</span>
      </div>
    </a>
  );
}

export function Catalogue({
  data,
  term,
  category,
  all,
}: {
  data: Listing;
  term: string;
  category: string;
  all: boolean;
}) {
  const home = !term && !category && !all;
  const products = home ? data.featured : [...data.featured, ...data.items];
  const heading = term
    ? "Results for “" + term + "”"
    : category
      ? category + " lamps"
      : "All lighting";
  return (
    <>
      {home && !!data.spotlights?.length && (
        <Spotlight products={data.spotlights} />
      )}
      <section className="wrap collection">
        <div className="section-title">
          {home ? (
            <>
              <h2>Featured lights</h2>
              <a className="text-link" href="?all">
                View all lights <Arrow direction="upRight" />
              </a>
            </>
          ) : (
            <>
              <h1>{heading}</h1>
              <span className="count">
                {products.length} {products.length === 1 ? "light" : "lights"}
              </span>
            </>
          )}
        </div>
        {products.length ? (
          <div className={home ? "grid curated" : "grid"}>
            {products.map((lamp) => (
              <Tile
                lamp={lamp}
                key={lamp.id}
                top={Boolean(category) && data.featured.includes(lamp)}
              />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>No lights found. Try “brass” or “table lamp”.</p>
            <a className="action" href="?all">
              Browse all lights <Arrow />
            </a>
          </div>
        )}
      </section>
    </>
  );
}
