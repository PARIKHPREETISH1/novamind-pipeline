import { Router } from "express";
import generationRoutes from "./generation.routes";
import campaignsRoutes from "./campaigns.routes";
import contactsRoutes from "./contacts.routes";
import analyticsRoutes from "./analytics.routes";
import insightsRoutes from "./insights.routes";

const router = Router();

router.use("/generate", generationRoutes);
router.use("/campaigns", campaignsRoutes);
router.use("/contacts", contactsRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/insights", insightsRoutes);

export default router;
