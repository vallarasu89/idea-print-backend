import { SiteSetting, SiteContent, Testimonial } from "../models";
import { ensureDbInitialized } from "../config/dbInit";

export class SettingService {
  async getSettings() {
    await ensureDbInitialized();
    const settings = await SiteSetting.findAll();
    const result: Record<string, any> = {};
    for (const s of settings) {
      result[s.key] = s.value;
    }
    return result;
  }

  async updateSetting(key: string, value: Record<string, any>, adminId?: string) {
    await ensureDbInitialized();
    const [setting] = await SiteSetting.findOrCreate({
      where: { key },
      defaults: { key, value, updated_by_admin_id: adminId || null },
    });
    return setting.update({ value, updated_by_admin_id: adminId || null });
  }

  async getContent(key?: string) {
    await ensureDbInitialized();
    if (key) {
      const item = await SiteContent.findOne({ where: { key } });
      return item ? item.value : null;
    }
    const contents = await SiteContent.findAll();
    const result: Record<string, any> = {};
    for (const c of contents) {
      result[c.key] = c.value;
    }
    return result;
  }

  async updateContent(key: string, value: Record<string, any>, adminId?: string) {
    await ensureDbInitialized();
    const [content] = await SiteContent.findOrCreate({
      where: { key },
      defaults: { key, value, updated_by_admin_id: adminId || null },
    });
    return content.update({ value, updated_by_admin_id: adminId || null });
  }

  async getPublishedTestimonials() {
    await ensureDbInitialized();
    return Testimonial.findAll({
      where: { is_published: true },
      order: [["display_order", "ASC"], ["created_at", "DESC"]],
    });
  }

  async getAllTestimonials() {
    await ensureDbInitialized();
    return Testimonial.findAll({
      order: [["display_order", "ASC"], ["created_at", "DESC"]],
    });
  }

  async createTestimonial(data: {
    customer_name: string;
    company_name?: string;
    testimonial_text: string;
    rating?: number;
    is_published?: boolean;
  }) {
    await ensureDbInitialized();
    return Testimonial.create({
      customer_name: data.customer_name,
      company_name: data.company_name,
      testimonial_text: data.testimonial_text,
      rating: data.rating ?? 5,
      is_published: data.is_published ?? true,
    });
  }

  async updateTestimonial(id: string, data: any) {
    await ensureDbInitialized();
    const item = await Testimonial.findByPk(id);
    if (!item) throw new Error("Testimonial not found");
    return item.update(data);
  }

  async deleteTestimonial(id: string) {
    await ensureDbInitialized();
    const item = await Testimonial.findByPk(id);
    if (!item) throw new Error("Testimonial not found");
    await item.destroy();
    return true;
  }
}

export const settingService = new SettingService();
