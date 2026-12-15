import React, { useState } from "react";
import type { Product, Listing } from "../shared/contracts";
import { Arrow, Rating, productUrl } from "./ui";
import { SaveButton, useSaved } from "./Shortlist";
import { RoomGuide } from "./RoomGuide";

function Spotlight({ products }: { products: Product[] }) {
  const [index, show] = useState(0);
  const lamp = products[index];
  const step = (delta: number) =>
    show((current) => (current + delta + products.length) % products.length);
  const label = lamp.title + " " + lamp.category + " Lamp";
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
          <span className="eyebrow">Lumen lighting studio</span>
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
                {String(index + 1).padStart(2, "0")}
                <span>
                  <i
                    style={{
                      width: (100 * (index + 1)) / products.length + "%",
                    }}
                  />
                </span>
                {String(products.length).padStart(2, "0")}
              </div>
            </div>
          )}
          <a
            className="credit"
            href={productUrl(lamp.id)}
            aria-label={label}
            aria-live="polite"
          >
            <img
              src={lamp.thumbnail}
              alt=""
              style={{ objectPosition: lamp.focus + "% center" }}
            />
            <span>
              {label}
              <small>
                ${lamp.price} · {lamp.finish}
              </small>
            </span>
            <Arrow direction="upRight" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Tile({ lamp, top }: { lamp: Product; top: boolean }) {
  return (
    <div className="tile">
      <a href={productUrl(lamp.id)}>
        <div className="photo">
          <img
            src={lamp.thumbnail}
            alt={lamp.alt}
            loading="lazy"
            style={{ objectPosition: lamp.focus + "% center" }}
          />
          {top && <span className="badge">Top rated</span>}
          <span className="view" aria-hidden="true">
            View lamp <Arrow direction="upRight" />
          </span>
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
      <SaveButton lamp={lamp} />
    </div>
  );
}

function byOrder(products: Product[], order: string) {
  const sorted = products.slice();
  switch (order) {
    case "low":
      return sorted.sort((a, b) => a.price - b.price);
    case "high":
      return sorted.sort((a, b) => b.price - a.price);
    case "rating":
      return sorted.sort((a, b) => b.rating - a.rating || a.id - b.id);
    default:
      return products;
  }
}
type Props = {
  data: Listing;
  term: string;
  category: string;
  all: boolean;
  saved?: boolean;
};
export function Catalogue({ data, term, category, all, saved = false }: Props) {
  const { ids } = useSaved();
  const [order, sort] = useState("default");
  const home = !term && !category && !all && !saved;
  const inventory = [...data.featured, ...data.items];
  const visible = home
    ? data.featured
    : saved
      ? inventory.filter((item) => ids.includes(item.id))
      : inventory;
  const products = byOrder(visible, order);
  const heading = term
    ? "Results for “" + term + "”"
    : category
      ? category + " lamps"
      : saved
        ? "Saved lights"
        : "All lighting";
  return (
    <>
      {home && !!data.spotlights?.length && (
        <Spotlight products={data.spotlights} />
      )}
      <section
        className="wrap collection"
        aria-label={home ? "Featured lights" : heading}
      >
        {home ? (
          <div className="section-title">
            <h2>Featured lights</h2>
            <a className="text-link" href="?all">
              View all lights <Arrow direction="upRight" />
            </a>
          </div>
        ) : (
          <div className="section-title listing">
            <div>
              <h1>{heading}</h1>
              <span className="count">
                {products.length} {products.length === 1 ? "light" : "lights"}
                {saved ? " · Saved in this browser" : ""}
              </span>
            </div>
            {products.length > 1 && (
              <label className="sort">
                Sort by
                <select value={order} onChange={(e) => sort(e.target.value)}>
                  <option value="default">
                    {category ? "Top rated first" : "Studio order"}
                  </option>
                  <option value="low">Lowest price</option>
                  <option value="high">Highest price</option>
                  {!category && <option value="rating">Highest rating</option>}
                </select>
              </label>
            )}
          </div>
        )}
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
            <p>
              {saved
                ? "Select the heart on a lamp to save it here."
                : "No lights found. Try “brass” or “table lamp”."}
            </p>
            <a className="action" href="?all">
              Browse all lights <Arrow />
            </a>
          </div>
        )}
      </section>
      {home && <RoomGuide products={inventory} />}
    </>
  );
}
