import { Router, Request, Response, NextFunction } from "express";
import * as analyticsService from "../services/analytics.service";

const router = Router();

router.get("/topics", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const suggestions = await analyticsService.getTopicSuggestions();
    res.json({ suggestions });
  } catch (err) {
    next(err);
  }
});

router.post("/analyze", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { campaignId } = req.body;
    const result = await analyticsService.getCampaignAnalytics(campaignId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
