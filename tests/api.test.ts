import { it, expect, vi } from "vitest";
import request from "supertest";
import { createApp } from "../api/app";
import { localSource } from "../api/catalogue";
const contact = { productId: 1, name: "Sam", email: "sam@example.org" };
const api = request(createApp(localSource, async () => {}));
it("keeps the five editorial picks in display order", async () => {
  const { body } = await api.get("/api/products").expect(200);
  expect(body.featured.map((p: { id: number }) => p.id)).toEqual([
    4, 1, 7, 2, 6,
  ]);
});
it("ranks within the category without repeating the leader", async () => {
  const { body } = await api.get("/api/products?category=Table").expect(200);
  expect(body.featured).toMatchObject([{ id: 3 }]);
  expect(body.items).toMatchObject([{ id: 1 }, { id: 2 }]);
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
