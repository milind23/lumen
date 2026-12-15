import React from "react";
export function Arrow({
  direction = "right",
}: {
  direction?: "right" | "left" | "upRight";
}) {
  return (
    <svg
      className={"arrow " + direction}
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M3 12h17M13 5l7 7-7 7" />
    </svg>
  );
}
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="Lumen home">
      <img src="/lumen.png" width="40" height="40" alt="" />
      Lumen
    </a>
  );
}
export function Rating({ value }: { value: number }) {
  return (
    <span className="rating" aria-label={value + " out of 5"}>
      <svg
        viewBox="0 0 20 20"
        width="15"
        height="15"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M10 1l2.75 5.85L19 7.7l-4.6 4.55L15.6 19 10 15.8 4.4 19l1.2-6.75L1 7.7l6.25-.85z" />
      </svg>
      {value.toFixed(1)}
    </span>
  );
}
export const categoryUrl = (name: string) =>
  "?category=" + encodeURIComponent(name);
export const productUrl = (id: number) => "?product=" + id;
