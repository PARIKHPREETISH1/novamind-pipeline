import { Persona } from "@prisma/client";
import { chatCompletion } from "../lib/groq";
import { prisma } from "../lib/prisma";
import { BLOG_SYSTEM_PROMPT, buildBlogUserPrompt } from "../prompts/blogGeneration";
import {
  NEWSLETTER_SYSTEM_PROMPT,
  buildNewsletterUserPrompt,
  buildRevisionPrompt,
} from "../prompts/newsletterGeneration";
import type { BlogGenerationResult, NewsletterGenerationResult, GenerateResponse, RegenerateResponse } from "../types";
import pino from "pino";

const logger = pino({ name: "content-generation" });

/**
 * Strips markdown code fences from LLM JSON responses.
 */
function cleanJsonResponse(raw: string): string {
  let cleaned = raw.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.slice(0, -3);
  }
  return cleaned.trim();
}

export async function generateContent(
  topic: string,
  additionalContext?: string
): Promise<GenerateResponse> {
  logger.info({ topic }, "Starting content generation");

  // Step 1: Generate blog post
  const blogRaw = await chatCompletion(
    BLOG_SYSTEM_PROMPT,
    buildBlogUserPrompt(topic, additionalContext)
  );

  const blogResult: BlogGenerationResult = JSON.parse(cleanJsonResponse(blogRaw));

  // Step 2: Create campaign in DB
  const campaign = await prisma.campaign.create({
    data: {
      topic,
      blogDraft: blogResult.draft,
      blogOutline: blogResult.outline,
    },
  });

  // Step 3: Generate 3 newsletter variants in parallel
  const personas: Persona[] = ["STRATEGIST", "BUILDER", "EXPLORER"];

  const newsletterResults = await Promise.all(
    personas.map(async (persona) => {
      const raw = await chatCompletion(
        NEWSLETTER_SYSTEM_PROMPT,
        buildNewsletterUserPrompt(blogResult.draft, persona)
      );
      const result: NewsletterGenerationResult = JSON.parse(cleanJsonResponse(raw));
      return { persona, ...result };
    })
  );

  // Step 4: Store newsletters in DB
  const newsletters = await Promise.all(
    newsletterResults.map((nl) =>
      prisma.newsletter.create({
        data: {
          campaignId: campaign.id,
          persona: nl.persona,
          subject: nl.subject,
          body: nl.body,
        },
      })
    )
  );

  logger.info({ campaignId: campaign.id }, "Content generation complete");

  return {
    campaignId: campaign.id,
    topic: campaign.topic,
    status: campaign.status,
    blogOutline: campaign.blogOutline,
    blogDraft: campaign.blogDraft,
    newsletters: newsletters.map((nl) => ({
      id: nl.id,
      persona: nl.persona,
      subject: nl.subject,
      body: nl.body,
    })),
  };
}

export async function regenerateNewsletter(
  campaignId: string,
  newsletterId: string,
  persona: Persona,
  revisionInstructions: string
): Promise<RegenerateResponse> {
  const newsletter = await prisma.newsletter.findFirstOrThrow({
    where: { id: newsletterId, campaignId },
  });

  const raw = await chatCompletion(
    NEWSLETTER_SYSTEM_PROMPT,
    buildRevisionPrompt(newsletter.body, persona, revisionInstructions)
  );

  const result: NewsletterGenerationResult = JSON.parse(cleanJsonResponse(raw));

  const updated = await prisma.newsletter.update({
    where: { id: newsletterId },
    data: {
      subject: result.subject,
      body: result.body,
      status: "DRAFT",
    },
  });

  return {
    newsletterId: updated.id,
    subject: updated.subject,
    body: updated.body,
  };
}
