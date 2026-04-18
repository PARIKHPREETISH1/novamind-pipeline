import Groq from "groq-sdk";
import { config } from "../config";
import pino from "pino";

const logger = pino({ name: "groq-client" });

export const groqClient = new Groq({
  apiKey: config.GROQ_API_KEY,
});

/**
 * Retries a Groq API call with exponential backoff on 429/503 errors.
 * Retries up to maxRetries times with base delay doubling each attempt.
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;

      const statusCode = (error as { status?: number }).status;
      const isRetryable = statusCode === 429 || statusCode === 503;

      if (!isRetryable || attempt === maxRetries) {
        logger.error({ error, attempt }, "Groq API call failed (non-retryable or max retries reached)");
        throw error;
      }

      const delay = baseDelay * Math.pow(2, attempt);
      logger.warn({ statusCode, attempt, delay }, "Retrying Groq API call after backoff");
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

/**
 * Calls Groq chat completion with retry logic.
 */
export async function chatCompletion(
  systemPrompt: string,
  userPrompt: string,
  temperature = 0.7
): Promise<string> {
  const response = await retryWithBackoff(async () => {
    return groqClient.chat.completions.create({
      model: config.GROQ_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature,
      max_tokens: 4096,
    });
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Empty response from Groq API");
  }

  return content;
}
