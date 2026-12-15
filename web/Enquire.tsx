import React, { useState } from "react";
import { Arrow } from "./ui";
import { enquiry } from "../shared/contracts";
export function Enquire({ id }: { id: number }) {
  const [state, set] = useState<
    "closed" | "open" | "busy" | "done" | "invalid" | "failed" | "limited"
  >("closed");
  if (state === "closed")
    return (
      <button className="action" onClick={() => set("open")}>
        Enquire <Arrow direction="upRight" />
      </button>
    );
  if (state === "done")
    return <p role="status">Thank you! Your enquiry has been sent.</p>;
  return (
    <form
      className="enquiry"
      onSubmit={async (e) => {
        e.preventDefault();
        if (state === "busy") return;
        const data = enquiry.safeParse({
          ...Object.fromEntries(new FormData(e.currentTarget)),
          productId: id,
        });
        if (!data.success) return set("invalid");
        set("busy");
        try {
          const response = await fetch("/api/enquiries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data.data),
          });
          if (response.status === 429) return set("limited");
          set(response.status === 204 ? "done" : "failed");
        } catch {
          set("failed");
        }
      }}
    >
      <fieldset disabled={state === "busy"}>
        <legend>Enquire about this lamp</legend>
        <label>
          Name
          <input
            autoFocus
            name="name"
            required
            maxLength={80}
            autoComplete="name"
          />
        </label>
        <label>
          Email
          <input
            name="email"
            required
            type="email"
            maxLength={254}
            autoComplete="email"
          />
        </label>
        <label>
          Message (optional)
          <textarea name="message" rows={3} maxLength={1000} />
        </label>
      </fieldset>
      {state === "invalid" && (
        <p role="alert">Check your name and email address.</p>
      )}
      {state === "limited" && (
        <p role="alert">
          Too many enquiries. Wait a minute before trying again.
        </p>
      )}
      {state === "failed" && (
        <p role="alert">
          We couldn’t confirm delivery. Please try again later.
        </p>
      )}
      <button className="action" disabled={state === "busy"}>
        {state === "busy" ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
