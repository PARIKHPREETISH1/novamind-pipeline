export const BLOG_SYSTEM_PROMPT = `You are an expert B2B content writer for NovaMind, an AI startup helping small creative agencies automate their workflows. Your writing is clear, punchy, and insight-driven. You avoid fluff. You always write in markdown format.`;

export function buildBlogUserPrompt(topic: string, additionalContext?: string): string {
  return `Generate a blog post for the topic: '${topic}'.${additionalContext ? ` Additional context: ${additionalContext}.` : ""}

Respond with a JSON object with exactly two fields:
1. 'outline': A markdown outline with 4-5 H2 sections and 2-3 bullet points per section.
2. 'draft': A full 400-600 word markdown blog post. Use the outline as a guide. Include a compelling intro, 3-4 body sections, and a strong CTA at the end.

IMPORTANT: Return ONLY valid JSON. Do not wrap it in markdown code fences.`;
}
