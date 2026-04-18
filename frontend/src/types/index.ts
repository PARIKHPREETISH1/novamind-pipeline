export type Persona = "STRATEGIST" | "BUILDER" | "EXPLORER";
export type CampaignStatus = "DRAFT" | "APPROVED" | "SENT";
export type NewsletterStatus = "DRAFT" | "APPROVED" | "SENT";

export interface Contact {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  persona: Persona;
  hubspotContactId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Newsletter {
  id: string;
  campaignId: string;
  persona: Persona;
  subject: string;
  body: string;
  status: NewsletterStatus;
  hubspotEmailId: string | null;
  approvedAt: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
  metrics?: NewsletterMetrics | null;
}

export interface Campaign {
  id: string;
  topic: string;
  status: CampaignStatus;
  blogDraft: string;
  blogOutline: string;
  hubspotCampaignId: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
  newsletters: Newsletter[];
  metrics?: CampaignMetrics | null;
}

export interface CampaignMetrics {
  id: string;
  campaignId: string;
  totalContacts: number;
  totalSent: number;
  fetchedAt: string;
}

export interface NewsletterMetrics {
  id: string;
  newsletterId: string;
  persona: Persona;
  openRate: number;
  clickRate: number;
  unsubscribeRate: number;
  totalDelivered: number;
  totalOpens: number;
  totalClicks: number;
  aiSummary: string | null;
  recordedAt: string;
}

export interface GenerateRequest {
  topic: string;
  additionalContext?: string;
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

export interface TopicSuggestion {
  suggestedTopic: string;
  rationale: string;
}

export interface ContactsResponse {
  contacts: Contact[];
  total: number;
  byPersona: Record<Persona, number>;
}

export interface ContactSyncResult {
  synced: number;
  failed: number;
  errors: { email: string; error: string }[];
}

export interface CampaignListResponse {
  campaigns: Campaign[];
  total: number;
  page: number;
}

export interface ApiErrorResponse {
  error: string;
  statusCode?: number;
  fields?: Record<string, string>;
}
