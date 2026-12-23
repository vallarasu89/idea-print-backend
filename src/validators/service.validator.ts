import { z } from "zod";

export const serviceSchema = z.object({
  category_id: z.string().uuid("Please select a valid category"),
  name: z.string().min(2, "Service name must be at least 2 characters").max(150),
  slug: z.string().min(2, "Slug must be at least 2 characters").max(180),
  short_description: z.string().max(250).optional().nullable(),
  description: z.string().max(5000).optional().nullable(),
  cover_image_url: z.string().max(500).optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  is_featured: z.boolean().default(false),
  display_order: z.coerce.number().int().default(0),
  minimum_quantity: z.coerce.number().int().positive().optional().nullable(),
  specifications: z.record(z.string(), z.any()).optional().default({}),
  options: z
    .array(
      z.object({
        option_group: z.string(),
        option_name: z.string(),
        option_value: z.string(),
        is_active: z.boolean().default(true),
        display_order: z.coerce.number().int().default(0),
      })
    )
    .optional()
    .default([]),
  meta_title: z.string().max(150).optional().nullable(),
  meta_description: z.string().max(300).optional().nullable(),
});
export type ServiceInput = z.infer<typeof serviceSchema>;
