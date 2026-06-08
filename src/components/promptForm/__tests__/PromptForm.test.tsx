/**
 * Unit tests for the PromptForm component.
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PromptProvider } from "@/context/promptContext";
import { PromptForm } from "@/components/promptForm/PromptForm";

// ─── Mock dependencies ──────────────────────────────────────────────────────

vi.mock("@/context/authContext", () => ({
  useAuth: vi.fn(() => ({
    user: null, // user is null by default, so hasApiKey is false
  })),
}));

vi.mock("@/services/anthropicService", () => ({
  generatePrompt: vi.fn(),
  AnthropicApiError: class extends Error {
    statusCode?: number;
    errorType?: string;
    constructor(message: string, statusCode?: number, errorType?: string) {
      super(message);
      this.name = "AnthropicApiError";
      this.statusCode = statusCode;
      this.errorType = errorType;
    }
  },
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

function renderForm(onApiKeyRequired = vi.fn()) {
  return render(
    <PromptProvider>
      <PromptForm onApiKeyRequired={onApiKeyRequired} />
    </PromptProvider>
  );
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe("PromptForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Mock navigator.clipboard
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: vi.fn().mockImplementation(() => Promise.resolve()),
      },
      writable: true,
      configurable: true,
    });
  });

  // ── Rendering ─────────────────────────────────────────────────────────────

  describe("rendering", () => {
    it("renders the form title", () => {
      renderForm();
      expect(screen.getByText("Define Your Prompt")).toBeInTheDocument();
    });

    it("renders all four RTCE input fields", () => {
      renderForm();

      expect(screen.getByLabelText(/^role/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^task/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^context/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^expectation/i)).toBeInTheDocument();
    });

    it("renders the Role field as a text input", () => {
      renderForm();
      const roleInput = screen.getByLabelText(/^role/i);
      expect(roleInput.tagName).toBe("INPUT");
    });

    it("renders Task, Context, and Expectation fields as textareas", () => {
      renderForm();
      expect(screen.getByLabelText(/^task/i).tagName).toBe("TEXTAREA");
      expect(screen.getByLabelText(/^context/i).tagName).toBe("TEXTAREA");
      expect(screen.getByLabelText(/^expectation/i).tagName).toBe("TEXTAREA");
    });

    it("renders the Generate Prompt button", () => {
      renderForm();
      expect(screen.getByText("Generate Prompt")).toBeInTheDocument();
    });

    it("renders Set API Key button when no API key is configured", () => {
      renderForm();
      expect(screen.getByText("Set API Key")).toBeInTheDocument();
    });

    it("renders Show Examples button for each field", () => {
      renderForm();
      const exampleButtons = screen.getAllByRole("button", { name: /show examples/i });
      expect(exampleButtons).toHaveLength(4);
    });
  });

  // ── Input Changes ─────────────────────────────────────────────────────────

  describe("input changes", () => {
    it("updates the Role field value on user input", async () => {
      const user = userEvent.setup();
      renderForm();

      const roleInput = screen.getByLabelText(/^role/i);
      await user.type(roleInput, "QA Engineer");

      expect(roleInput).toHaveValue("QA Engineer");
    });

    it("updates the Task field value on user input", async () => {
      const user = userEvent.setup();
      renderForm();

      const taskInput = screen.getByLabelText(/^task/i);
      await user.type(taskInput, "Write integration tests");

      expect(taskInput).toHaveValue("Write integration tests");
    });

    it("updates the Context field value on user input", async () => {
      const user = userEvent.setup();
      renderForm();

      const contextInput = screen.getByLabelText(/^context/i);
      await user.type(contextInput, "React + Vitest");

      expect(contextInput).toHaveValue("React + Vitest");
    });

    it("updates the Expectation field value on user input", async () => {
      const user = userEvent.setup();
      renderForm();

      const expectationInput = screen.getByLabelText(/^expectation/i);
      await user.type(expectationInput, "100% coverage");

      expect(expectationInput).toHaveValue("100% coverage");
    });
  });

  // ── Generate Button States ────────────────────────────────────────────────

  describe("generate button disabled states", () => {
    it("is disabled when all fields are empty", () => {
      renderForm();

      const button = screen.getByText("Generate Prompt");
      expect(button).toBeDisabled();
    });

    it("is enabled when at least one field has content", async () => {
      const user = userEvent.setup();
      renderForm();

      await user.type(screen.getByLabelText(/^role/i), "Developer");

      const button = screen.getByText("Generate Prompt");
      expect(button).not.toBeDisabled();
    });
  });

  // ── API Key Required ──────────────────────────────────────────────────────

  describe("API key required", () => {
    it("calls onApiKeyRequired when generate is clicked without API key", async () => {
      const user = userEvent.setup();
      const handleApiKeyRequired = vi.fn();
      renderForm(handleApiKeyRequired);

      // Fill a field to enable the button
      await user.type(screen.getByLabelText(/^role/i), "Developer");

      // Click generate
      await user.click(screen.getByText("Generate Prompt"));

      expect(handleApiKeyRequired).toHaveBeenCalledOnce();
    });

    it("calls onApiKeyRequired when Set API Key button is clicked", async () => {
      const user = userEvent.setup();
      const handleApiKeyRequired = vi.fn();
      renderForm(handleApiKeyRequired);

      await user.click(screen.getByText("Set API Key"));

      expect(handleApiKeyRequired).toHaveBeenCalledOnce();
    });
  });

  // ── Examples Dialog Integration ──────────────────────────────────────────

  describe("examples dialog integration", () => {
    it("opens the examples dialog and applies an example to the form field", async () => {
      const user = userEvent.setup();
      renderForm();

      // Click "Show Examples" button next to Role
      const roleExamplesButtons = screen.getAllByRole("button", { name: /show examples/i });
      await act(async () => {
        await user.click(roleExamplesButtons[0]);
      });

      // Dialog title should be visible
      expect(screen.getByText("Role Examples")).toBeInTheDocument();

      // Click the first "Use Example" button
      const useButtons = screen.getAllByRole("button", { name: /use example/i });
      await act(async () => {
        await user.click(useButtons[0]);
      });

      // Dialog should close, and the field should be updated
      expect(screen.queryByText("Role Examples")).not.toBeInTheDocument();
      expect(screen.getByLabelText(/^role/i)).toHaveValue(
        "An experienced developer who designs, writes, and tests code, leading software projects and mentoring junior team members."
      );
    });
  });
});
