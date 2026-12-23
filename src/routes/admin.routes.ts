import { Router } from "express";
import {
  changePassword,
  login,
  logout,
  me,
} from "../controllers/adminAuth.controller";
import {
  createAdminCategory,
  createAdminService,
  deleteAdminCategory,
  deleteAdminService,
  getAdminServiceById,
  listAdminCategories,
  listAdminServices,
  updateAdminCategory,
  updateAdminService,
} from "../controllers/adminCatalogue.controller";
import {
  createAdminTestimonial,
  createAdminUser,
  deleteAdminMedia,
  deleteAdminTestimonial,
  downloadAdminMedia,
  getAdminContent,
  getAdminQuoteById,
  getAdminSettings,
  getAdminStats,
  listAdminEnquiries,
  listAdminMedia,
  listAdminQuotes,
  listAdminTestimonials,
  listAdminUsers,
  updateAdminContent,
  updateAdminEnquiryStatus,
  updateAdminQuoteStatus,
  updateAdminSettings,
  updateAdminTestimonial,
} from "../controllers/adminOperations.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";
import { authRateLimiter } from "../middleware/rateLimit.middleware";

const router = Router();

// Auth routes
router.post("/auth/login", authRateLimiter, login);
router.post("/auth/logout", logout);
router.get("/auth/me", requireAuth, me);
router.post("/auth/change-password", requireAuth, changePassword);

// Dashboard stats
router.get("/stats", requireAuth, getAdminStats);

// Categories
router.get("/categories", requireAuth, listAdminCategories);
router.post("/categories", requireRole(["content_manager"]), createAdminCategory);
router.patch("/categories/:id", requireRole(["content_manager"]), updateAdminCategory);
router.delete("/categories/:id", requireRole(["content_manager"]), deleteAdminCategory);

// Services
router.get("/services", requireAuth, listAdminServices);
router.post("/services", requireRole(["content_manager"]), createAdminService);
router.get("/services/:id", requireAuth, getAdminServiceById);
router.patch("/services/:id", requireRole(["content_manager"]), updateAdminService);
router.delete("/services/:id", requireRole(["content_manager"]), deleteAdminService);

// Quote requests
router.get("/quote-requests", requireRole(["enquiry_manager", "content_manager"]), listAdminQuotes);
router.get("/quote-requests/:id", requireRole(["enquiry_manager", "content_manager"]), getAdminQuoteById);
router.patch("/quote-requests/:id", requireRole(["enquiry_manager"]), updateAdminQuoteStatus);

// Contact enquiries
router.get("/contact-enquiries", requireRole(["enquiry_manager", "content_manager"]), listAdminEnquiries);
router.patch("/contact-enquiries/:id", requireRole(["enquiry_manager"]), updateAdminEnquiryStatus);

// Media library
router.get("/media", requireAuth, listAdminMedia);
router.delete("/media/:id", requireRole(["content_manager", "enquiry_manager"]), deleteAdminMedia);
router.get("/media/:id/download", requireAuth, downloadAdminMedia);

// Site content & settings
router.get("/content", requireAuth, getAdminContent);
router.patch("/content", requireRole(["content_manager"]), updateAdminContent);
router.get("/settings", requireAuth, getAdminSettings);
router.patch("/settings", requireRole(["super_admin"]), updateAdminSettings);

// Testimonials
router.get("/testimonials", requireAuth, listAdminTestimonials);
router.post("/testimonials", requireRole(["content_manager"]), createAdminTestimonial);
router.patch("/testimonials/:id", requireRole(["content_manager"]), updateAdminTestimonial);
router.delete("/testimonials/:id", requireRole(["content_manager"]), deleteAdminTestimonial);

// Admin users
router.get("/users", requireRole(["super_admin"]), listAdminUsers);
router.post("/users", requireRole(["super_admin"]), createAdminUser);

export default router;
