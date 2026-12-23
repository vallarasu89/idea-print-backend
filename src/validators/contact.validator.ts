import { z } from "zod";

export const contactEnquirySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Please enter a valid email address").max(100),
  phone: z.string().max(30).optional().nullable(),
  subject: z.string().min(3, "Subject must be at least 3 characters").max(200),
  message: z.string().min(10, "Message must be at least 10 characters").max(3000),
});
export type ContactEnquiryInput = z.infer<typeof contactEnquirySchema>;

export const contactStatusUpdateSchema = z.object({
  status: z.enum(["new", "in_progress", "replied", "closed"]),
  admin_notes: z.string().max(3000).optional().nullable(),
});
export type ContactStatusUpdateInput = z.infer<typeof contactStatusUpdateSchema>;
