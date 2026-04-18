import { Router, Request, Response, NextFunction } from "express";
import * as analyticsService from "../services/analytics.service";

const router = Router();

router.get("/summary", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await analyticsService.getAnalyticsSummary();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get("/:campaignId", async (req: Request<{ campaignId: string }>, res: Response, next: NextFunction) => {
  try {
    const result = await analyticsService.getCampaignAnalytics(req.params.campaignId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
