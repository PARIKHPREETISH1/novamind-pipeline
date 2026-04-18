export const PERFORMANCE_SYSTEM_PROMPT = `You are a marketing analytics expert for NovaMind. You analyze email campaign performance data and provide clear, actionable recommendations.`;

export function buildPerformanceUserPrompt(
  topic: string,
  sentAt: string,
  metricsJson: string
): string {
  return `Analyze the following email campaign performance data and generate a brief, actionable summary:

Campaign topic: ${topic}
Date sent: ${sentAt}

Metrics by persona:
${metricsJson}

Write a 3-4 sentence analysis. Highlight which persona performed best and why you think that might be. Give one concrete recommendation for the next campaign. Be specific, not generic.

Return your analysis as plain text (not JSON).`;
}
