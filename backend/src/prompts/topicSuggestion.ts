export const TOPIC_SYSTEM_PROMPT = `You are NovaMind's Content Strategist. You analyze past email performance data to suggest high-potential blog topics for the next campaign.`;

export function buildTopicSuggestionPrompt(historyJson: string): string {
  return `Based on the following 4-week performance data, suggest 3 blog topics for NovaMind's next weekly newsletter campaign.

Performance history:
${historyJson}

Respond with a JSON array of exactly 3 objects, each with:
1. 'suggestedTopic': A specific, compelling blog topic title.
2. 'rationale': A 1-2 sentence explanation of why this topic will perform well based on the data shown.

IMPORTANT: Return ONLY a valid JSON array. Do not wrap it in markdown code fences.`;
}
