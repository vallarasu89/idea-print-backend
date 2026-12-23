import { Op } from "sequelize";
import {
  QuoteRequest,
  QuoteRequestAttachment,
  MediaAsset,
  Service,
  Category,
  AdminUser,
  AuditLog,
} from "../models";
import { QuoteRequestInput, QuoteStatusUpdateInput } from "../validators/quote.validator";
import { generateQuoteReference } from "../utils/helpers";
import { emailService } from "./email.service";
import { ensureDbInitialized } from "../config/dbInit";
import { logger } from "../utils/logger";

export interface QuoteListFilter {
  status?: string;
  search?: string;
  serviceId?: string;
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
}

export class QuoteService {
  async createQuoteRequest(data: QuoteRequestInput) {
    await ensureDbInitialized();

    if (data.idempotency_key) {
      const existing = await QuoteRequest.findOne({
        where: { idempotency_key: data.idempotency_key },
        include: [{ model: MediaAsset, as: "attachments" }],
      });
      if (existing) {
        logger.info(`Duplicate quote request detected with idempotency key ${data.idempotency_key}`);
        return existing;
      }
    }

    let categoryNameSnapshot = data.category_name || null;
    let serviceNameSnapshot = data.service_name;

    if (data.service_id) {
      const service = await Service.findByPk(data.service_id, {
        include: [{ model: Category, as: "category" }],
      });
      if (service) {
        serviceNameSnapshot = service.name;
        if ((service as any).category) {
          categoryNameSnapshot = (service as any).category.name;
        }
      }
    }

    let referenceNumber = generateQuoteReference();
    let isUnique = false;
    let attempts = 0;
    while (!isUnique && attempts < 5) {
      const existingRef = await QuoteRequest.findOne({ where: { reference_number: referenceNumber } });
      if (!existingRef) {
        isUnique = true;
      } else {
        referenceNumber = generateQuoteReference();
        attempts++;
      }
    }

    const quote = await QuoteRequest.create({
      reference_number: referenceNumber,
      customer_name: data.customer_name,
      customer_email: data.customer_email.toLowerCase(),
      customer_phone: data.customer_phone,
      company_name: data.company_name || null,
      service_id: data.service_id || null,
      service_name_snapshot: serviceNameSnapshot,
      category_name_snapshot: categoryNameSnapshot,
      quantity: data.quantity || null,
      width: data.width || null,
      height: data.height || null,
      measurement_unit: data.measurement_unit || "mm",
      material_option: data.material_option || null,
      printing_sides: data.printing_sides || null,
      colour_preference: data.colour_preference || null,
      finishing_options: data.finishing_options || [],
      preferred_completion_date: data.preferred_completion_date || null,
      fulfilment_preference: data.fulfilment_preference || null,
      additional_requirements: data.additional_requirements || null,
      status: "new",
      idempotency_key: data.idempotency_key || null,
      privacy_acknowledged: true,
    });

    if (data.attachment_ids && data.attachment_ids.length > 0) {
      const validAssets = await MediaAsset.findAll({
        where: { id: { [Op.in]: data.attachment_ids } },
      });
      for (const asset of validAssets) {
        await QuoteRequestAttachment.create({
          quote_request_id: quote.id,
          media_asset_id: asset.id,
        });
      }
    }

    Promise.all([
      emailService.sendQuoteConfirmation({
        reference_number: quote.reference_number,
        customer_name: quote.customer_name,
        customer_email: quote.customer_email,
        service_name_snapshot: quote.service_name_snapshot,
        quantity: quote.quantity,
        material_option: quote.material_option,
      }),
      emailService.sendAdminQuoteNotification({
        reference_number: quote.reference_number,
        customer_name: quote.customer_name,
        customer_email: quote.customer_email,
        customer_phone: quote.customer_phone,
        service_name_snapshot: quote.service_name_snapshot,
        quantity: quote.quantity,
      }),
    ]).catch((err) => {
      logger.error("Error triggering quote notifications:", err);
    });

    const fetched = await this.getQuoteById(quote.id);
    return fetched || quote;
  }

  async getAdminQuotes(filter: QuoteListFilter = {}) {
    await ensureDbInitialized();
    const page = Math.max(1, filter.page || 1);
    const limit = Math.min(100, Math.max(1, filter.limit || 20));
    const offset = (page - 1) * limit;

    const whereClause: any = {};
    if (filter.status && filter.status !== "all") {
      whereClause.status = filter.status;
    }
    if (filter.serviceId) {
      whereClause.service_id = filter.serviceId;
    }
    if (filter.search) {
      whereClause[Op.or] = [
        { reference_number: { [Op.like]: `%${filter.search}%` } },
        { customer_name: { [Op.like]: `%${filter.search}%` } },
        { customer_email: { [Op.like]: `%${filter.search}%` } },
        { customer_phone: { [Op.like]: `%${filter.search}%` } },
        { company_name: { [Op.like]: `%${filter.search}%` } },
      ];
    }
    if (filter.startDate && filter.endDate) {
      whereClause.created_at = {
        [Op.between]: [new Date(filter.startDate), new Date(filter.endDate)],
      };
    }

    const { count, rows } = await QuoteRequest.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: MediaAsset,
          as: "attachments",
          attributes: ["id", "original_filename", "size_bytes", "detected_mime_type"],
        },
        { model: AdminUser, as: "assignedAdmin", attributes: ["id", "name", "email"] },
      ],
      order: [["created_at", "DESC"]],
      limit,
      offset,
      distinct: true,
    });

    return {
      items: rows,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    };
  }

  async getQuoteById(id: string) {
    await ensureDbInitialized();
    return QuoteRequest.findByPk(id, {
      include: [
        { model: MediaAsset, as: "attachments" },
        { model: AdminUser, as: "assignedAdmin", attributes: ["id", "name", "email"] },
        { model: Service, as: "service", attributes: ["id", "name", "slug"] },
      ],
    });
  }

  async updateQuoteStatus(id: string, updateData: QuoteStatusUpdateInput, actorAdminId?: string) {
    await ensureDbInitialized();
    const quote = await QuoteRequest.findByPk(id);
    if (!quote) throw new Error("Quote request not found");

    const previousStatus = quote.status;
    await quote.update({
      status: updateData.status,
      admin_notes: updateData.admin_notes !== undefined ? updateData.admin_notes : quote.admin_notes,
      assigned_admin_id:
        updateData.assigned_admin_id !== undefined
          ? updateData.assigned_admin_id
          : quote.assigned_admin_id,
    });

    await AuditLog.create({
      actor_admin_id: actorAdminId || null,
      action: "UPDATE_QUOTE_STATUS",
      entity_type: "QuoteRequest",
      entity_id: quote.id,
      metadata: {
        reference_number: quote.reference_number,
        previous_status: previousStatus,
        new_status: updateData.status,
      },
    });

    return this.getQuoteById(id);
  }

  async getDashboardStats() {
    await ensureDbInitialized();
    const [totalQuotes, newQuotes, underReview, responded, closed] = await Promise.all([
      QuoteRequest.count(),
      QuoteRequest.count({ where: { status: "new" } }),
      QuoteRequest.count({ where: { status: "under_review" } }),
      QuoteRequest.count({ where: { status: "responded" } }),
      QuoteRequest.count({ where: { status: "closed" } }),
    ]);

    const recentQuotes = await QuoteRequest.findAll({
      limit: 5,
      order: [["created_at", "DESC"]],
      attributes: [
        "id",
        "reference_number",
        "customer_name",
        "service_name_snapshot",
        "status",
        "created_at",
      ],
    });

    return {
      totalQuotes,
      newQuotes,
      underReview,
      responded,
      closed,
      recentQuotes,
    };
  }
}

export const quoteService = new QuoteService();
