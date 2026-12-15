import React, { useRef } from "react";
import type { Detail } from "../shared/contracts";
import { Enquire } from "./Enquire";
import { Arrow, Rating, categoryUrl } from "./ui";
import { SaveButton } from "./Shortlist";

function ImageViewer({ product: p }: { product: Detail }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="viewer">
      <button
        className="enlarge"
        aria-label={"Enlarge " + p.title + " photo"}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <img
          src={p.image}
          alt={p.alt}
          style={{ objectPosition: p.focus + "% center" }}
        />
        <span aria-hidden="true">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M14 4h6v6M4 14v6h6M13 11l7-7M4 20l7-7" />
          </svg>
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={p.title + " photograph"}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <button
          type="button"
          aria-label="Close photo"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        <img src={p.wide ?? p.image} loading="lazy" alt={p.alt} />
      </dialog>
    </div>
  );
}

export function ProductPage({ product: p }: { product: Detail }) {
  return (
    <article className="wrap">
      <a className="back" href={categoryUrl(p.category)}>
        <Arrow direction="left" />
        {p.category} lamps
      </a>
      <div className="detail">
        <ImageViewer product={p} />
        <section>
          <div className="row">
            <span className="kicker">{p.category} lamp</span>
            <Rating value={p.rating} />
          </div>
          <div className="row">
            <h1>{p.title}</h1>
            <SaveButton lamp={p} />
          </div>
          <strong className="price">${p.price} USD</strong>
          <p>{p.description}</p>
          <dl className="specs">
            <div>
              <dt>Finish</dt>
              <dd>{p.finish}</dd>
            </div>
            <div>
              <dt>Suggested placement</dt>
              <dd>{p.placement}</dd>
            </div>
          </dl>
          <Enquire id={p.id} />
        </section>
      </div>
    </article>
  );
}
