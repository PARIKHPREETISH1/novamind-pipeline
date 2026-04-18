import { Router, Request, Response, NextFunction } from "express";
import * as campaignService from "../services/campaign.service";

const router = Router();

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as "DRAFT" | "APPROVED" | "SENT" | undefined;
    const result = await campaignService.listCampaigns(page, limit, status);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
  try {
    const campaign = await campaignService.getCampaignById(req.params.id);
    res.json(campaign);
  } catch (err) {
    next(err);
  }
});

router.post("/:id/approve", async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
  try {
    const campaign = await campaignService.approveCampaign(req.params.id);
    res.json({ campaignId: campaign.id, status: campaign.status });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/:id/approve/newsletter/:newsletterId",
  async (req: Request<{ id: string; newsletterId: string }>, res: Response, next: NextFunction) => {
    try {
      const newsletter = await campaignService.approveNewsletter(
        req.params.id,
        req.params.newsletterId
      );
      res.json({ newsletterId: newsletter.id, status: newsletter.status });
    } catch (err) {
      next(err);
    }
  }
);

router.post("/:id/send", async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
  try {
    const result = await campaignService.sendCampaign(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
