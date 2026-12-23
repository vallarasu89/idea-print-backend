import { ContactEnquiry } from "../models";
import { ContactEnquiryInput, ContactStatusUpdateInput } from "../validators/contact.validator";
import { emailService } from "./email.service";
import { ensureDbInitialized } from "../config/dbInit";
import { logger } from "../utils/logger";

export class ContactService {
  async submitEnquiry(data: ContactEnquiryInput) {
    await ensureDbInitialized();
    const enquiry = await ContactEnquiry.create({
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone || null,
      subject: data.subject,
      message: data.message,
      status: "new",
    });

    emailService
      .sendContactNotification({
        name: enquiry.name,
        email: enquiry.email,
        phone: enquiry.phone,
        subject: enquiry.subject,
        message: enquiry.message,
      })
      .catch((err) => logger.error("Failed to send contact notification email:", err));

    return enquiry;
  }

  async getAdminEnquiries(status?: string) {
    await ensureDbInitialized();
    const whereClause: Record<string, any> = {};
    if (status && status !== "all") {
      whereClause.status = status;
    }
    return ContactEnquiry.findAll({
      where: whereClause,
      order: [["created_at", "DESC"]],
    });
  }

  async updateEnquiryStatus(id: string, data: ContactStatusUpdateInput) {
    await ensureDbInitialized();
    const enquiry = await ContactEnquiry.findByPk(id);
    if (!enquiry) throw new Error("Contact enquiry not found");

    return enquiry.update({
      status: data.status,
      admin_notes: data.admin_notes !== undefined ? data.admin_notes : enquiry.admin_notes,
    });
  }
}

export const contactService = new ContactService();
