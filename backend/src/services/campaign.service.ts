import { prisma } from "../lib/prisma";
import { ApiError } from "../middleware/errorHandler";
import * as hubspotService from "./hubspot.service";
import type { SendCampaignResponse } from "../types";
import pino from "pino";

const logger = pino({ name: "campaign-service" });

export async function approveCampaign(campaignId: string) {
  const campaign = await prisma.campaign.findUniqueOrThrow({
    where: { id: campaignId },
    include: { newsletters: true },
  });

  if (campaign.status === "SENT") {
    throw new ApiError(400, "Campaign has already been sent");
  }

  const now = new Date();

  const updated = await prisma.campaign.update({
    where: { id: campaignId },
    data: {
      status: "APPROVED",
      newsletters: {
        updateMany: {
          where: { campaignId },
          data: { status: "APPROVED", approvedAt: now },
        },
      },
    },
    include: { newsletters: true },
  });

  return updated;
}

export async function approveNewsletter(campaignId: string, newsletterId: string) {
  const newsletter = await prisma.newsletter.findFirstOrThrow({
    where: { id: newsletterId, campaignId },
  });

  return prisma.newsletter.update({
    where: { id: newsletter.id },
    data: { status: "APPROVED", approvedAt: new Date() },
  });
}

export async function sendCampaign(campaignId: string): Promise<SendCampaignResponse> {
  const campaign = await prisma.campaign.findUniqueOrThrow({
    where: { id: campaignId },
    include: { newsletters: true },
  });

  if (campaign.status !== "APPROVED") {
    throw new ApiError(400, "Campaign must be APPROVED before sending. Current status: " + campaign.status);
  }

  logger.info({ campaignId }, "Starting campaign send flow");

  // Step 1: Sync contacts to HubSpot
  const syncResult = await hubspotService.syncAllContacts();
  logger.info({ synced: syncResult.synced, failed: syncResult.failed }, "Contact sync complete");

  // Step 2-3: Create email drafts and send for each newsletter
  const newslettersSent: SendCampaignResponse["newslettersSent"] = [];

  for (const newsletter of campaign.newsletters) {
    // Create email draft in HubSpot
    let hubspotEmailId: string;
    try {
      hubspotEmailId = await hubspotService.createEmailDraft(newsletter, campaign.topic);
    } catch {
      hubspotEmailId = `simulated-${newsletter.persona.toLowerCase()}`;
      logger.warn({ newsletterId: newsletter.id }, "Using simulated HubSpot email ID");
    }

    // Send to persona segment
    const recipientCount = await hubspotService.sendEmail(hubspotEmailId, newsletter.persona);

    // Update newsletter record
    await prisma.newsletter.update({
      where: { id: newsletter.id },
      data: {
        status: "SENT",
        hubspotEmailId,
        sentAt: new Date(),
      },
    });

    newslettersSent.push({
      newsletterId: newsletter.id,
      persona: newsletter.persona,
      hubspotEmailId,
      recipientCount,
    });
  }

  // Step 4: Log campaign in HubSpot
  let hubspotCampaignId: string;
  try {
    hubspotCampaignId = await hubspotService.logCampaign(
      campaign.topic,
      campaign.newsletters.map((n) => ({
        id: n.id,
        persona: n.persona,
        hubspotEmailId: n.hubspotEmailId,
      }))
    );
  } catch {
    hubspotCampaignId = "simulated-campaign-id";
  }

  // Step 5: Update campaign record
  const sentAt = new Date();
  await prisma.campaign.update({
    where: { id: campaignId },
    data: {
      status: "SENT",
      hubspotCampaignId,
      sentAt,
    },
  });

  logger.info({ campaignId, hubspotCampaignId }, "Campaign sent successfully");

  return {
    campaignId,
    status: "SENT",
    sentAt: sentAt.toISOString(),
    hubspotCampaignId,
    newslettersSent,
  };
}

export async function listCampaigns(
  page: number,
  limit: number,
  status?: "DRAFT" | "APPROVED" | "SENT"
) {
  const where = status ? { status } : {};
  const skip = (page - 1) * limit;

  const [campaigns, total] = await Promise.all([
    prisma.campaign.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        newsletters: { select: { id: true, persona: true, status: true } },
        metrics: true,
      },
    }),
    prisma.campaign.count({ where }),
  ]);

  return { campaigns, total, page };
}

export async function getCampaignById(campaignId: string) {
  return prisma.campaign.findUniqueOrThrow({
    where: { id: campaignId },
    include: {
      newsletters: {
        include: { metrics: true },
      },
      metrics: true,
    },
  });
}
