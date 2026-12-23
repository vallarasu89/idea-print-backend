import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  slug: z.string().min(2, "Slug must be at least 2 characters").max(120),
  short_description: z.string().max(250).optional().nullable(),
  description: z.string().max(3000).optional().nullable(),
  image_url: z.string().max(500).optional().nullable(),
  is_active: z.boolean().default(true),
  display_order: z.coerce.number().int().default(0),
  meta_title: z.string().max(150).optional().nullable(),
  meta_description: z.string().max(300).optional().nullable(),
});
export type CategoryInput = z.infer<typeof categorySchema>;
