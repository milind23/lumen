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

it("blocks repeat submissions while a send is pending", async () => {
  let finish!: (value: { status: number }) => void;
  const send = vi.fn(
    () =>
      new Promise<{ status: number }>((resolve) => {
        finish = resolve;
      }),
  );
  vi.stubGlobal("fetch", send);
  render(<Enquire id={1} />);
  fireEvent.click(screen.getByRole("button", { name: "Enquire" }));
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Sam" } });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "sam@example.org" },
  });
  const button = screen.getByRole("button", { name: "Send enquiry" });
  fireEvent.click(button);
  expect(button.hasAttribute("disabled")).toBe(true);
  fireEvent.click(button);
  expect(send).toHaveBeenCalledTimes(1);
  expect(screen.queryByText(/Thank you/)).toBeNull();
  finish({ status: 204 });
  await screen.findByText(/Thank you/);
});

it("keeps a rate-limited draft and tells the customer to wait", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ status: 429 }));
  render(<Enquire id={1} />);
  fireEvent.click(screen.getByRole("button", { name: "Enquire" }));
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Sam" } });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "sam@example.org" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send enquiry" }));
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Wait a minute",
  );
  expect(screen.getByDisplayValue("sam@example.org")).toBeTruthy();
  expect(screen.queryByText(/Thank you/)).toBeNull();
});
