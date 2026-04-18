import { Persona } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { chatCompletion } from "../lib/groq";
import { PERFORMANCE_SYSTEM_PROMPT, buildPerformanceUserPrompt } from "../prompts/performanceAnalysis";
import { TOPIC_SYSTEM_PROMPT, buildTopicSuggestionPrompt } from "../prompts/topicSuggestion";
import { ApiError } from "../middleware/errorHandler";
import type { CampaignAnalytics, AnalyticsSummary, PersonaMetrics, TopicSuggestionResult } from "../types";
import pino from "pino";

const logger = pino({ name: "analytics-service" });

function randomFloat(min: number, max: number): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(4));
}

interface SimulationRange {
  openRate: [number, number];
  clickRate: [number, number];
  unsubscribeRate: [number, number];
}

const PERSONA_RANGES: Record<Persona, SimulationRange> = {
  STRATEGIST: {
    openRate: [0.28, 0.42],
    clickRate: [0.06, 0.12],
    unsubscribeRate: [0.001, 0.003],
  },
  BUILDER: {
    openRate: [0.22, 0.35],
    clickRate: [0.10, 0.18],
    unsubscribeRate: [0.002, 0.005],
  },
  EXPLORER: {
    openRate: [0.18, 0.30],
    clickRate: [0.04, 0.10],
    unsubscribeRate: [0.004, 0.010],
  },
};

async function simulateMetrics(persona: Persona): Promise<Omit<PersonaMetrics, "aiSummary">> {
  const ranges = PERSONA_RANGES[persona];
  const totalDelivered = await prisma.contact.count({ where: { persona } });
  const openRate = randomFloat(...ranges.openRate);
  const clickRate = randomFloat(...ranges.clickRate);

  return {
    persona,
    openRate,
    clickRate,
    unsubscribeRate: randomFloat(...ranges.unsubscribeRate),
    totalDelivered,
    totalOpens: Math.round(totalDelivered * openRate),
    totalClicks: Math.round(totalDelivered * clickRate),
  };
}

export async function getCampaignAnalytics(campaignId: string): Promise<CampaignAnalytics> {
  const campaign = await prisma.campaign.findUniqueOrThrow({
    where: { id: campaignId },
    include: {
      newsletters: { include: { metrics: true } },
    },
  });

  if (campaign.status !== "SENT") {
    throw new ApiError(400, "Analytics are only available for sent campaigns");
  }

  const newsletterMetrics: PersonaMetrics[] = [];

  for (const newsletter of campaign.newsletters) {
    if (newsletter.metrics) {
      newsletterMetrics.push({
        persona: newsletter.metrics.persona,
        openRate: newsletter.metrics.openRate,
        clickRate: newsletter.metrics.clickRate,
        unsubscribeRate: newsletter.metrics.unsubscribeRate,
        totalDelivered: newsletter.metrics.totalDelivered,
        totalOpens: newsletter.metrics.totalOpens,
        totalClicks: newsletter.metrics.totalClicks,
        aiSummary: newsletter.metrics.aiSummary,
      });
      continue;
    }

    // Simulate metrics for newsletters that don't have them yet
    const simulated = await simulateMetrics(newsletter.persona);

    await prisma.newsletterMetrics.create({
      data: {
        newsletterId: newsletter.id,
        ...simulated,
      },
    });

    newsletterMetrics.push({ ...simulated, aiSummary: null });
  }

  // Generate AI summary if any newsletters are missing one
  const missingAiSummary = newsletterMetrics.some((m) => !m.aiSummary);
  if (missingAiSummary) {
    try {
      const metricsJson = JSON.stringify(newsletterMetrics, null, 2);
      const aiSummary = await chatCompletion(
        PERFORMANCE_SYSTEM_PROMPT,
        buildPerformanceUserPrompt(
          campaign.topic,
          campaign.sentAt?.toISOString() ?? "unknown",
          metricsJson
        )
      );

      // Store AI summary on all newsletter metrics for this campaign
      for (const newsletter of campaign.newsletters) {
        await prisma.newsletterMetrics.updateMany({
          where: { newsletterId: newsletter.id, aiSummary: null },
          data: { aiSummary },
        });
      }

      // Update in-memory results
      for (const m of newsletterMetrics) {
        if (!m.aiSummary) m.aiSummary = aiSummary;
      }
    } catch (err) {
      logger.error({ err }, "Failed to generate AI performance summary");
    }
  }

  // Ensure campaign-level metrics record exists
  const existingCampaignMetrics = await prisma.campaignMetrics.findUnique({
    where: { campaignId },
  });

  if (!existingCampaignMetrics) {
    const totalContacts = newsletterMetrics.reduce((sum, m) => sum + m.totalDelivered, 0);
    await prisma.campaignMetrics.create({
      data: {
        campaignId,
        totalContacts,
        totalSent: totalContacts,
      },
    });
  }

  return {
    campaignId,
    topic: campaign.topic,
    newsletters: newsletterMetrics,
  };
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const sentCampaigns = await prisma.campaign.findMany({
    where: { status: "SENT" },
    include: {
      newsletters: { include: { metrics: true } },
    },
    orderBy: { sentAt: "desc" },
  });

  if (sentCampaigns.length === 0) {
    return {
      totalCampaigns: 0,
      avgOpenRate: 0,
      avgClickRate: 0,
      avgUnsubscribeRate: 0,
      bestPerformingPersona: "STRATEGIST",
      campaignHistory: [],
    };
  }

  let totalOpen = 0;
  let totalClick = 0;
  let totalUnsub = 0;
  let metricCount = 0;
  const personaScores: Record<Persona, number> = { STRATEGIST: 0, BUILDER: 0, EXPLORER: 0 };

  const campaignHistory = sentCampaigns.map((c) => {
    const metrics: PersonaMetrics[] = c.newsletters
      .filter((n) => n.metrics)
      .map((n) => {
        const m = n.metrics!;
        totalOpen += m.openRate;
        totalClick += m.clickRate;
        totalUnsub += m.unsubscribeRate;
        metricCount++;
        // Score = weighted combination of open + click rates
        personaScores[m.persona] += m.openRate * 0.4 + m.clickRate * 0.6;
        return {
          persona: m.persona,
          openRate: m.openRate,
          clickRate: m.clickRate,
          unsubscribeRate: m.unsubscribeRate,
          totalDelivered: m.totalDelivered,
          totalOpens: m.totalOpens,
          totalClicks: m.totalClicks,
          aiSummary: m.aiSummary,
        };
      });

    return {
      campaignId: c.id,
      topic: c.topic,
      sentAt: c.sentAt?.toISOString() ?? null,
      metrics,
    };
  });

  const bestPersona = (Object.entries(personaScores) as [Persona, number][])
    .sort((a, b) => b[1] - a[1])[0][0];

  return {
    totalCampaigns: sentCampaigns.length,
    avgOpenRate: metricCount > 0 ? parseFloat((totalOpen / metricCount).toFixed(4)) : 0,
    avgClickRate: metricCount > 0 ? parseFloat((totalClick / metricCount).toFixed(4)) : 0,
    avgUnsubscribeRate: metricCount > 0 ? parseFloat((totalUnsub / metricCount).toFixed(4)) : 0,
    bestPerformingPersona: bestPersona,
    campaignHistory,
  };
}

function cleanJsonResponse(raw: string): string {
  let cleaned = raw.trim();
  if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
  else if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
  if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
  return cleaned.trim();
}

export async function getTopicSuggestions(): Promise<TopicSuggestionResult[]> {
  const since = new Date();
  since.setDate(since.getDate() - 28);

  const recentMetrics = await prisma.newsletterMetrics.findMany({
    where: { recordedAt: { gte: since } },
    include: {
      newsletter: {
        include: { campaign: { select: { topic: true, sentAt: true } } },
      },
    },
  });

  // Build structured history for the prompt
  const historyMap: Record<string, Record<string, { openRate: number; clickRate: number }>> = {};
  for (const m of recentMetrics) {
    const topic = m.newsletter.campaign.topic;
    if (!historyMap[topic]) historyMap[topic] = {};
    historyMap[topic][m.persona] = {
      openRate: m.openRate,
      clickRate: m.clickRate,
    };
  }

  const historyJson = JSON.stringify(historyMap, null, 2);

  // If no history, provide a fallback prompt
  const prompt = Object.keys(historyMap).length === 0
    ? "No campaign data available yet. Suggest 3 compelling blog topics for an AI startup that helps creative agencies automate their workflows."
    : historyJson;

  const raw = await chatCompletion(
    TOPIC_SYSTEM_PROMPT,
    buildTopicSuggestionPrompt(prompt)
  );

  const suggestions: TopicSuggestionResult[] = JSON.parse(cleanJsonResponse(raw));

  // Store suggestions in DB
  for (const s of suggestions) {
    await prisma.topicSuggestion.create({
      data: {
        suggestedTopic: s.suggestedTopic,
        rationale: s.rationale,
        basedOnMetricsSince: since,
      },
    });
  }

  return suggestions;
}
