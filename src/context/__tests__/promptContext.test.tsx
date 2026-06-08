/**
 * Unit tests for promptContext — PromptProvider and usePrompt hook.
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { PromptProvider, usePrompt } from "@/context/promptContext";

// ─── Consumer component for testing the hook ────────────────────────────────

function TestConsumer() {
  const { state, updateField, setGeneratedPrompt, setLoading, setError, resetGeneration } =
    usePrompt();

  return (
    <div>
      <span data-testid="role">{state.formData.role}</span>
      <span data-testid="is-generated">{String(state.isGenerated)}</span>
      <span data-testid="has-changed">{String(state.hasChangedSinceGeneration)}</span>
      <span data-testid="generated-prompt">{state.generatedPrompt}</span>
      <span data-testid="is-loading">{String(state.isLoading)}</span>
      <span data-testid="error">{state.error || "no error"}</span>
      <button onClick={() => updateField("role", "Engineer")}>
        Update Role
      </button>
      <button onClick={() => setGeneratedPrompt("test prompt")}>
        Set Prompt
      </button>
      <button onClick={() => setLoading(true)}>
        Start Loading
      </button>
      <button onClick={() => setError("API Error")}>
        Set Error
      </button>
      <button onClick={() => resetGeneration()}>
        Reset Gen
      </button>
    </div>
  );
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe("PromptContext", () => {
  // ── PromptProvider ────────────────────────────────────────────────────────

  describe("PromptProvider", () => {
    it("renders children correctly", () => {
      render(
        <PromptProvider>
          <span data-testid="child">Hello</span>
        </PromptProvider>
      );

      expect(screen.getByTestId("child")).toHaveTextContent("Hello");
    });

    it("provides default state values", () => {
      render(
        <PromptProvider>
          <TestConsumer />
        </PromptProvider>
      );

      expect(screen.getByTestId("role")).toHaveTextContent("");
      expect(screen.getByTestId("is-generated")).toHaveTextContent("false");
      expect(screen.getByTestId("has-changed")).toHaveTextContent("false");
      expect(screen.getByTestId("generated-prompt")).toHaveTextContent("");
      expect(screen.getByTestId("is-loading")).toHaveTextContent("false");
      expect(screen.getByTestId("error")).toHaveTextContent("no error");
    });
  });

  // ── usePrompt outside provider ────────────────────────────────────────────

  describe("usePrompt outside PromptProvider", () => {
    it("throws an error when used outside a PromptProvider", () => {
      // Suppress React error boundary console output
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      expect(() => render(<TestConsumer />)).toThrow(
        "usePrompt must be used within a PromptProvider"
      );

      consoleSpy.mockRestore();
    });
  });

  // ── updateField ───────────────────────────────────────────────────────────

  describe("updateField", () => {
    it("updates the field value in state", async () => {
      render(
        <PromptProvider>
          <TestConsumer />
        </PromptProvider>
      );

      expect(screen.getByTestId("role")).toHaveTextContent("");

      await act(async () => {
        screen.getByText("Update Role").click();
      });

      expect(screen.getByTestId("role")).toHaveTextContent("Engineer");
    });

    it("marks hasChangedSinceGeneration when isGenerated is true", async () => {
      render(
        <PromptProvider>
          <TestConsumer />
        </PromptProvider>
      );

      // First generate a prompt so isGenerated becomes true
      await act(async () => {
        screen.getByText("Set Prompt").click();
      });
      expect(screen.getByTestId("is-generated")).toHaveTextContent("true");
      expect(screen.getByTestId("has-changed")).toHaveTextContent("false");

      // Now update a field — hasChangedSinceGeneration should become true
      await act(async () => {
        screen.getByText("Update Role").click();
      });
      expect(screen.getByTestId("has-changed")).toHaveTextContent("true");
    });

    it("does not mark hasChangedSinceGeneration when isGenerated is false", async () => {
      render(
        <PromptProvider>
          <TestConsumer />
        </PromptProvider>
      );

      await act(async () => {
        screen.getByText("Update Role").click();
      });

      expect(screen.getByTestId("has-changed")).toHaveTextContent("false");
    });
  });

  // ── setGeneratedPrompt ────────────────────────────────────────────────────

  describe("setGeneratedPrompt", () => {
    it("sets generatedPrompt and isGenerated to true", async () => {
      render(
        <PromptProvider>
          <TestConsumer />
        </PromptProvider>
      );

      await act(async () => {
        screen.getByText("Set Prompt").click();
      });

      expect(screen.getByTestId("generated-prompt")).toHaveTextContent("test prompt");
      expect(screen.getByTestId("is-generated")).toHaveTextContent("true");
      expect(screen.getByTestId("has-changed")).toHaveTextContent("false");
    });
  });

  // ── other states ──────────────────────────────────────────────────────────

  describe("setLoading, setError, resetGeneration", () => {
    it("manages loading state correctly", async () => {
      render(
        <PromptProvider>
          <TestConsumer />
        </PromptProvider>
      );

      await act(async () => {
        screen.getByText("Start Loading").click();
      });
      expect(screen.getByTestId("is-loading")).toHaveTextContent("true");
    });

    it("manages error state correctly", async () => {
      render(
        <PromptProvider>
          <TestConsumer />
        </PromptProvider>
      );

      await act(async () => {
        screen.getByText("Set Error").click();
      });
      expect(screen.getByTestId("error")).toHaveTextContent("API Error");
    });

    it("resets generation state correctly", async () => {
      render(
        <PromptProvider>
          <TestConsumer />
        </PromptProvider>
      );

      await act(async () => {
        screen.getByText("Set Prompt").click();
      });
      expect(screen.getByTestId("is-generated")).toHaveTextContent("true");

      await act(async () => {
        screen.getByText("Reset Gen").click();
      });
      expect(screen.getByTestId("is-generated")).toHaveTextContent("false");
      expect(screen.getByTestId("generated-prompt")).toHaveTextContent("");
    });
  });
});
