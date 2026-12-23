import { Request, Response } from "express";
import { categoryService } from "../services/category.service";
import { serviceCatalogService } from "../services/service.service";
import { quoteService } from "../services/quote.service";
import { contactService } from "../services/contact.service";
import { settingService } from "../services/setting.service";
import { storageService } from "../services/storage.service";
import { quoteRequestSchema } from "../validators/quote.validator";
import { contactEnquirySchema } from "../validators/contact.validator";
import { apiError, apiSuccess, handleRouteError } from "../utils/apiResponse";

export async function listPublicCategories(_req: Request, res: Response) {
  try {
    const categories = await categoryService.getPublicCategories();
    return apiSuccess(res, categories);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load categories");
  }
}

export async function getPublicCategoryBySlug(req: Request, res: Response) {
  try {
    const slug = String(req.params.slug);
    const category = await categoryService.getCategoryBySlug(slug);
    if (!category) return apiError(res, "Category not found", 404);
    return apiSuccess(res, category);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load category");
  }
}

export async function listPublicServices(req: Request, res: Response) {
  try {
    const {
      categorySlug,
      categoryId,
      search,
      featured,
      page,
      limit,
      sortBy,
      sortOrder,
    } = req.query;

    const result = await serviceCatalogService.getPublicServices({
      categorySlug: typeof categorySlug === "string" ? categorySlug : undefined,
      categoryId: typeof categoryId === "string" ? categoryId : undefined,
      search: typeof search === "string" ? search : undefined,
      isFeatured: featured === "true" ? true : featured === "false" ? false : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 12,
      sortBy: (typeof sortBy === "string" ? sortBy : "display_order") as any,
      sortOrder: (typeof sortOrder === "string" ? sortOrder : "ASC") as any,
    });

    return apiSuccess(res, result.items, "Services retrieved successfully", {
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    });
  } catch (err) {
    return handleRouteError(res, err, "Failed to load services");
  }
}

export async function getPublicServiceBySlug(req: Request, res: Response) {
  try {
    const slug = String(req.params.slug);
    const service = await serviceCatalogService.getServiceBySlug(slug);
    if (!service) return apiError(res, "Service not found", 404);
    return apiSuccess(res, service);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load service");
  }
}

export async function getPublicContent(req: Request, res: Response) {
  try {
    const key = typeof req.query.key === "string" ? req.query.key : undefined;
    const [content, settings, testimonials] = await Promise.all([
      settingService.getContent(key),
      settingService.getSettings(),
      settingService.getPublishedTestimonials(),
    ]);
    return apiSuccess(res, { content, settings, testimonials });
  } catch (err) {
    return handleRouteError(res, err, "Failed to load public content");
  }
}

export async function submitQuoteRequest(req: Request, res: Response) {
  try {
    const validation = quoteRequestSchema.safeParse(req.body);
    if (!validation.success) {
      const errors = validation.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
      return apiError(res, "Validation failed", 400, errors);
    }

    const quote = await quoteService.createQuoteRequest(validation.data);
    return apiSuccess(
      res,
      quote,
      `Quote request ${quote.reference_number} submitted successfully`,
      {},
      201
    );
  } catch (err) {
    return handleRouteError(res, err, "Failed to submit quote request");
  }
}

export async function submitContactEnquiry(req: Request, res: Response) {
  try {
    const validation = contactEnquirySchema.safeParse(req.body);
    if (!validation.success) {
      const errors = validation.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
      return apiError(res, "Validation failed", 400, errors);
    }

    const enquiry = await contactService.submitEnquiry(validation.data);
    return apiSuccess(res, enquiry, "Enquiry submitted successfully", {}, 201);
  } catch (err) {
    return handleRouteError(res, err, "Failed to submit contact enquiry");
  }
}

export async function uploadArtworkFiles(req: Request, res: Response) {
  try {
    const filesField = req.files as Record<string, Express.Multer.File[]> | Express.Multer.File[] | undefined;
    let files: Express.Multer.File[] = [];

    if (Array.isArray(filesField)) {
      files = filesField;
    } else if (filesField && typeof filesField === "object") {
      files = [...(filesField.files || []), ...(filesField.file || [])];
    } else if (req.file) {
      files = [req.file];
    }

    if (files.length === 0) {
      return apiError(res, "No file uploaded. Please select an artwork file.", 400);
    }

    if (files.length > 5) {
      return apiError(res, "Maximum 5 files can be uploaded at a time.", 400);
    }

    const uploadedAssets = [];
    for (const file of files) {
      const result = await storageService.saveFile(file.buffer, file.originalname, file.mimetype);
      uploadedAssets.push(result);
    }

    return apiSuccess(res, uploadedAssets, "Artwork uploaded and verified successfully.", {}, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : "File upload failed";
    return apiError(res, message, 400);
  }
}
