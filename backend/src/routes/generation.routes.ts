import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { validateRequest } from "../middleware/validateRequest";
import * as contentService from "../services/contentGeneration.service";

const router = Router();

const generateSchema = z.object({
  topic: z.string().min(5, "Topic must be at least 5 characters"),
  additionalContext: z.string().optional(),
});

const regenerateSchema = z.object({
  newsletterId: z.string().min(1),
  persona: z.enum(["STRATEGIST", "BUILDER", "EXPLORER"]),
  revisionInstructions: z.string().min(1, "Revision instructions are required"),
});

router.post(
  "/",
  validateRequest(generateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await contentService.generateContent(
        req.body.topic,
        req.body.additionalContext
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/:campaignId/regenerate",
  validateRequest(regenerateSchema),
  async (req: Request<{ campaignId: string }>, res: Response, next: NextFunction) => {
    try {
      const result = await contentService.regenerateNewsletter(
        req.params.campaignId,
        req.body.newsletterId,
        req.body.persona,
        req.body.revisionInstructions
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
