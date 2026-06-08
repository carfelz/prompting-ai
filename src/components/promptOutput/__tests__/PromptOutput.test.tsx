/**
 * Unit tests for the PromptOutput component.
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PromptProvider, usePrompt } from "@/context/promptContext";
import { PromptOutput } from "@/components/promptOutput/PromptOutput";

// ─── Helper: Trigger component to set generated prompt from within provider ─

function PromptSetter({ prompt }: { prompt: string }) {
  const { setGeneratedPrompt } = usePrompt();
  return (
    <button onClick={() => setGeneratedPrompt(prompt)}>
      Set Generated Prompt
    </button>
  );
}

function renderOutput() {
  return render(
    <PromptProvider>
      <PromptOutput />
    </PromptProvider>
  );
}

function renderOutputWithSetter(prompt: string) {
  return render(
    <PromptProvider>
      <PromptSetter prompt={prompt} />
      <PromptOutput />
    </PromptProvider>
  );
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe("PromptOutput", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Conditional Rendering ─────────────────────────────────────────────────

  describe("conditional rendering", () => {
    it("does not render when no prompt has been generated", () => {
      renderOutput();

      expect(screen.queryByText("Generated Prompt")).not.toBeInTheDocument();
      expect(screen.queryByText("Copy")).not.toBeInTheDocument();
    });

    it("renders when a prompt has been generated", async () => {
      renderOutputWithSetter("This is the generated prompt");

      await act(async () => {
        screen.getByText("Set Generated Prompt").click();
      });

      expect(screen.getByText("Generated Prompt")).toBeInTheDocument();
      expect(screen.getByText("This is the generated prompt")).toBeInTheDocument();
    });
  });

  // ── Display ───────────────────────────────────────────────────────────────

  describe("display", () => {
    it("shows the Copy button when prompt is displayed", async () => {
      renderOutputWithSetter("A test prompt");

      await act(async () => {
        screen.getByText("Set Generated Prompt").click();
      });

      expect(screen.getByText("Copy")).toBeInTheDocument();
    });

    it("shows the descriptive subtitle", async () => {
      renderOutputWithSetter("A test prompt");

      await act(async () => {
        screen.getByText("Set Generated Prompt").click();
      });

      expect(
        screen.getByText(/review your ai-optimized prompt/i)
      ).toBeInTheDocument();
    });

    it("displays the generated prompt in a pre element", async () => {
      renderOutputWithSetter("Formatted prompt text");

      await act(async () => {
        screen.getByText("Set Generated Prompt").click();
      });

      const preElement = screen.getByText("Formatted prompt text");
      expect(preElement.tagName).toBe("PRE");
    });
  });

  // ── Copy to Clipboard ────────────────────────────────────────────────────

  describe("copy to clipboard", () => {
    it("copies the prompt text to clipboard and shows Copied! feedback", async () => {
      const user = userEvent.setup();
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: writeTextMock },
        writable: true,
        configurable: true,
      });

      renderOutputWithSetter("Copy me please");

      await act(async () => {
        screen.getByText("Set Generated Prompt").click();
      });

      await user.click(screen.getByText("Copy"));

      expect(writeTextMock).toHaveBeenCalledWith("Copy me please");
      expect(screen.getByText("Copied!")).toBeInTheDocument();
    });

    it("handles clipboard write failure gracefully", async () => {
      const user = userEvent.setup();
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: vi.fn().mockRejectedValue(new Error("Clipboard denied")),
        },
        writable: true,
        configurable: true,
      });

      renderOutputWithSetter("Copy me");

      await act(async () => {
        screen.getByText("Set Generated Prompt").click();
      });

      await user.click(screen.getByText("Copy"));

      // Should not crash, error is logged
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to copy to clipboard:",
        expect.anything()
      );

      consoleSpy.mockRestore();
    });
  });
});
