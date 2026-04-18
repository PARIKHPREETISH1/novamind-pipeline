import { Persona } from "@prisma/client";
import { prisma } from "../lib/prisma";
import * as hubspotService from "./hubspot.service";
import type { ContactSyncResult } from "../types";

export async function listContacts() {
  const [contacts, total, strategistCount, builderCount, explorerCount] = await Promise.all([
    prisma.contact.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.contact.count(),
    prisma.contact.count({ where: { persona: "STRATEGIST" } }),
    prisma.contact.count({ where: { persona: "BUILDER" } }),
    prisma.contact.count({ where: { persona: "EXPLORER" } }),
  ]);

  return {
    contacts,
    total,
    byPersona: {
      STRATEGIST: strategistCount,
      BUILDER: builderCount,
      EXPLORER: explorerCount,
    },
  };
}

export async function syncContacts(): Promise<ContactSyncResult> {
  return hubspotService.syncAllContacts();
}
