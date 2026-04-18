import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import pino from "pino";

const logger = pino({ name: "error-handler" });

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  logger.error({ err }, "Unhandled error");

  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      error: err.message,
      statusCode: err.statusCode,
    });
    return;
  }

  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of err.issues) {
      const field = issue.path.join(".");
      fieldErrors[field] = issue.message;
    }
    res.status(400).json({ error: "Validation failed", fields: fieldErrors });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      res.status(409).json({ error: "A record with this unique value already exists" });
      return;
    }
    if (err.code === "P2025") {
      res.status(404).json({ error: "Record not found" });
      return;
    }
  }

  // HubSpot errors
  const hubspotStatus = (err as { statusCode?: number }).statusCode;
  if (hubspotStatus === 401) {
    res.status(502).json({ error: "HubSpot authentication failed. Check your access token." });
    return;
  }
  if (hubspotStatus === 403) {
    res.status(502).json({ error: "HubSpot permission denied. Check your app scopes." });
    return;
  }
  if (hubspotStatus === 429) {
    res.status(502).json({ error: "HubSpot rate limit exceeded. Please try again later." });
    return;
  }

  res.status(500).json({ error: "Internal server error" });
}
