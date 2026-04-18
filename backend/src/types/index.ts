import { Persona, CampaignStatus, NewsletterStatus } from "@prisma/client";

export { Persona, CampaignStatus, NewsletterStatus };

export interface BlogGenerationResult {
  outline: string;
  draft: string;
}

export interface NewsletterGenerationResult {
  subject: string;
  body: string;
}

export interface GenerateResponse {
  campaignId: string;
  topic: string;
  status: CampaignStatus;
  blogOutline: string;
  blogDraft: string;
  newsletters: {
    id: string;
    persona: Persona;
    subject: string;
    body: string;
  }[];
}

export interface RegenerateRequest {
  newsletterId: string;
  persona: Persona;
  revisionInstructions: string;
}

export interface RegenerateResponse {
  newsletterId: string;
  subject: string;
  body: string;
}

export interface SendCampaignResponse {
  campaignId: string;
  status: CampaignStatus;
  sentAt: string;
  hubspotCampaignId: string;
  newslettersSent: {
    newsletterId: string;
    persona: string;
    hubspotEmailId: string;
    recipientCount: number;
  }[];
}

export interface PersonaMetrics {
  persona: Persona;
  openRate: number;
  clickRate: number;
  unsubscribeRate: number;
  totalDelivered: number;
  totalOpens: number;
  totalClicks: number;
  aiSummary: string | null;
}

export interface CampaignAnalytics {
  campaignId: string;
  topic: string;
  newsletters: PersonaMetrics[];
}

export interface AnalyticsSummary {
  totalCampaigns: number;
  avgOpenRate: number;
  avgClickRate: number;
  avgUnsubscribeRate: number;
  bestPerformingPersona: Persona;
  campaignHistory: {
    campaignId: string;
    topic: string;
    sentAt: string | null;
    metrics: PersonaMetrics[];
  }[];
}

export interface TopicSuggestionResult {
  suggestedTopic: string;
  rationale: string;
}

export interface ContactSyncResult {
  synced: number;
  failed: number;
  errors: { email: string; error: string }[];
}

export interface AppError extends Error {
  statusCode: number;
  isOperational: boolean;
}
