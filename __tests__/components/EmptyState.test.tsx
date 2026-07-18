import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import EmptyState from "@/components/EmptyState";

describe("EmptyState", () => {
  it("renders heading and prompt message", () => {
    render(<EmptyState onPick={vi.fn()} />);
    expect(
      screen.getByRole("heading", { name: /no messages yet/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/ask anything, or try one of these/i),
    ).toBeInTheDocument();
  });

  it("renders all three example prompts as buttons", () => {
    render(<EmptyState onPick={vi.fn()} />);
    const examples = [
      /explain what a race condition is/i,
      /give me 3 taglines for a coffee shop/i,
      /what.*s the difference between let and const/i,
    ];
    for (const pattern of examples) {
      expect(
        screen.getByRole("button", { name: pattern }),
      ).toBeInTheDocument();
    }
  });

  it("calls onPick with the example text when clicked", async () => {
    const onPick = vi.fn();
    render(<EmptyState onPick={onPick} />);
    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: /explain what a race condition is/i,
      }),
    );

    expect(onPick).toHaveBeenCalledWith(
      "Explain what a race condition is, simply",
    );
  });
});
