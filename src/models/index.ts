import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

// 1. AdminUser
export interface AdminUserAttributes {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: "super_admin" | "content_manager" | "enquiry_manager";
  is_active: boolean;
  last_login_at?: Date | null;
  created_at?: Date;
  updated_at?: Date;
}
export type AdminUserCreationAttributes = Optional<AdminUserAttributes, "id" | "is_active" | "last_login_at" | "created_at" | "updated_at">;

export class AdminUser extends Model<AdminUserAttributes, AdminUserCreationAttributes> implements AdminUserAttributes {
  declare id: string;
  declare name: string;
  declare email: string;
  declare password_hash: string;
  declare role: "super_admin" | "content_manager" | "enquiry_manager";
  declare is_active: boolean;
  declare last_login_at?: Date | null;
  declare created_at?: Date;
  declare updated_at?: Date;
}

AdminUser.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    role: { type: DataTypes.ENUM("super_admin", "content_manager", "enquiry_manager"), defaultValue: "content_manager" },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    last_login_at: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: "admin_users" }
);

// 2. Category
export interface CategoryAttributes {
  id: string;
  name: string;
  slug: string;
  short_description?: string | null;
  description?: string | null;
  image_url?: string | null;
  is_active: boolean;
  display_order: number;
  meta_title?: string | null;
  meta_description?: string | null;
  created_at?: Date;
  updated_at?: Date;
}
export type CategoryCreationAttributes = Optional<CategoryAttributes, "id" | "is_active" | "display_order" | "created_at" | "updated_at">;

export class Category extends Model<CategoryAttributes, CategoryCreationAttributes> implements CategoryAttributes {
  declare id: string;
  declare name: string;
  declare slug: string;
  declare short_description?: string | null;
  declare description?: string | null;
  declare image_url?: string | null;
  declare is_active: boolean;
  declare display_order: number;
  declare meta_title?: string | null;
  declare meta_description?: string | null;
  declare created_at?: Date;
  declare updated_at?: Date;
}

Category.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    short_description: { type: DataTypes.STRING(250), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    image_url: { type: DataTypes.STRING(500), allowNull: true },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    display_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    meta_title: { type: DataTypes.STRING(150), allowNull: true },
    meta_description: { type: DataTypes.STRING(300), allowNull: true },
  },
  { sequelize, tableName: "categories" }
);

// 3. Service
export interface ServiceAttributes {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  short_description?: string | null;
  description?: string | null;
  cover_image_url?: string | null;
  status: "draft" | "published" | "archived";
  is_featured: boolean;
  display_order: number;
  minimum_quantity?: number | null;
  specifications: Record<string, any>;
  meta_title?: string | null;
  meta_description?: string | null;
  published_at?: Date | null;
  created_at?: Date;
  updated_at?: Date;
}
export type ServiceCreationAttributes = Optional<
  ServiceAttributes,
  "id" | "status" | "is_featured" | "display_order" | "specifications" | "published_at" | "created_at" | "updated_at"
>;

export class Service extends Model<ServiceAttributes, ServiceCreationAttributes> implements ServiceAttributes {
  declare id: string;
  declare category_id: string;
  declare name: string;
  declare slug: string;
  declare short_description?: string | null;
  declare description?: string | null;
  declare cover_image_url?: string | null;
  declare status: "draft" | "published" | "archived";
  declare is_featured: boolean;
  declare display_order: number;
  declare minimum_quantity?: number | null;
  declare specifications: Record<string, any>;
  declare meta_title?: string | null;
  declare meta_description?: string | null;
  declare published_at?: Date | null;
  declare created_at?: Date;
  declare updated_at?: Date;
}

Service.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    category_id: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING(150), allowNull: false },
    slug: { type: DataTypes.STRING(180), allowNull: false, unique: true },
    short_description: { type: DataTypes.STRING(250), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    cover_image_url: { type: DataTypes.STRING(500), allowNull: true },
    status: { type: DataTypes.ENUM("draft", "published", "archived"), defaultValue: "published" },
    is_featured: { type: DataTypes.BOOLEAN, defaultValue: false },
    display_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    minimum_quantity: { type: DataTypes.INTEGER, allowNull: true },
    specifications: { type: DataTypes.JSON, defaultValue: {} },
    meta_title: { type: DataTypes.STRING(150), allowNull: true },
    meta_description: { type: DataTypes.STRING(300), allowNull: true },
    published_at: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: "services" }
);

// 4. ServiceImage
export interface ServiceImageAttributes {
  id: string;
  service_id: string;
  image_url: string;
  alt_text?: string | null;
  display_order: number;
  created_at?: Date;
  updated_at?: Date;
}
export type ServiceImageCreationAttributes = Optional<ServiceImageAttributes, "id" | "display_order" | "created_at" | "updated_at">;

export class ServiceImage extends Model<ServiceImageAttributes, ServiceImageCreationAttributes> implements ServiceImageAttributes {
  declare id: string;
  declare service_id: string;
  declare image_url: string;
  declare alt_text?: string | null;
  declare display_order: number;
}

ServiceImage.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    service_id: { type: DataTypes.UUID, allowNull: false },
    image_url: { type: DataTypes.STRING(500), allowNull: false },
    alt_text: { type: DataTypes.STRING(200), allowNull: true },
    display_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { sequelize, tableName: "service_images" }
);

// 5. ServiceOption
export interface ServiceOptionAttributes {
  id: string;
  service_id: string;
  option_group: string;
  option_name: string;
  option_value: string;
  is_active: boolean;
  display_order: number;
  created_at?: Date;
  updated_at?: Date;
}
export type ServiceOptionCreationAttributes = Optional<ServiceOptionAttributes, "id" | "is_active" | "display_order" | "created_at" | "updated_at">;

export class ServiceOption extends Model<ServiceOptionAttributes, ServiceOptionCreationAttributes> implements ServiceOptionAttributes {
  declare id: string;
  declare service_id: string;
  declare option_group: string;
  declare option_name: string;
  declare option_value: string;
  declare is_active: boolean;
  declare display_order: number;
}

ServiceOption.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    service_id: { type: DataTypes.UUID, allowNull: false },
    option_group: { type: DataTypes.STRING(100), allowNull: false },
    option_name: { type: DataTypes.STRING(100), allowNull: false },
    option_value: { type: DataTypes.STRING(200), allowNull: false },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    display_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { sequelize, tableName: "service_options" }
);

// 6. MediaAsset
export interface MediaAssetAttributes {
  id: string;
  storage_provider: "local" | "s3";
  object_key: string;
  original_filename: string;
  detected_mime_type: string;
  file_extension: string;
  size_bytes: number;
  checksum?: string | null;
  upload_status: "pending" | "completed" | "failed";
  uploaded_by_admin_id?: string | null;
  created_at?: Date;
  updated_at?: Date;
}
export type MediaAssetCreationAttributes = Optional<MediaAssetAttributes, "id" | "checksum" | "uploaded_by_admin_id" | "created_at" | "updated_at">;

export class MediaAsset extends Model<MediaAssetAttributes, MediaAssetCreationAttributes> implements MediaAssetAttributes {
  declare id: string;
  declare storage_provider: "local" | "s3";
  declare object_key: string;
  declare original_filename: string;
  declare detected_mime_type: string;
  declare file_extension: string;
  declare size_bytes: number;
  declare checksum?: string | null;
  declare upload_status: "pending" | "completed" | "failed";
  declare uploaded_by_admin_id?: string | null;
  declare created_at?: Date;
  declare updated_at?: Date;
}

MediaAsset.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    storage_provider: { type: DataTypes.STRING(50), defaultValue: "local" },
    object_key: { type: DataTypes.STRING(500), allowNull: false },
    original_filename: { type: DataTypes.STRING(255), allowNull: false },
    detected_mime_type: { type: DataTypes.STRING(100), allowNull: false },
    file_extension: { type: DataTypes.STRING(20), allowNull: false },
    size_bytes: { type: DataTypes.BIGINT, allowNull: false },
    checksum: { type: DataTypes.STRING(100), allowNull: true },
    upload_status: { type: DataTypes.STRING(50), defaultValue: "completed" },
    uploaded_by_admin_id: { type: DataTypes.UUID, allowNull: true },
  },
  { sequelize, tableName: "media_assets" }
);

// 7. QuoteRequest
export interface QuoteRequestAttributes {
  id: string;
  reference_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  company_name?: string | null;
  service_id?: string | null;
  service_name_snapshot: string;
  category_name_snapshot?: string | null;
  quantity?: number | null;
  width?: number | null;
  height?: number | null;
  measurement_unit?: string | null;
  material_option?: string | null;
  printing_sides?: string | null;
  colour_preference?: string | null;
  finishing_options: string[];
  preferred_completion_date?: string | null;
  fulfilment_preference?: string | null;
  additional_requirements?: string | null;
  status: "new" | "under_review" | "awaiting_customer" | "responded" | "closed" | "spam";
  admin_notes?: string | null;
  assigned_admin_id?: string | null;
  idempotency_key?: string | null;
  privacy_acknowledged: boolean;
  created_at?: Date;
  updated_at?: Date;
}
export type QuoteRequestCreationAttributes = Optional<
  QuoteRequestAttributes,
  "id" | "status" | "finishing_options" | "privacy_acknowledged" | "created_at" | "updated_at"
>;

export class QuoteRequest extends Model<QuoteRequestAttributes, QuoteRequestCreationAttributes> implements QuoteRequestAttributes {
  declare id: string;
  declare reference_number: string;
  declare customer_name: string;
  declare customer_email: string;
  declare customer_phone: string;
  declare company_name?: string | null;
  declare service_id?: string | null;
  declare service_name_snapshot: string;
  declare category_name_snapshot?: string | null;
  declare quantity?: number | null;
  declare width?: number | null;
  declare height?: number | null;
  declare measurement_unit?: string | null;
  declare material_option?: string | null;
  declare printing_sides?: string | null;
  declare colour_preference?: string | null;
  declare finishing_options: string[];
  declare preferred_completion_date?: string | null;
  declare fulfilment_preference?: string | null;
  declare additional_requirements?: string | null;
  declare status: "new" | "under_review" | "awaiting_customer" | "responded" | "closed" | "spam";
  declare admin_notes?: string | null;
  declare assigned_admin_id?: string | null;
  declare idempotency_key?: string | null;
  declare privacy_acknowledged: boolean;
  declare created_at?: Date;
  declare updated_at?: Date;
}

QuoteRequest.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    reference_number: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    customer_name: { type: DataTypes.STRING(100), allowNull: false },
    customer_email: { type: DataTypes.STRING(100), allowNull: false },
    customer_phone: { type: DataTypes.STRING(30), allowNull: false },
    company_name: { type: DataTypes.STRING(100), allowNull: true },
    service_id: { type: DataTypes.UUID, allowNull: true },
    service_name_snapshot: { type: DataTypes.STRING(150), allowNull: false },
    category_name_snapshot: { type: DataTypes.STRING(100), allowNull: true },
    quantity: { type: DataTypes.INTEGER, allowNull: true },
    width: { type: DataTypes.FLOAT, allowNull: true },
    height: { type: DataTypes.FLOAT, allowNull: true },
    measurement_unit: { type: DataTypes.STRING(20), defaultValue: "mm" },
    material_option: { type: DataTypes.STRING(100), allowNull: true },
    printing_sides: { type: DataTypes.STRING(50), allowNull: true },
    colour_preference: { type: DataTypes.STRING(100), allowNull: true },
    finishing_options: { type: DataTypes.JSON, defaultValue: [] },
    preferred_completion_date: { type: DataTypes.STRING(50), allowNull: true },
    fulfilment_preference: { type: DataTypes.STRING(100), allowNull: true },
    additional_requirements: { type: DataTypes.TEXT, allowNull: true },
    status: {
      type: DataTypes.ENUM("new", "under_review", "awaiting_customer", "responded", "closed", "spam"),
      defaultValue: "new",
    },
    admin_notes: { type: DataTypes.TEXT, allowNull: true },
    assigned_admin_id: { type: DataTypes.UUID, allowNull: true },
    idempotency_key: { type: DataTypes.STRING(100), allowNull: true },
    privacy_acknowledged: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    sequelize,
    tableName: "quote_requests",
    indexes: [
      { fields: ["reference_number"], unique: true },
      { fields: ["status"] },
      { fields: ["customer_email"] },
      { fields: ["created_at"] },
    ],
  }
);

// 8. QuoteRequestAttachment
export interface QuoteRequestAttachmentAttributes {
  id: string;
  quote_request_id: string;
  media_asset_id: string;
  created_at?: Date;
  updated_at?: Date;
}
export type QuoteRequestAttachmentCreationAttributes = Optional<QuoteRequestAttachmentAttributes, "id" | "created_at" | "updated_at">;

export class QuoteRequestAttachment extends Model<QuoteRequestAttachmentAttributes, QuoteRequestAttachmentCreationAttributes> implements QuoteRequestAttachmentAttributes {
  declare id: string;
  declare quote_request_id: string;
  declare media_asset_id: string;
}

QuoteRequestAttachment.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    quote_request_id: { type: DataTypes.UUID, allowNull: false },
    media_asset_id: { type: DataTypes.UUID, allowNull: false },
  },
  { sequelize, tableName: "quote_request_attachments" }
);

// 9. ContactEnquiry
export interface ContactEnquiryAttributes {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  status: "new" | "in_progress" | "replied" | "closed";
  admin_notes?: string | null;
  created_at?: Date;
  updated_at?: Date;
}
export type ContactEnquiryCreationAttributes = Optional<ContactEnquiryAttributes, "id" | "status" | "admin_notes" | "created_at" | "updated_at">;

export class ContactEnquiry extends Model<ContactEnquiryAttributes, ContactEnquiryCreationAttributes> implements ContactEnquiryAttributes {
  declare id: string;
  declare name: string;
  declare email: string;
  declare phone?: string | null;
  declare subject: string;
  declare message: string;
  declare status: "new" | "in_progress" | "replied" | "closed";
  declare admin_notes?: string | null;
  declare created_at?: Date;
  declare updated_at?: Date;
}

ContactEnquiry.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(100), allowNull: false },
    phone: { type: DataTypes.STRING(30), allowNull: true },
    subject: { type: DataTypes.STRING(200), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    status: { type: DataTypes.ENUM("new", "in_progress", "replied", "closed"), defaultValue: "new" },
    admin_notes: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, tableName: "contact_enquiries" }
);

// 10. Testimonial
export interface TestimonialAttributes {
  id: string;
  customer_name: string;
  company_name?: string | null;
  testimonial_text: string;
  rating: number;
  avatar_url?: string | null;
  is_published: boolean;
  display_order: number;
  created_at?: Date;
  updated_at?: Date;
}
export type TestimonialCreationAttributes = Optional<TestimonialAttributes, "id" | "rating" | "is_published" | "display_order" | "created_at" | "updated_at">;

export class Testimonial extends Model<TestimonialAttributes, TestimonialCreationAttributes> implements TestimonialAttributes {
  declare id: string;
  declare customer_name: string;
  declare company_name?: string | null;
  declare testimonial_text: string;
  declare rating: number;
  declare avatar_url?: string | null;
  declare is_published: boolean;
  declare display_order: number;
}

Testimonial.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    customer_name: { type: DataTypes.STRING(100), allowNull: false },
    company_name: { type: DataTypes.STRING(150), allowNull: true },
    testimonial_text: { type: DataTypes.TEXT, allowNull: false },
    rating: { type: DataTypes.INTEGER, defaultValue: 5 },
    avatar_url: { type: DataTypes.STRING(500), allowNull: true },
    is_published: { type: DataTypes.BOOLEAN, defaultValue: true },
    display_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { sequelize, tableName: "testimonials" }
);

// 11. SiteContent
export interface SiteContentAttributes {
  id: string;
  key: string;
  value: Record<string, any>;
  updated_by_admin_id?: string | null;
  created_at?: Date;
  updated_at?: Date;
}
export type SiteContentCreationAttributes = Optional<SiteContentAttributes, "id" | "updated_by_admin_id" | "created_at" | "updated_at">;

export class SiteContent extends Model<SiteContentAttributes, SiteContentCreationAttributes> implements SiteContentAttributes {
  declare id: string;
  declare key: string;
  declare value: Record<string, any>;
  declare updated_by_admin_id?: string | null;
}
SiteContent.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    key: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    value: { type: DataTypes.JSON, defaultValue: {} },
    updated_by_admin_id: { type: DataTypes.UUID, allowNull: true },
  },
  { sequelize, tableName: "site_contents" }
);

// 12. SiteSetting
export interface SiteSettingAttributes {
  id: string;
  key: string;
  value: Record<string, any>;
  updated_by_admin_id?: string | null;
  created_at?: Date;
  updated_at?: Date;
}
export type SiteSettingCreationAttributes = Optional<SiteSettingAttributes, "id" | "updated_by_admin_id" | "created_at" | "updated_at">;

export class SiteSetting extends Model<SiteSettingAttributes, SiteSettingCreationAttributes> implements SiteSettingAttributes {
  declare id: string;
  declare key: string;
  declare value: Record<string, any>;
  declare updated_by_admin_id?: string | null;
}
SiteSetting.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    key: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    value: { type: DataTypes.JSON, defaultValue: {} },
    updated_by_admin_id: { type: DataTypes.UUID, allowNull: true },
  },
  { sequelize, tableName: "site_settings" }
);

// 13. AuditLog
export interface AuditLogAttributes {
  id: string;
  actor_admin_id?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  metadata: Record<string, any>;
  created_at?: Date;
}
export type AuditLogCreationAttributes = Optional<AuditLogAttributes, "id" | "actor_admin_id" | "entity_id" | "created_at">;

export class AuditLog extends Model<AuditLogAttributes, AuditLogCreationAttributes> implements AuditLogAttributes {
  declare id: string;
  declare actor_admin_id?: string | null;
  declare action: string;
  declare entity_type: string;
  declare entity_id?: string | null;
  declare metadata: Record<string, any>;
  declare created_at?: Date;
}
AuditLog.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    actor_admin_id: { type: DataTypes.UUID, allowNull: true },
    action: { type: DataTypes.STRING(100), allowNull: false },
    entity_type: { type: DataTypes.STRING(100), allowNull: false },
    entity_id: { type: DataTypes.STRING(100), allowNull: true },
    metadata: { type: DataTypes.JSON, defaultValue: {} },
  },
  { sequelize, tableName: "audit_logs", updatedAt: false }
);

// Associations
Category.hasMany(Service, { foreignKey: "category_id", as: "services", onDelete: "RESTRICT" });
Service.belongsTo(Category, { foreignKey: "category_id", as: "category" });

Service.hasMany(ServiceImage, { foreignKey: "service_id", as: "images", onDelete: "CASCADE" });
ServiceImage.belongsTo(Service, { foreignKey: "service_id", as: "service" });

Service.hasMany(ServiceOption, { foreignKey: "service_id", as: "options", onDelete: "CASCADE" });
ServiceOption.belongsTo(Service, { foreignKey: "service_id", as: "service" });

QuoteRequest.belongsTo(Service, { foreignKey: "service_id", as: "service", constraints: false });
QuoteRequest.belongsTo(AdminUser, { foreignKey: "assigned_admin_id", as: "assignedAdmin", constraints: false });

QuoteRequest.belongsToMany(MediaAsset, {
  through: QuoteRequestAttachment,
  foreignKey: "quote_request_id",
  otherKey: "media_asset_id",
  as: "attachments",
});
MediaAsset.belongsToMany(QuoteRequest, {
  through: QuoteRequestAttachment,
  foreignKey: "media_asset_id",
  otherKey: "quote_request_id",
  as: "quoteRequests",
});

QuoteRequestAttachment.belongsTo(MediaAsset, { foreignKey: "media_asset_id", as: "media" });
QuoteRequestAttachment.belongsTo(QuoteRequest, { foreignKey: "quote_request_id", as: "quoteRequest" });

AuditLog.belongsTo(AdminUser, { foreignKey: "actor_admin_id", as: "actor", constraints: false });

export { sequelize };
