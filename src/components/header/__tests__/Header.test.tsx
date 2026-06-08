/**
 * Unit tests for the Header component.
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Header } from "@/components/header/Header";

// ─── Mock the tooltip components to avoid @base-ui portal issues in tests ───

vi.mock("@/components/ui/tooltip", () => ({
  Tooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipTrigger: ({
    children,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode }) => (
    <button {...props}>{children}</button>
  ),
  TooltipContent: ({ children }: { children: React.ReactNode }) => (
    <span>{children}</span>
  ),
  TooltipProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// ─── Tests ───────────────────────────────────────────────────────────────────

describe("Header", () => {
  it("renders the application title", () => {
    render(<Header onSettingsClick={() => {}} />);

    expect(
      screen.getByRole("heading", { name: /rtce prompt generator/i })
    ).toBeInTheDocument();
  });

  it("renders the subtitle describing the RTCE framework", () => {
    render(<Header onSettingsClick={() => {}} />);

    expect(
      screen.getByText(/role · task · context · expectation/i)
    ).toBeInTheDocument();
  });

  it("renders the settings button with correct aria-label", () => {
    render(<Header onSettingsClick={() => {}} />);

    expect(
      screen.getByRole("button", { name: /open api key settings/i })
    ).toBeInTheDocument();
  });

  it("calls onSettingsClick when the settings button is clicked", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Header onSettingsClick={handleClick} />);

    await user.click(
      screen.getByRole("button", { name: /open api key settings/i })
    );

    expect(handleClick).toHaveBeenCalledOnce();
  });
});
