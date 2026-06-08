/**
 * Service for calling the backend API to generate RTCE prompts.
 * The backend proxies requests to Anthropic's Claude API securely, keeping the API Key hidden.
 */

import type { RtceFormData } from "@/types/rtceTypes";

/**
 * Custom error class for API errors.
 */
export class AnthropicApiError extends Error {
  public readonly statusCode: number | undefined;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = "AnthropicApiError";
    this.statusCode = statusCode;
  }
}

/**
 * Generates an optimized prompt by posting to the monolithic backend API proxy.
 *
 * @param formData - The RTCE form data to generate a prompt from
 * @returns The generated prompt text returned by the server
 * @throws {AnthropicApiError} If the API call fails
 */
export async function generatePrompt(formData: RtceFormData): Promise<string> {
  let response: Response;

  try {
    response = await fetch("/api/prompts/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });
  } catch {
    throw new AnthropicApiError(
      "Network error: Unable to reach the server. Please check your connection."
    );
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMessage = result.error ?? `Request failed with status ${response.status}`;
    throw new AnthropicApiError(errorMessage, response.status);
  }

  if (!result.prompt) {
    throw new AnthropicApiError("Unexpected server response: No prompt content returned.");
  }

  return result.prompt;
}
