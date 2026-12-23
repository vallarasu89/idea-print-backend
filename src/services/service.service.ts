import { Op } from "sequelize";
import { Service, Category, ServiceImage, ServiceOption, QuoteRequest } from "../models";
import { ServiceInput } from "../validators/service.validator";
import { ensureDbInitialized } from "../config/dbInit";

export interface PublicServicesFilter {
  categorySlug?: string;
  categoryId?: string;
  search?: string;
  isFeatured?: boolean;
  page?: number;
  limit?: number;
  sortBy?: "display_order" | "name" | "created_at";
  sortOrder?: "ASC" | "DESC";
}

export class ServiceCatalogService {
  async getPublicServices(filter: PublicServicesFilter = {}) {
    await ensureDbInitialized();
    const page = Math.max(1, filter.page || 1);
    const limit = Math.min(50, Math.max(1, filter.limit || 12));
    const offset = (page - 1) * limit;

    const whereClause: any = {
      status: "published",
    };

    if (filter.isFeatured !== undefined) {
      whereClause.is_featured = filter.isFeatured;
    }

    if (filter.search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${filter.search}%` } },
        { short_description: { [Op.like]: `%${filter.search}%` } },
        { description: { [Op.like]: `%${filter.search}%` } },
      ];
    }

    if (filter.categoryId) {
      whereClause.category_id = filter.categoryId;
    }

    const categoryInclude: Record<string, any> = {
      model: Category,
      as: "category",
      attributes: ["id", "name", "slug"],
    };

    if (filter.categorySlug) {
      categoryInclude.where = { slug: filter.categorySlug };
      categoryInclude.required = true;
    }

    const sortBy = filter.sortBy || "display_order";
    const sortOrder = filter.sortOrder || "ASC";

    const { count, rows } = await Service.findAndCountAll({
      where: whereClause,
      include: [
        categoryInclude,
        {
          model: ServiceImage,
          as: "images",
          attributes: ["id", "image_url", "alt_text", "display_order"],
          required: false,
        },
      ],
      order: [[sortBy, sortOrder], ["name", "ASC"]],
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

  async getServiceBySlug(slug: string) {
    await ensureDbInitialized();
    return Service.findOne({
      where: { slug, status: "published" },
      include: [
        { model: Category, as: "category" },
        {
          model: ServiceImage,
          as: "images",
          order: [["display_order", "ASC"]],
        },
        {
          model: ServiceOption,
          as: "options",
          where: { is_active: true },
          required: false,
          order: [["display_order", "ASC"]],
        },
      ],
    });
  }

  async getAdminServices(
    filter: { categoryId?: string; search?: string; status?: string; page?: number; limit?: number } = {}
  ) {
    await ensureDbInitialized();
    const page = Math.max(1, filter.page || 1);
    const limit = Math.min(100, Math.max(1, filter.limit || 20));
    const offset = (page - 1) * limit;

    const whereClause: any = {};
    if (filter.status) whereClause.status = filter.status;
    if (filter.categoryId) whereClause.category_id = filter.categoryId;
    if (filter.search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${filter.search}%` } },
        { slug: { [Op.like]: `%${filter.search}%` } },
      ];
    }

    const { count, rows } = await Service.findAndCountAll({
      where: whereClause,
      include: [
        { model: Category, as: "category", attributes: ["id", "name"] },
        { model: ServiceOption, as: "options" },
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

  async getServiceById(id: string) {
    await ensureDbInitialized();
    return Service.findByPk(id, {
      include: [
        { model: Category, as: "category" },
        { model: ServiceImage, as: "images" },
        { model: ServiceOption, as: "options" },
      ],
    });
  }

  async createService(data: ServiceInput) {
    await ensureDbInitialized();
    const existing = await Service.findOne({ where: { slug: data.slug } });
    if (existing) {
      throw new Error(`Service with slug '${data.slug}' already exists.`);
    }

    const service = await Service.create({
      category_id: data.category_id,
      name: data.name,
      slug: data.slug,
      short_description: data.short_description,
      description: data.description,
      cover_image_url: data.cover_image_url,
      status: data.status,
      is_featured: data.is_featured,
      display_order: data.display_order,
      minimum_quantity: data.minimum_quantity,
      specifications: data.specifications || {},
      meta_title: data.meta_title,
      meta_description: data.meta_description,
      published_at: data.status === "published" ? new Date() : null,
    });

    if (data.options && data.options.length > 0) {
      await Promise.all(
        data.options.map((opt) =>
          ServiceOption.create({
            service_id: service.id,
            option_group: opt.option_group,
            option_name: opt.option_name,
            option_value: opt.option_value,
            is_active: opt.is_active,
            display_order: opt.display_order,
          })
        )
      );
    }

    return this.getServiceById(service.id);
  }

  async updateService(id: string, data: Partial<ServiceInput>) {
    await ensureDbInitialized();
    const service = await Service.findByPk(id);
    if (!service) throw new Error("Service not found");

    if (data.slug && data.slug !== service.slug) {
      const existing = await Service.findOne({ where: { slug: data.slug } });
      if (existing) throw new Error(`Service with slug '${data.slug}' already exists.`);
    }

    await service.update({
      category_id: data.category_id ?? service.category_id,
      name: data.name ?? service.name,
      slug: data.slug ?? service.slug,
      short_description: data.short_description ?? service.short_description,
      description: data.description ?? service.description,
      cover_image_url: data.cover_image_url ?? service.cover_image_url,
      status: data.status ?? service.status,
      is_featured: data.is_featured ?? service.is_featured,
      display_order: data.display_order ?? service.display_order,
      minimum_quantity: data.minimum_quantity ?? service.minimum_quantity,
      specifications: data.specifications ?? service.specifications,
      meta_title: data.meta_title ?? service.meta_title,
      meta_description: data.meta_description ?? service.meta_description,
      published_at:
        data.status === "published" && !service.published_at ? new Date() : service.published_at,
    });

    if (data.options) {
      await ServiceOption.destroy({ where: { service_id: id } });
      await Promise.all(
        data.options.map((opt) =>
          ServiceOption.create({
            service_id: id,
            option_group: opt.option_group,
            option_name: opt.option_name,
            option_value: opt.option_value,
            is_active: opt.is_active,
            display_order: opt.display_order,
          })
        )
      );
    }

    return this.getServiceById(id);
  }

  async deleteService(id: string) {
    await ensureDbInitialized();
    const service = await Service.findByPk(id);
    if (!service) throw new Error("Service not found");

    const quotesCount = await QuoteRequest.count({ where: { service_id: id } });
    if (quotesCount > 0) {
      await service.update({ status: "archived" });
      return {
        archived: true,
        message: `Service has ${quotesCount} related quotes and was archived.`,
      };
    }

    await service.destroy();
    return { deleted: true };
  }
}

export const serviceCatalogService = new ServiceCatalogService();
