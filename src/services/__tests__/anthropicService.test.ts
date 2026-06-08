/**
 * Unit tests for anthropicService.
 * Mocks global fetch to verify request construction, response parsing,
 * and error handling.
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  generatePrompt,
  AnthropicApiError,
} from "@/services/anthropicService";
import type { RtceFormData } from "@/types/rtceTypes";

const sampleFormData: RtceFormData = {
  role: "Senior Engineer",
  task: "Refactor legacy code",
  context: "Node.js monolith",
  expectation: "Clean architecture",
};

function createSuccessResponse(prompt: string) {
  return {
    prompt,
    intent: "Code Refactoring",
    id: "prompt-uuid-1234",
  };
}

function mockFetchResponse(body: unknown, status = 200, ok = true) {
  return vi.fn().mockResolvedValue({
    ok,
    status,
    json: vi.fn().mockResolvedValue(body),
  });
}

describe("anthropicService — generatePrompt", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("successful generation", () => {
    it("returns the generated text from the server backend API response", async () => {
      const expectedText = "Here is your optimised prompt…";
      vi.stubGlobal("fetch", mockFetchResponse(createSuccessResponse(expectedText)));

      const result = await generatePrompt(sampleFormData);
      expect(result).toBe(expectedText);
    });

    it("sends the correct headers and method to the backend proxy", async () => {
      const fetchMock = mockFetchResponse(createSuccessResponse("ok"));
      vi.stubGlobal("fetch", fetchMock);

      await generatePrompt(sampleFormData);

      expect(fetchMock).toHaveBeenCalledWith(
        "/api/prompts/generate",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Content-Type": "application/json",
          }),
          body: JSON.stringify(sampleFormData),
        })
      );
    });
  });

  describe("network errors", () => {
    it("throws AnthropicApiError when fetch fails", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockRejectedValue(new TypeError("Failed to fetch"))
      );

      try {
        await generatePrompt(sampleFormData);
        expect.fail("Should have thrown");
      } catch (err) {
        expect(err).toBeInstanceOf(AnthropicApiError);
        const apiErr = err as AnthropicApiError;
        expect(apiErr.message).toContain("Network error");
        expect(apiErr.statusCode).toBeUndefined();
      }
    });
  });

  describe("API error responses", () => {
    it("throws with status 400 for bad request", async () => {
      vi.stubGlobal("fetch", mockFetchResponse({ error: "Missing API Key" }, 400, false));

      try {
        await generatePrompt(sampleFormData);
        expect.fail("Should have thrown");
      } catch (err) {
        expect(err).toBeInstanceOf(AnthropicApiError);
        const apiErr = err as AnthropicApiError;
        expect(apiErr.statusCode).toBe(400);
        expect(apiErr.message).toBe("Missing API Key");
      }
    });

    it("throws with status 401 for unauthorized error", async () => {
      vi.stubGlobal("fetch", mockFetchResponse({ error: "Invalid token" }, 401, false));

      try {
        await generatePrompt(sampleFormData);
        expect.fail("Should have thrown");
      } catch (err) {
        expect(err).toBeInstanceOf(AnthropicApiError);
        const apiErr = err as AnthropicApiError;
        expect(apiErr.statusCode).toBe(401);
        expect(apiErr.message).toBe("Invalid token");
      }
    });

    it("uses fallback message when error response lacks message", async () => {
      vi.stubGlobal(
        "fetch",
        mockFetchResponse({}, 503, false)
      );

      try {
        await generatePrompt(sampleFormData);
        expect.fail("Should have thrown");
      } catch (err) {
        expect(err).toBeInstanceOf(AnthropicApiError);
        const apiErr = err as AnthropicApiError;
        expect(apiErr.message).toContain("503");
      }
    });
  });

  describe("AnthropicApiError class", () => {
    it("has correct name, message, and statusCode", () => {
      const err = new AnthropicApiError("test message", 404);

      expect(err).toBeInstanceOf(Error);
      expect(err).toBeInstanceOf(AnthropicApiError);
      expect(err.name).toBe("AnthropicApiError");
      expect(err.message).toBe("test message");
      expect(err.statusCode).toBe(404);
    });

    it("allows optional statusCode", () => {
      const err = new AnthropicApiError("simple");
      expect(err.statusCode).toBeUndefined();
    });
  });
});
