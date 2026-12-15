import { it, expect, vi } from "vitest";
import request from "supertest";
import { createApp } from "../api/app";
import { localSource } from "../api/local-source";
import { select } from "../api/catalogue";
import { salesMessage } from "../api/mail";
const contact = { productId: 1, name: "Sam", email: "sam@example.org" };
const api = request(createApp(localSource, async () => {}));
it("keeps the five editorial picks in display order", async () => {
  const { body } = await api.get("/api/products").expect(200);
  expect(body.featured.map((p: { id: number }) => p.id)).toEqual([
    1, 8, 4, 2, 7,
  ]);
});
it("ranks within the category without repeating the two leaders", async () => {
  const { body } = await api.get("/api/products?category=Table").expect(200);
  expect(body.featured).toMatchObject([{ id: 3 }, { id: 1 }]);
  expect(body.items).toMatchObject([{ id: 2 }, { id: 10 }]);
});
it("matches descriptions ignoring case and whitespace", async () => {
  const { body } = await api
    .get("/api/products")
    .query({ q: "  MuSHroom " })
    .expect(200);
  expect(body.items).toMatchObject([{ id: 1 }]);
  expect(body.featured).toEqual([]);
});
it("loads details and handles missing products", async () => {
  expect((await api.get("/api/products/1").expect(200)).body.title).toBe(
    "Sola",
  );
  await api.get("/api/products/999").expect(404);
});
it("rejects invalid input before sending and resolves the title server-side", async () => {
  const send = vi.fn(async () => {});
  const client = request(createApp(localSource, send));
  for (const change of [
    { email: "bad" },
    { name: "  " },
    { to: "other@example.org" },
  ]) {
    await client
      .post("/api/enquiries")
      .send({ ...contact, ...change })
      .expect(400);
  }
  await client
    .post("/api/enquiries")
    .send({ ...contact, productId: 999 })
    .expect(404);
  expect(send).not.toHaveBeenCalled();
  await client.post("/api/enquiries").send(contact).expect(204);
  expect(send).toHaveBeenCalledWith(
    contact,
    expect.objectContaining({ title: "Sola" }),
  );
});
it("reports failed SMTP handoff", async () => {
  await request(
    createApp(localSource, async () => {
      throw Error("offline");
    }),
  )
    .post("/api/enquiries")
    .send(contact)
    .expect(503);
});

it("rejects duplicate or deleted home picks instead of silently showing fewer than five", async () => {
  const items = await localSource.list();
  const broken = (featured: number[]) => () =>
    select(items, {}, { featured, spotlights: [] });
  expect(broken([1, 1, 3, 4, 5])).toThrow(/distinct/);
  expect(broken([1, 2, 3, 4, 999])).toThrow(/Missing/);
});
it("does not leak featured products into empty searches or return partial filters", async () => {
  const { body } = await api
    .get("/api/products")
    .query({ q: "no-such-product" })
    .expect(200);
  expect(body).toMatchObject({ featured: [], items: [] });
  await api.get("/api/products").query({ q: "   " }).expect(400);
  await api
    .get("/api/products")
    .query({ q: "brass", category: "Table" })
    .expect(400);
});
it("matches the product name and category together", async () => {
  const { body } = await api
    .get("/api/products")
    .query({ q: "Arc floor lamp" })
    .expect(200);
  expect(body.items).toMatchObject([{ id: 4 }]);
});
it("addresses sales and sets the customer's email only as the reply address", async () => {
  const [sola] = await localSource.list();
  const mail = salesMessage(
    { ...contact, message: "Is this available?" },
    sola,
    "sales@lumen.test",
  );
  expect(mail).toMatchObject({
    from: "catalogue@lumen.test",
    to: "sales@lumen.test",
    replyTo: contact.email,
  });
  expect(mail.subject).toContain("#1");
  expect(mail.text).toContain("Sola Table Lamp");
  expect(mail.text).toContain("Is this available?");
});
