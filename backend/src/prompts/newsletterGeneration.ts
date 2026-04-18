import { Persona } from "@prisma/client";

export const NEWSLETTER_SYSTEM_PROMPT = `You are a conversion-focused email copywriter for NovaMind. You write short, persona-specific newsletters that feel personal and drive clicks.`;

const PERSONA_DESCRIPTIONS: Record<Persona, string> = {
  STRATEGIST:
    "Agency owner or creative director. Values ROI, team efficiency, competitive edge. Wants high-level business outcomes. Speaks in metrics and strategy. Prefers concise, executive-level communication.",
  BUILDER:
    "Operations or tech lead at a small agency. Wants to know how automation works and how to implement it. Loves walkthroughs, integrations, and specifics. Responds to practical detail.",
  EXPLORER:
    "Solo freelancer or early-career creative. Curious, tool-hungry, price-sensitive. Responds to personal storytelling ('here's how I saved 5 hours'). Casual, energetic tone.",
};

export function buildNewsletterUserPrompt(blogDraft: string, persona: Persona): string {
  return `Here is a blog post summary:

${blogDraft}

Write a newsletter email for the following persona:
Persona: ${persona}
Persona description: ${PERSONA_DESCRIPTIONS[persona]}

Respond with a JSON object with exactly two fields:
1. 'subject': An email subject line under 60 characters optimized for this persona.
2. 'body': A 150-200 word newsletter body. Include a personalized opening, 2-3 key takeaways from the blog, and a CTA to read the full post. Sign off as 'The NovaMind Team'.

IMPORTANT: Return ONLY valid JSON. Do not wrap it in markdown code fences.`;
}

export function buildRevisionPrompt(
  originalBody: string,
  persona: Persona,
  revisionInstructions: string
): string {
  return `Here is an existing newsletter email for the ${persona} persona:

${originalBody}

The editor has requested the following changes:
${revisionInstructions}

Rewrite the newsletter incorporating these changes while keeping the same persona voice.

Respond with a JSON object with exactly two fields:
1. 'subject': An updated email subject line under 60 characters.
2. 'body': The revised newsletter body (150-200 words). Sign off as 'The NovaMind Team'.

IMPORTANT: Return ONLY valid JSON. Do not wrap it in markdown code fences.`;
}
