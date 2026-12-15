import React, { useState } from "react";
import type { Product } from "../shared/contracts";
import { Arrow, productUrl } from "./ui";

export function RoomGuide({ products }: { products: Product[] }) {
  const scenes = products.filter((p) => p.guide);
  const [index, show] = useState(0);
  const item = scenes[index];
  if (!item) return null;
  return (
    <section className="guide" aria-label="Room guide">
      <div className="wrap guide-inner">
        <div className="guide-copy">
          <span className="eyebrow">Room guide</span>
          <h2>
            Light for <em>living.</em>
          </h2>
          <div className="rooms" role="group" aria-label="Choose a room">
            {scenes.map((lamp, i) => (
              <button
                type="button"
                key={lamp.id}
                aria-pressed={i === index}
                onClick={() => show(i)}
              >
                {lamp.guide?.title}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <p>{item.guide?.copy}</p>
            <a className="text-link" href={productUrl(item.id)}>
              Discover {item.title} <Arrow direction="upRight" />
            </a>
          </div>
        </div>
        <a className="room-photo" href={productUrl(item.id)}>
          <img
            key={item.id}
            src={item.image}
            alt={item.alt}
            loading="lazy"
            style={{ objectPosition: item.focus + "% center" }}
          />
        </a>
      </div>
    </section>
  );
}
