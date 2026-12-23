import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env";
import { logger } from "../utils/logger";

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export class EmailService {
  private transporter: Transporter | null = null;

  constructor() {
    if (env.EMAIL_PROVIDER === "smtp" && env.SMTP_HOST) {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth:
          env.SMTP_USER && env.SMTP_PASSWORD
            ? {
                user: env.SMTP_USER,
                pass: env.SMTP_PASSWORD,
              }
            : undefined,
      });
    }
  }

  async sendMail(payload: EmailPayload): Promise<boolean> {
    try {
      if (this.transporter && env.EMAIL_PROVIDER === "smtp") {
        await this.transporter.sendMail({
          from: env.EMAIL_FROM,
          to: payload.to,
          subject: payload.subject,
          html: payload.html,
          text: payload.text || payload.html.replace(/<[^>]*>?/gm, ""),
        });
        logger.info(`Email sent to ${payload.to}: "${payload.subject}"`);
        return true;
      } else {
        logger.info(`[MOCK EMAIL SENT]`, {
          from: env.EMAIL_FROM,
          to: payload.to,
          subject: payload.subject,
        });
        return true;
      }
    } catch (err) {
      logger.error(`Failed to send email to ${payload.to}:`, err);
      return false;
    }
  }

  async sendQuoteConfirmation(quote: {
    reference_number: string;
    customer_name: string;
    customer_email: string;
    service_name_snapshot: string;
    quantity?: number | null;
    material_option?: string | null;
  }) {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1e293b;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="color: #0f172a; margin: 0;">Idea Print</h2>
          <p style="color: #64748b; font-size: 14px;">Print your imagination</p>
        </div>
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
          <h3 style="margin-top: 0; color: #0284c7;">Quote Request Received: ${quote.reference_number}</h3>
          <p>Hi <strong>${quote.customer_name}</strong>,</p>
          <p>Thank you for requesting a print quotation with Idea Print. Our prepress and production specialists are reviewing your specifications and artwork.</p>
          <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
            <tr><td style="padding: 6px 0; color: #64748b;">Reference:</td><td><strong>${quote.reference_number}</strong></td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;">Service:</td><td><strong>${quote.service_name_snapshot}</strong></td></tr>
            ${quote.quantity ? `<tr><td style="padding: 6px 0; color: #64748b;">Quantity:</td><td>${quote.quantity}</td></tr>` : ""}
            ${quote.material_option ? `<tr><td style="padding: 6px 0; color: #64748b;">Paper Stock:</td><td>${quote.material_option}</td></tr>` : ""}
          </table>
        </div>
        <p style="font-size: 14px; color: #64748b;">Our team typically responds within 1 to 2 business hours with your personalized estimate and digital soft proof.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="font-size: 12px; color: #94a3b8; text-align: center;">Idea Print · Sydney & Melbourne Australia · quotes@ideaprint.com.au</p>
      </div>
    `;

    return this.sendMail({
      to: quote.customer_email,
      subject: `Quote Request Received [${quote.reference_number}] - Idea Print`,
      html,
    });
  }

  async sendAdminQuoteNotification(quote: {
    reference_number: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    service_name_snapshot: string;
    quantity?: number | null;
  }) {
    const html = `
      <div style="font-family: sans-serif; padding: 20px;">
        <h3>New Quote Request Submitted: ${quote.reference_number}</h3>
        <p>A new printing quote request has been submitted on the website.</p>
        <ul>
          <li><strong>Reference:</strong> ${quote.reference_number}</li>
          <li><strong>Customer:</strong> ${quote.customer_name} (${quote.customer_email}, ${quote.customer_phone})</li>
          <li><strong>Service:</strong> ${quote.service_name_snapshot}</li>
          <li><strong>Quantity:</strong> ${quote.quantity || "Not specified"}</li>
        </ul>
        <p><a href="${env.APP_URL}/admin/quote-requests" style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: #fff; text-decoration: none; border-radius: 6px;">Open Admin Dashboard</a></p>
      </div>
    `;

    return this.sendMail({
      to: env.ADMIN_NOTIFICATION_EMAIL,
      subject: `[ADMIN ALERT] New Quote Request ${quote.reference_number}`,
      html,
    });
  }

  async sendContactNotification(enquiry: {
    name: string;
    email: string;
    phone?: string | null;
    subject: string;
    message: string;
  }) {
    const html = `
      <div style="font-family: sans-serif; padding: 20px;">
        <h3>New Contact Enquiry: ${enquiry.subject}</h3>
        <p><strong>From:</strong> ${enquiry.name} (${enquiry.email}, ${enquiry.phone || "No phone"})</p>
        <p><strong>Message:</strong></p>
        <blockquote style="background: #f1f5f9; padding: 12px; border-left: 4px solid #3b82f6;">${enquiry.message}</blockquote>
        <p><a href="${env.APP_URL}/admin/contact-enquiries">View in Admin</a></p>
      </div>
    `;

    return this.sendMail({
      to: env.ADMIN_NOTIFICATION_EMAIL,
      subject: `[CONTACT ENQUIRY] ${enquiry.subject}`,
      html,
    });
  }
}

export const emailService = new EmailService();
