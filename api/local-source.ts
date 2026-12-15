import { z } from "zod";
import { product } from "../shared/contracts";
import { select, type ProductSource } from "./catalogue";
import inventory from "./inventory.json";

// Fail on inconsistent editor data before serving the first request.
const stock = z.array(product).parse(inventory);
if (new Set(stock.map((p) => p.id)).size !== stock.length)
  throw new Error("Duplicate product ID");
select(stock, {});
export const localSource: ProductSource = {
  async list() {
    return stock;
  },
};
