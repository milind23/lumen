import express from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { enquiry, type Enquiry, type Product } from "../shared/contracts";
import { categoriesOf, select, type ProductSource } from "./catalogue";
export type NotifySales = (contact: Enquiry, product: Product) => Promise<void>;
const query = z
  .strictObject({
    q: z.string().trim().min(1).max(100).optional(),
    category: z.string().trim().min(1).max(80).optional(),
  })
  .refine((f) => !(f.q && f.category));
export function createApp(source: ProductSource, notify: NotifySales) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "8kb" }));
  app.get("/api/products", async (req, res) => {
    const filter = query.safeParse(req.query);
    if (!filter.success) return res.sendStatus(400);
    res.json(select(await source.list(), filter.data));
  });
  app.get("/api/products/:id", async (req, res) => {
    const products = await source.list();
    const item = products.find((p) => String(p.id) === req.params.id);
    if (!item) return res.sendStatus(404);
    res.json({ ...item, categories: categoriesOf(products) });
  });
  app.post(
    "/api/enquiries",
    rateLimit({ windowMs: 60000, limit: 10 }),
    async (req, res) => {
      const body = enquiry.safeParse(req.body);
      if (!body.success) return res.sendStatus(400);
      const item = (await source.list()).find(
        (p) => p.id === body.data.productId,
      );
      if (!item) return res.sendStatus(404);
      try {
        await notify(body.data, item);
      } catch {
        return res.sendStatus(503);
      }
      res.status(204).end();
    },
  );
  app.use(express.static("web/dist"));
  const errorHandler: express.ErrorRequestHandler = (err, _req, res, _next) => {
    res.sendStatus([400, 413, 415].includes(err.status) ? err.status : 500);
  };
  app.use(errorHandler);
  return app;
}
