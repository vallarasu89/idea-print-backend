import { Request, Response } from "express";
import { categoryService } from "../services/category.service";
import { serviceCatalogService } from "../services/service.service";
import { categorySchema } from "../validators/category.validator";
import { serviceSchema } from "../validators/service.validator";
import { apiError, apiSuccess, handleRouteError } from "../utils/apiResponse";

export async function listAdminCategories(_req: Request, res: Response) {
  try {
    const categories = await categoryService.getAdminCategories();
    return apiSuccess(res, categories);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load categories");
  }
}

export async function createAdminCategory(req: Request, res: Response) {
  try {
    const validation = categorySchema.safeParse(req.body);
    if (!validation.success) {
      return apiError(
        res,
        "Validation failed",
        400,
        validation.error.issues.map((i) => i.message)
      );
    }
    const category = await categoryService.createCategory(validation.data);
    return apiSuccess(res, category, "Category created successfully", {}, 201);
  } catch (err) {
    return handleRouteError(res, err, err instanceof Error ? err.message : "Failed to create category");
  }
}

export async function updateAdminCategory(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const validation = categorySchema.partial().safeParse(req.body);
    if (!validation.success) {
      return apiError(res, "Validation failed", 400);
    }
    const updated = await categoryService.updateCategory(id, validation.data);
    return apiSuccess(res, updated, "Category updated successfully");
  } catch (err) {
    return handleRouteError(res, err, err instanceof Error ? err.message : "Failed to update category");
  }
}

export async function deleteAdminCategory(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    await categoryService.deleteCategory(id);
    return apiSuccess(res, null, "Category deleted successfully");
  } catch (err) {
    return apiError(res, err instanceof Error ? err.message : "Failed to delete category", 400);
  }
}

export async function listAdminServices(req: Request, res: Response) {
  try {
    const { categoryId, search, status, page, limit } = req.query;
    const result = await serviceCatalogService.getAdminServices({
      categoryId: typeof categoryId === "string" ? categoryId : undefined,
      search: typeof search === "string" ? search : undefined,
      status: typeof status === "string" ? status : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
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

export async function createAdminService(req: Request, res: Response) {
  try {
    const validation = serviceSchema.safeParse(req.body);
    if (!validation.success) {
      return apiError(
        res,
        "Validation failed",
        400,
        validation.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`)
      );
    }
    const service = await serviceCatalogService.createService(validation.data);
    return apiSuccess(res, service, "Service created successfully", {}, 201);
  } catch (err) {
    return handleRouteError(res, err, err instanceof Error ? err.message : "Failed to create service");
  }
}

export async function getAdminServiceById(req: Request, res: Response) {
  try {
    const service = await serviceCatalogService.getServiceById(String(req.params.id));
    if (!service) return apiError(res, "Service not found", 404);
    return apiSuccess(res, service);
  } catch (err) {
    return handleRouteError(res, err, "Failed to load service");
  }
}

export async function updateAdminService(req: Request, res: Response) {
  try {
    const validation = serviceSchema.partial().safeParse(req.body);
    if (!validation.success) {
      return apiError(res, "Validation failed", 400);
    }
    const updated = await serviceCatalogService.updateService(String(req.params.id), validation.data);
    return apiSuccess(res, updated, "Service updated successfully");
  } catch (err) {
    return handleRouteError(res, err, err instanceof Error ? err.message : "Failed to update service");
  }
}

export async function deleteAdminService(req: Request, res: Response) {
  try {
    const result = await serviceCatalogService.deleteService(String(req.params.id));
    return apiSuccess(res, result, result.message || "Service deleted successfully");
  } catch (err) {
    return apiError(res, err instanceof Error ? err.message : "Failed to delete service", 400);
  }
}
