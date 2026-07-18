import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ToolResult from "@/components/ToolResult";

describe("ToolResult", () => {
  it("renders a region with the title as its accessible label", () => {
    render(<ToolResult title="Calculator" data={{}} />);
    const region = screen.getByRole("region", { name: /calculator/i });
    expect(region).toBeInTheDocument();
  });

  it("renders the title as a heading", () => {
    render(<ToolResult title="Search Results" data={{}} />);
    expect(
      screen.getByRole("heading", { name: /search results/i }),
    ).toBeInTheDocument();
  });

  it("renders all key-value pairs from data", () => {
    const data = { Name: "Alice", Age: "30", City: "NYC" };
    render(<ToolResult title="Details" data={data} />);

    for (const [key, value] of Object.entries(data)) {
      expect(screen.getByText(key)).toBeInTheDocument();
      expect(screen.getByText(value)).toBeInTheDocument();
    }
  });

  it("renders nothing when data is empty", () => {
    render(<ToolResult title="Empty" data={{}} />);
    const region = screen.getByRole("region", { name: /empty/i });
    expect(region).toBeInTheDocument();
    expect(region.querySelector("dd")).not.toBeInTheDocument();
  });
});
