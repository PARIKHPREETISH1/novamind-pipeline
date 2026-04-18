import { Router, Request, Response, NextFunction } from "express";
import * as contactsService from "../services/contacts.service";

const router = Router();

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await contactsService.listContacts();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post("/sync", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await contactsService.syncContacts();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
