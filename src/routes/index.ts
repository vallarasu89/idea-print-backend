import { Router } from "express";
import healthRoutes from "./health.routes";
import publicRoutes from "./public.routes";
import adminRoutes from "./admin.routes";

const router = Router();

router.use("/health", healthRoutes);
router.use("/v1/public", publicRoutes);
router.use("/v1/admin", adminRoutes);

export default router;
