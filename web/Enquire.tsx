import React, { useState } from "react";
import { enquiry } from "../shared/contracts";
export function Enquire({ id }: { id: number }) {
  const [state, set] = useState<
    "closed" | "open" | "busy" | "done" | "invalid" | "failed"
  >("closed");
  if (state === "closed")
    return <button onClick={() => set("open")}>Enquire ↗</button>;
  if (state === "done")
    return <p role="status">Thank you! Your enquiry has been sent.</p>;
  return (
    <form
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
          set(response.status === 204 ? "done" : "failed");
        } catch {
          set("failed");
        }
      }}
    >
      <label>
        Name
        <input name="name" required maxLength={80} autoComplete="name" />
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
        <textarea name="message" maxLength={1000} />
      </label>
      {state === "invalid" && (
        <p role="alert">Check your name and email address.</p>
      )}
      {state === "failed" && (
        <p role="alert">
          We couldn’t confirm delivery. Please try again later.
        </p>
      )}
      <button disabled={state === "busy"}>
        {state === "busy" ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
