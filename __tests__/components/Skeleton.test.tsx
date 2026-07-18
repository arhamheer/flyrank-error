import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SkeletonBubble from "@/components/Skeleton";

describe("SkeletonBubble", () => {
  it("renders a loading indicator with accessible label", () => {
    render(<SkeletonBubble />);
    expect(
      screen.getByLabelText(/assistant is responding/i),
    ).toBeInTheDocument();
  });
});
