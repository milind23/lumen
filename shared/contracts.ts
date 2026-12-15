import { z } from "zod";
const photo = z.string().regex(/^\/lights\/[a-z0-9-]+\.webp$/);
export const product = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  category: z.string().min(1),
  price: z.number().positive(),
  rating: z.number().min(0).max(5),
  description: z.string().min(1),
  finish: z.string().min(1),
  placement: z.string().min(1),
  guide: z
    .object({ title: z.string().min(1), copy: z.string().min(1) })
    .optional(),
  image: photo,
  thumbnail: photo,
  wide: photo.optional(),
  alt: z.string().min(1),
  focus: z.number().min(0).max(100),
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
  spotlights?: Product[];
};

export type Detail = Product & { categories: string[] };
