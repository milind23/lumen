import { z } from "zod";
export const product = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  category: z.string().min(1),
  price: z.number().positive(),
  rating: z.number().min(0).max(5),
  description: z.string().min(1),
  image: z.string().regex(/^\/lights\/[a-z0-9-]+\.svg$/),
});
export type Product = z.infer<typeof product>;
export const enquiry = z.strictObject({
  productId: product.shape.id,
  name: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[^\r\n]+$/),
  email: z.string().trim().max(254).email(),
  message: z.string().trim().max(1000).optional(),
});
export type Enquiry = z.infer<typeof enquiry>;
export type Listing = {
  categories: string[];
  featured: Product[];
  items: Product[];
};
