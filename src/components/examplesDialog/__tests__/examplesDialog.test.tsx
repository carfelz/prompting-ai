/**
 * Unit tests for the ExamplesDialog component.
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExamplesDialog } from "@/components/examplesDialog/examplesDialog";

describe("ExamplesDialog", () => {
  const mockOnClose = vi.fn();
  const mockOnSelectExample = vi.fn();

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

  it("does not render when field is null", () => {
    const { container } = render(
      <ExamplesDialog
        field={null}
        onClose={mockOnClose}
        onSelectExample={mockOnSelectExample}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders when field is provided", async () => {
    render(
      <ExamplesDialog
        field="role"
        onClose={mockOnClose}
        onSelectExample={mockOnSelectExample}
      />
    );
    await act(async () => {});

    expect(screen.getByText("Role Examples")).toBeInTheDocument();
    expect(screen.getByText(/Persona, expertise level, tone/i)).toBeInTheDocument();
  });

  it("renders 3 examples for the specified field (role)", async () => {
    render(
      <ExamplesDialog
        field="role"
        onClose={mockOnClose}
        onSelectExample={mockOnSelectExample}
      />
    );
    await act(async () => {});

    expect(screen.getByText("Senior software developer")).toBeInTheDocument();
    expect(screen.getByText("Data analyst")).toBeInTheDocument();
    expect(screen.getByText("Technical writer")).toBeInTheDocument();
  });

  it("renders 3 examples for the specified field (expectation) as list items", async () => {
    render(
      <ExamplesDialog
        field="expectation"
        onClose={mockOnClose}
        onSelectExample={mockOnSelectExample}
      />
    );
    await act(async () => {});

    expect(screen.getByText("React Web App Development Stack")).toBeInTheDocument();
    expect(screen.getByText("Code Quality & Architecture Standards")).toBeInTheDocument();
    expect(screen.getByText("State Management & Error Handling Specs")).toBeInTheDocument();

    // Expect list items for expectation list descriptions
    const listItems = screen.getAllByRole("listitem");
    expect(listItems.length).toBeGreaterThanOrEqual(10); // Check that we render many bullets
  });

  it("calls onClose when the close button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <ExamplesDialog
        field="role"
        onClose={mockOnClose}
        onSelectExample={mockOnSelectExample}
      />
    );
    await act(async () => {});

    // There are two close buttons: the X in header, and the Close button in footer
    const closeButtons = screen.getAllByRole("button", { name: /close/i });
    await user.click(closeButtons[1]); // Footer Close button

    expect(mockOnClose).toHaveBeenCalledOnce();
  });

  it("calls onSelectExample and onClose when 'Use Example' is clicked", async () => {
    const user = userEvent.setup();
    render(
      <ExamplesDialog
        field="role"
        onClose={mockOnClose}
        onSelectExample={mockOnSelectExample}
      />
    );
    await act(async () => {});

    // Find the first 'Use Example' button
    const useButtons = screen.getAllByRole("button", { name: /use example/i });
    expect(useButtons).toHaveLength(3);

    await user.click(useButtons[0]);

    expect(mockOnSelectExample).toHaveBeenCalledWith(
      "role",
      "An experienced developer who designs, writes, and tests code, leading software projects and mentoring junior team members."
    );
    expect(mockOnClose).toHaveBeenCalledOnce();
  });

  it("copies example text to clipboard when copy button is clicked", async () => {
    // We import fireEvent to click the copy button directly without triggering userEvent clipboard override
    const { fireEvent } = await import("@testing-library/react");
    
    render(
      <ExamplesDialog
        field="role"
        onClose={mockOnClose}
        onSelectExample={mockOnSelectExample}
      />
    );
    await act(async () => {});

    const copyButtons = screen.getAllByRole("button", { name: /copy/i });
    expect(copyButtons).toHaveLength(3);

    await act(async () => {
      fireEvent.click(copyButtons[0]);
    });

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      "An experienced developer who designs, writes, and tests code, leading software projects and mentoring junior team members."
    );
    expect(await screen.findByText("Copied")).toBeInTheDocument();
  });
});
