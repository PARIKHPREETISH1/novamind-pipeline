import { hubspotClient } from "../lib/hubspot";
import { prisma } from "../lib/prisma";
import { config } from "../config";
import type { Persona, Newsletter } from "@prisma/client";
import type { ContactSyncResult } from "../types";
import pino from "pino";

const logger = pino({ name: "hubspot-service" });

/**
 * Upserts all local contacts into HubSpot via batch API.
 * Updates local records with HubSpot contact IDs on success.
 */
export async function syncAllContacts(): Promise<ContactSyncResult> {
  const contacts = await prisma.contact.findMany();
  let synced = 0;
  const errors: { email: string; error: string }[] = [];

  const batchInputs = contacts.map((c) => ({
    idProperty: "email",
    id: c.email,
    properties: {
      email: c.email,
      firstname: c.firstName,
      lastname: c.lastName,
      novamind_persona: c.persona,
    },
  }));

  // Process in batches of 100 (HubSpot limit)
  const batchSize = 100;
  for (let i = 0; i < batchInputs.length; i += batchSize) {
    const batch = batchInputs.slice(i, i + batchSize);

    try {
      const response = await hubspotClient.crm.contacts.batchApi.upsert({
        inputs: batch,
      });

      for (const result of response.results) {
        const email = result.properties.email;
        if (email) {
          await prisma.contact.update({
            where: { email },
            data: { hubspotContactId: result.id },
          });
          synced++;
        }
      }
    } catch (err: unknown) {
      logger.error({ err, batchIndex: i }, "HubSpot batch upsert failed");
      for (const input of batch) {
        errors.push({
          email: input.id,
          error: err instanceof Error ? err.message : "Unknown error",
        });
      }
    }
  }

  return { synced, failed: errors.length, errors };
}

/**
 * Creates a marketing email draft in HubSpot for a newsletter.
 * Returns the HubSpot email ID.
 */
export async function createEmailDraft(
  newsletter: Newsletter,
  topic: string
): Promise<string> {
  try {
    const response = await hubspotClient.apiRequest({
      method: "POST",
      path: "/marketing/v3/emails",
      body: {
        name: `NovaMind Campaign - ${topic} - ${newsletter.persona}`,
        type: "BATCH",
        subject: newsletter.subject,
        fromName: "NovaMind Team",
        fromEmail: "hello@novamind.ai",
        content: {
          body: newsletter.body,
        },
      },
    });

    const data = await response.json() as { id: string };
    logger.info({ emailId: data.id, persona: newsletter.persona }, "Email draft created in HubSpot");
    return data.id;
  } catch (err: unknown) {
    logger.error({ err, newsletterId: newsletter.id }, "Failed to create HubSpot email draft");
    throw err;
  }
}

/**
 * Simulates sending an email to contacts of a specific persona.
 * In test mode, HubSpot won't deliver to real inboxes.
 */
export async function sendEmail(
  hubspotEmailId: string,
  persona: Persona
): Promise<number> {
  const contactCount = await prisma.contact.count({ where: { persona } });

  try {
    // Attempt to trigger the send via HubSpot API
    await hubspotClient.apiRequest({
      method: "POST",
      path: `/marketing/v3/emails/${hubspotEmailId}/send`,
      body: {},
    });
    logger.info({ hubspotEmailId, persona, contactCount }, "Email send triggered");
  } catch (err: unknown) {
    // In free/test accounts, send may not be available — log and continue
    logger.warn({ err, hubspotEmailId }, "Email send API unavailable (expected on free accounts)");
  }

  return contactCount;
}

/**
 * Logs the campaign as an engagement note in HubSpot.
 */
export async function logCampaign(
  topic: string,
  newsletters: { id: string; persona: Persona; hubspotEmailId: string | null }[]
): Promise<string> {
  try {
    const response = await hubspotClient.apiRequest({
      method: "POST",
      path: "/engagements/v1/engagements",
      body: {
        engagement: {
          active: true,
          type: "NOTE",
          timestamp: Date.now(),
        },
        metadata: {
          body: `Campaign Sent: ${topic} | Newsletters: ${newsletters.map((n) => `${n.persona}:${n.hubspotEmailId}`).join(", ")} | Sent: ${new Date().toISOString()}`,
        },
        associations: {},
      },
    });

    const data = await response.json() as { engagement: { id: number } };
    const engagementId = String(data.engagement.id);
    logger.info({ engagementId, topic }, "Campaign logged in HubSpot");
    return engagementId;
  } catch (err: unknown) {
    logger.warn({ err, topic }, "Failed to log campaign engagement in HubSpot (non-critical)");
    return "simulated-engagement-id";
  }
}

/**
 * Fetches contacts from HubSpot by persona using the search API.
 */
export async function getContactsByPersona(persona: Persona) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const searchRequest: any = {
      filterGroups: [
        {
          filters: [
            {
              propertyName: "novamind_persona",
              operator: "EQ",
              value: persona,
            },
          ],
        },
      ],
      properties: ["email", "firstname", "lastname", "novamind_persona"],
      limit: 100,
      sorts: [],
      after: "0",
      query: "",
    };
    const response = await hubspotClient.crm.contacts.searchApi.doSearch(searchRequest);

    return response.results;
  } catch (err: unknown) {
    logger.error({ err, persona }, "Failed to search HubSpot contacts by persona");
    throw err;
  }
}
