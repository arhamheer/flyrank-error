import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ErrorBanner from "@/components/ErrorBanner";

describe("ErrorBanner", () => {
  it("displays the error message", () => {
    render(
      <ErrorBanner
        message="Something went wrong"
        onRetry={vi.fn()}
        isLoading={false}
      />,
    );
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
  });

  it("calls onRetry when the retry button is clicked", async () => {
    const onRetry = vi.fn();
    render(
      <ErrorBanner
        message="Error"
        onRetry={onRetry}
        isLoading={false}
      />,
    );
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /retry last message/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("disables the retry button while loading", () => {
    render(
      <ErrorBanner
        message="Error"
        onRetry={vi.fn()}
        isLoading={true}
      />,
    );
    expect(
      screen.getByRole("button", { name: /retrying/i }),
    ).toBeDisabled();
  });
});
