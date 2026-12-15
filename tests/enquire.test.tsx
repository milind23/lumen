// @vitest-environment jsdom
import React from "react";
import { afterEach, it, vi, expect } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { Enquire } from "../web/Enquire";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it("preserves a failed enquiry and confirms only a successful retry", async () => {
  const send = vi
    .fn()
    .mockResolvedValueOnce({ status: 503 })
    .mockResolvedValueOnce({ status: 204 });
  vi.stubGlobal("fetch", send);
  render(<Enquire id={4} />);
  fireEvent.click(screen.getByText(/Enquire/));
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Sam" } });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "sam@example.org" },
  });
  fireEvent.click(screen.getByText("Send enquiry"));
  await screen.findByRole("alert");
  expect(screen.queryByText(/Thank you/)).toBeNull();
  expect(screen.getByDisplayValue("sam@example.org")).toBeTruthy();
  fireEvent.click(screen.getByText("Send enquiry"));
  await screen.findByText(/Thank you/);
  expect(JSON.parse(send.mock.calls[1][1].body).productId).toBe(4);
});
