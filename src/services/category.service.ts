import { Category, Service } from "../models";
import { CategoryInput } from "../validators/category.validator";
import { ensureDbInitialized } from "../config/dbInit";

export class CategoryService {
  async getPublicCategories() {
    await ensureDbInitialized();
    return Category.findAll({
      where: { is_active: true },
      order: [["display_order", "ASC"], ["name", "ASC"]],
      include: [
        {
          model: Service,
          as: "services",
          where: { status: "published" },
          attributes: ["id"],
          required: false,
        },
      ],
    });
  }

  async getCategoryBySlug(slug: string) {
    await ensureDbInitialized();
    return Category.findOne({
      where: { slug, is_active: true },
      include: [
        {
          model: Service,
          as: "services",
          where: { status: "published" },
          order: [["display_order", "ASC"]],
          required: false,
        },
      ],
    });
  }

  async getAdminCategories() {
    await ensureDbInitialized();
    return Category.findAll({
      order: [["display_order", "ASC"], ["created_at", "DESC"]],
      include: [
        {
          model: Service,
          as: "services",
          attributes: ["id"],
          required: false,
        },
      ],
    });
  }

  async createCategory(data: CategoryInput) {
    await ensureDbInitialized();
    const existing = await Category.findOne({ where: { slug: data.slug } });
    if (existing) {
      throw new Error(`Category with slug '${data.slug}' already exists.`);
    }
    return Category.create(data);
  }

  async updateCategory(id: string, data: Partial<CategoryInput>) {
    await ensureDbInitialized();
    const category = await Category.findByPk(id);
    if (!category) {
      throw new Error("Category not found");
    }
    if (data.slug && data.slug !== category.slug) {
      const existing = await Category.findOne({ where: { slug: data.slug } });
      if (existing) {
        throw new Error(`Category with slug '${data.slug}' already exists.`);
      }
    }
    return category.update(data);
  }

  async deleteCategory(id: string) {
    await ensureDbInitialized();
    const category = await Category.findByPk(id, {
      include: [{ model: Service, as: "services" }],
    });
    if (!category) {
      throw new Error("Category not found");
    }
    const servicesCount = await Service.count({ where: { category_id: id } });
    if (servicesCount > 0) {
      throw new Error(
        `Cannot delete category with ${servicesCount} associated services. Reassign or delete the services first.`
      );
    }
    await category.destroy();
    return true;
  }
}

export const categoryService = new CategoryService();
