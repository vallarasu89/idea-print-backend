import { Router } from "express";
import {
  getPublicCategoryBySlug,
  getPublicContent,
  getPublicServiceBySlug,
  listPublicCategories,
  listPublicServices,
  submitContactEnquiry,
  submitQuoteRequest,
  uploadArtworkFiles,
} from "../controllers/public.controller";
import { publicSubmissionRateLimiter } from "../middleware/rateLimit.middleware";
import { uploadArtworkMiddleware } from "../middleware/upload.middleware";

const router = Router();

router.get("/categories", listPublicCategories);
router.get("/categories/:slug", getPublicCategoryBySlug);
router.get("/services", listPublicServices);
router.get("/services/:slug", getPublicServiceBySlug);
router.get("/content", getPublicContent);

router.post("/quote-requests", publicSubmissionRateLimiter, submitQuoteRequest);
router.post("/contact-enquiries", publicSubmissionRateLimiter, submitContactEnquiry);
router.post(
  "/uploads",
  publicSubmissionRateLimiter,
  uploadArtworkMiddleware.fields([
    { name: "files", maxCount: 5 },
    { name: "file", maxCount: 1 },
  ]),
  uploadArtworkFiles
);

export default router;
