/**
 * Types for Anthropic Claude API request and response payloads.
 * Based on the Anthropic Messages API (v2023-06-01).
 */

/** A single message in the conversation. */
export interface AnthropicMessage {
  role: "user" | "assistant";
  content: string;
}

/** Request payload for POST /v1/messages. */
export interface AnthropicRequest {
  model: string;
  max_tokens: number;
  messages: AnthropicMessage[];
}

/** A content block in the API response. */
export interface AnthropicContentBlock {
  type: "text";
  text: string;
}

/** Token usage information from the API response. */
export interface AnthropicUsage {
  input_tokens: number;
  output_tokens: number;
}

/** Successful response from POST /v1/messages. */
export interface AnthropicResponse {
  id: string;
  type: "message";
  role: "assistant";
  content: AnthropicContentBlock[];
  model: string;
  stop_reason: "end_turn" | "max_tokens" | "stop_sequence" | null;
  stop_sequence: string | null;
  usage: AnthropicUsage;
}

/** Error response from the Anthropic API. */
export interface AnthropicErrorResponse {
  type: "error";
  error: {
    type: string;
    message: string;
  };
}

/** Discriminated union for API responses. */
export type AnthropicApiResult = AnthropicResponse | AnthropicErrorResponse;

/**
 * Type guard to check if an API result is an error response.
 */
export function isAnthropicError(
  result: AnthropicApiResult
): result is AnthropicErrorResponse {
  return result.type === "error";
}
