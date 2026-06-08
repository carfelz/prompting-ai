/**
 * Integration tests for the full prompt generation flow.
 * Renders the real App, mocks fetch and auth state at the boundary.
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// ─── Mock Auth Context to simulate logged-in session ────────────────────────

const mockUser = {
  id: "user_test_id",
  email: "dev@example.com",
  name: "Carlos Feliz",
  isGoogleUser: false,
  hasApiKey: true,
  createdAt: new Date().toISOString(),
};

const mockUseAuth = vi.fn(() => ({
  user: mockUser,
  isAuthenticated: true,
  isLoading: false,
  login: vi.fn(),
  register: vi.fn(),
  loginWithGoogle: vi.fn(),
  logout: vi.fn(),
  saveApiKey: vi.fn(),
  clearApiKey: vi.fn(),
}));

vi.mock("@/context/authContext", () => ({
  useAuth: mockUseAuth,
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// ─── Mock tooltip to avoid @base-ui portal issues in tests ──────────────────

vi.mock("@/components/ui/tooltip", () => ({
  Tooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipTrigger: ({
    children,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    children: React.ReactNode;
  }) => <button {...props}>{children}</button>,
  TooltipContent: ({ children }: { children: React.ReactNode }) => (
    <span>{children}</span>
  ),
  TooltipProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

function createSuccessResponse(prompt: string) {
  return {
    prompt,
    intent: "Code Review",
    id: "prompt_test_uuid",
  };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe("Prompt Generation — Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.location.hash = "#/";
    mockUseAuth.mockReturnValue({
      user: mockUser,
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      register: vi.fn(),
      loginWithGoogle: vi.fn(),
      logout: vi.fn(),
      saveApiKey: vi.fn(),
      clearApiKey: vi.fn(),
    });
  });

  it("renders the app with header and form", async () => {
    // Import App lazily to ensure mocks are in place
    const { default: App } = await import("@/App");
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /rtce prompt generator/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Define Your Prompt")).toBeInTheDocument();
  });

  it("completes the full flow: fill form → generate → display output", async () => {
    const user = userEvent.setup();
    const generatedText =
      "You are a senior software engineer. Your task is to review the pull request…";

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(createSuccessResponse(generatedText)),
      })
    );

    const { default: App } = await import("@/App");
    render(<App />);

    await act(async () => {});

    // Fill all form fields
    await user.type(screen.getByLabelText(/^role/i), "Senior Engineer");
    await user.type(screen.getByLabelText(/^task/i), "Review pull request");
    await user.type(
      screen.getByLabelText(/^context/i),
      "TypeScript microservice"
    );
    await user.type(
      screen.getByLabelText(/^expectation/i),
      "Detailed code review"
    );

    // The Generate Prompt button should be enabled
    const generateButton = screen.getByText("Generate Prompt");
    expect(generateButton).not.toBeDisabled();

    // Click Generate
    await user.click(generateButton);

    // Wait for the generated output to appear
    await waitFor(() => {
      expect(screen.getByText("Generated Prompt")).toBeInTheDocument();
    });

    expect(screen.getByText(generatedText)).toBeInTheDocument();
  });

  it("disables Generate button after successful generation", async () => {
    const user = userEvent.setup();
    const generatedText = "Generated prompt output";

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(createSuccessResponse(generatedText)),
      })
    );

    const { default: App } = await import("@/App");
    render(<App />);

    await act(async () => {});

    // Fill a field and generate
    await user.type(screen.getByLabelText(/^role/i), "Tester");

    const generateButton = screen.getByText("Generate Prompt");
    await user.click(generateButton);

    // Wait for generation to complete
    await waitFor(() => {
      expect(screen.getByText("Generated Prompt")).toBeInTheDocument();
    });

    // Button should now be disabled (generated, no changes since)
    expect(generateButton).toBeDisabled();
  });

  it("re-enables Generate button after editing a field post-generation", async () => {
    const user = userEvent.setup();
    const generatedText = "Original output";

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(createSuccessResponse(generatedText)),
      })
    );

    const { default: App } = await import("@/App");
    render(<App />);

    await act(async () => {});

    // Fill and generate
    await user.type(screen.getByLabelText(/^role/i), "Writer");
    await user.click(screen.getByText("Generate Prompt"));

    await waitFor(() => {
      expect(screen.getByText("Generated Prompt")).toBeInTheDocument();
    });

    // Button should be disabled after generation (text is still "Generate Prompt" until edited)
    const generateButton = screen.getByText("Generate Prompt");
    expect(generateButton).toBeDisabled();

    // Edit a field — button should re-enable
    await user.type(screen.getByLabelText(/^task/i), "Write blog post");

    // After editing, button text changes to "Regenerate Prompt" and should be enabled
    await waitFor(() => {
      expect(screen.getByText("Regenerate Prompt")).not.toBeDisabled();
    });
  });

  it("redirects to settings hash when generating without an API key", async () => {
    const user = userEvent.setup();
    
    // Set user to have no API key
    mockUseAuth.mockReturnValue({
      user: { ...mockUser, hasApiKey: false },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      register: vi.fn(),
      loginWithGoogle: vi.fn(),
      logout: vi.fn(),
      saveApiKey: vi.fn(),
      clearApiKey: vi.fn(),
    });

    const { default: App } = await import("@/App");
    render(<App />);

    await act(async () => {});

    // Fill a field
    await user.type(screen.getByLabelText(/^role/i), "Developer");

    // Click generate without API key
    await user.click(screen.getByText("Generate Prompt"));

    // Router should transition hash to settings page
    expect(window.location.hash).toBe("#/settings");
  });
});
