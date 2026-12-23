import { Request, Response } from "express";
import { AdminUser, Category, ContactEnquiry, MediaAsset, Service } from "../models";
import { ensureDbInitialized } from "../config/dbInit";
import { quoteService } from "../services/quote.service";
import { contactService } from "../services/contact.service";
import { settingService } from "../services/setting.service";
import { storageService } from "../services/storage.service";
import { hashPassword } from "../services/auth.service";
import { quoteStatusUpdateSchema } from "../validators/quote.validator";
import { contactStatusUpdateSchema } from "../validators/contact.validator";
import { adminUserSchema } from "../validators/auth.validator";
import { apiError, apiSuccess, handleRouteError } from "../utils/apiResponse";

export async function getAdminStats(_req: Request, res: Response) {
  try {
    await ensureDbInitialized();
    const [quoteStats, totalServices, totalCategories, totalEnquiries, totalMedia] =
      await Promise.all([
        quoteService.getDashboardStats(),
        Service.count(),
        Category.count({ where: { is_active: true } }),
        ContactEnquiry.count({ where: { status: "new" } }),
        MediaAsset.count(),
      ]);

    return apiSuccess(res, {
      ...quoteStats,
      totalServices,
      totalCategories,
      pendingEnquiries: totalEnquiries,
      totalMedia,
    });
  } catch (err) {
    return handleRouteError(res, err, "Failed to load dashboard statistics");
  }
}

export async function listAdminQuotes(req: Request, res: Response) {
  try {
    const { status, search, serviceId, page, limit, startDate, endDate } = req.query;
    const result = await quoteService.getAdminQuotes({
      status: typeof status === "string" ? status : undefined,
      search: typeof search === "string" ? search : undefined,
      serviceId: typeof serviceId === "string" ? serviceId : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
      startDate: typeof startDate === "string" ? startDate : undefined,
      endDate: typeof endDate === "string" ? endDate : undefined,
    });
    return apiSuccess(res, result.items, "Quote requests retrieved successfully", {
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    });
  } catch (err) {
    return handleRouteError(res, err, "Failed to load quote requests");
  }
}

export async function getAdminQuoteById(req: Request, res: Response) {
  try {
    const quote = await quoteService.getQuoteById(String(req.params.id));
    if (!quote) return apiError(res, "Quote request not found", 404);
    return apiSuccess(res, quote);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load quote request");
  }
}

export async function updateAdminQuoteStatus(req: Request, res: Response) {
  try {
    const validation = quoteStatusUpdateSchema.safeParse(req.body);
    if (!validation.success) {
      return apiError(res, "Validation failed", 400);
    }
    const updated = await quoteService.updateQuoteStatus(
      String(req.params.id),
      validation.data,
      req.admin?.userId
    );
    return apiSuccess(res, updated, "Quote request updated successfully");
  } catch (err) {
    return handleRouteError(res, err, "Failed to update quote request");
  }
}

export async function listAdminEnquiries(req: Request, res: Response) {
  try {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const enquiries = await contactService.getAdminEnquiries(status);
    return apiSuccess(res, enquiries);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load contact enquiries");
  }
}

export async function updateAdminEnquiryStatus(req: Request, res: Response) {
  try {
    const validation = contactStatusUpdateSchema.safeParse(req.body);
    if (!validation.success) {
      return apiError(res, "Validation failed", 400);
    }
    const updated = await contactService.updateEnquiryStatus(
      String(req.params.id),
      validation.data
    );
    return apiSuccess(res, updated, "Enquiry updated successfully");
  } catch (err) {
    return handleRouteError(res, err, "Failed to update enquiry");
  }
}

export async function listAdminMedia(_req: Request, res: Response) {
  try {
    await ensureDbInitialized();
    const media = await MediaAsset.findAll({
      order: [["created_at", "DESC"]],
      limit: 100,
    });
    return apiSuccess(res, media);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load media assets");
  }
}

export async function deleteAdminMedia(req: Request, res: Response) {
  try {
    const deleted = await storageService.deleteFile(String(req.params.id));
    if (!deleted) return apiError(res, "Media asset not found", 404);
    return apiSuccess(res, null, "Media asset deleted");
  } catch (err) {
    return handleRouteError(res, err, "Failed to delete media asset");
  }
}

export async function downloadAdminMedia(req: Request, res: Response) {
  try {
    await ensureDbInitialized();
    const asset = await MediaAsset.findByPk(String(req.params.id));
    if (!asset) return apiError(res, "Media asset not found", 404);

    const fileData = await storageService.getFileBuffer(asset.object_key);
    if (!fileData) return apiError(res, "File not found on storage disk", 404);

    res.setHeader("Content-Type", fileData.mimeType || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(fileData.filename)}"`
    );
    res.setHeader("Content-Length", fileData.buffer.length.toString());
    res.setHeader("Cache-Control", "private, no-cache, no-store, must-revalidate");
    return res.status(200).send(fileData.buffer);
  } catch {
    return apiError(res, "Failed to download file", 500);
  }
}

export async function getAdminContent(_req: Request, res: Response) {
  try {
    const content = await settingService.getContent();
    return apiSuccess(res, content);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load site content");
  }
}

export async function updateAdminContent(req: Request, res: Response) {
  try {
    const { key, value } = req.body;
    if (!key || typeof value !== "object") {
      return apiError(res, "Invalid content payload", 400);
    }
    const updated = await settingService.updateContent(key, value, req.admin?.userId);
    return apiSuccess(res, updated, "Content updated successfully");
  } catch (err) {
    return handleRouteError(res, err, "Failed to update content");
  }
}

export async function getAdminSettings(_req: Request, res: Response) {
  try {
    const settings = await settingService.getSettings();
    return apiSuccess(res, settings);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load settings");
  }
}

export async function updateAdminSettings(req: Request, res: Response) {
  try {
    const { key, value } = req.body;
    if (!key || typeof value !== "object") {
      return apiError(res, "Invalid settings payload", 400);
    }
    const updated = await settingService.updateSetting(key, value, req.admin?.userId);
    return apiSuccess(res, updated, "Settings updated successfully");
  } catch (err) {
    return handleRouteError(res, err, "Failed to update settings");
  }
}

export async function listAdminTestimonials(_req: Request, res: Response) {
  try {
    const items = await settingService.getAllTestimonials();
    return apiSuccess(res, items);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load testimonials");
  }
}

export async function createAdminTestimonial(req: Request, res: Response) {
  try {
    const item = await settingService.createTestimonial(req.body);
    return apiSuccess(res, item, "Testimonial created", {}, 201);
  } catch (err) {
    return handleRouteError(res, err, "Failed to create testimonial");
  }
}

export async function updateAdminTestimonial(req: Request, res: Response) {
  try {
    const item = await settingService.updateTestimonial(String(req.params.id), req.body);
    return apiSuccess(res, item, "Testimonial updated");
  } catch (err) {
    return handleRouteError(res, err, "Failed to update testimonial");
  }
}

export async function deleteAdminTestimonial(req: Request, res: Response) {
  try {
    await settingService.deleteTestimonial(String(req.params.id));
    return apiSuccess(res, null, "Testimonial deleted");
  } catch (err) {
    return handleRouteError(res, err, "Failed to delete testimonial");
  }
}

export async function listAdminUsers(_req: Request, res: Response) {
  try {
    await ensureDbInitialized();
    const users = await AdminUser.findAll({
      attributes: ["id", "name", "email", "role", "is_active", "last_login_at", "created_at"],
      order: [["created_at", "DESC"]],
    });
    return apiSuccess(res, users);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load admin users");
  }
}

export async function createAdminUser(req: Request, res: Response) {
  try {
    await ensureDbInitialized();
    const validation = adminUserSchema.safeParse(req.body);
    if (!validation.success) {
      return apiError(res, "Validation failed", 400);
    }

    const { name, email, password, role, is_active } = validation.data;
    if (!password) {
      return apiError(res, "Password is required for new users", 400);
    }

    const existing = await AdminUser.findOne({ where: { email: email.toLowerCase() } });
    if (existing) {
      return apiError(res, "A user with this email already exists", 400);
    }

    const hashedPassword = await hashPassword(password);
    const user = await AdminUser.create({
      name,
      email: email.toLowerCase(),
      password_hash: hashedPassword,
      role,
      is_active,
    });

    return apiSuccess(
      res,
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_active: user.is_active,
      },
      "Admin user created successfully",
      {},
      201
    );
  } catch (err) {
    return handleRouteError(res, err, "Failed to create user");
  }
}
