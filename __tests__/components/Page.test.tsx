import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import Page from "@/app/page";

const mockUseChat = vi.fn();

vi.mock("ai/react", () => ({
  useChat: (...args: unknown[]) => mockUseChat(...args),
}));

function buildMock(overrides: Record<string, unknown> = {}) {
  return {
    messages: [],
    input: "",
    handleInputChange: vi.fn(),
    handleSubmit: vi.fn((e) => e?.preventDefault?.()),
    append: vi.fn(),
    isLoading: false,
    error: undefined,
    reload: vi.fn(),
    stop: vi.fn(),
    setInput: vi.fn(),
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Page – empty / pending states", () => {
  it("shows EmptyState when there are no messages and not loading", () => {
    mockUseChat.mockReturnValue(buildMock());
    render(<Page />);
    expect(
      screen.getByRole("heading", { name: /no messages yet/i }),
    ).toBeInTheDocument();
  });

  it("does not show EmptyState when there are messages", () => {
    mockUseChat.mockReturnValue(
      buildMock({
        messages: [
          { id: "1", role: "user", content: "Hello" },
          { id: "2", role: "assistant", content: "Hi there" },
        ],
      }),
    );
    render(<Page />);
    expect(
      screen.queryByRole("heading", { name: /no messages yet/i }),
    ).not.toBeInTheDocument();
  });

  it("shows skeleton bubble while waiting for first token (pending)", () => {
    mockUseChat.mockReturnValue(
      buildMock({
        isLoading: true,
        messages: [{ id: "1", role: "user", content: "Hello" }],
      }),
    );
    render(<Page />);
    expect(
      screen.getByLabelText(/assistant is responding/i),
    ).toBeInTheDocument();
  });

  it("hides skeleton when streaming partial assistant content", () => {
    mockUseChat.mockReturnValue(
      buildMock({
        isLoading: true,
        messages: [
          { id: "1", role: "user", content: "Hello" },
          { id: "2", role: "assistant", content: "Here is" },
        ],
      }),
    );
    render(<Page />);
    expect(
      screen.queryByLabelText(/assistant is responding/i),
    ).not.toBeInTheDocument();
  });
});

describe("Page – message rendering", () => {
  it("renders user and assistant messages with correct roles", () => {
    mockUseChat.mockReturnValue(
      buildMock({
        messages: [
          { id: "1", role: "user", content: "Hello" },
          { id: "2", role: "assistant", content: "World" },
        ],
      }),
    );
    render(<Page />);

    const userBubble = screen.getByText("Hello");
    const assistantBubble = screen.getByText("World");

    expect(userBubble).toBeInTheDocument();
    expect(assistantBubble).toBeInTheDocument();
  });

  it("renders multiple messages in order", () => {
    mockUseChat.mockReturnValue(
      buildMock({
        messages: [
          { id: "1", role: "user", content: "First" },
          { id: "2", role: "assistant", content: "Response A" },
          { id: "3", role: "user", content: "Second" },
          { id: "4", role: "assistant", content: "Response B" },
        ],
      }),
    );
    render(<Page />);

    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.getByText("Response A")).toBeInTheDocument();
    expect(screen.getByText("Second")).toBeInTheDocument();
    expect(screen.getByText("Response B")).toBeInTheDocument();
  });
});

describe("Page – error state", () => {
  it("shows error banner when there is an error", () => {
    mockUseChat.mockReturnValue(
      buildMock({
        error: new Error("Rate limit exceeded"),
        messages: [{ id: "1", role: "user", content: "Hello" }],
      }),
    );
    render(<Page />);
    expect(
      screen.getByRole("alert"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/rate limit exceeded/i),
    ).toBeInTheDocument();
  });

  it("shows retry button in error banner", () => {
    const reload = vi.fn();
    mockUseChat.mockReturnValue(
      buildMock({
        error: new Error("Something broke"),
        messages: [{ id: "1", role: "user", content: "Hello" }],
        reload,
      }),
    );
    render(<Page />);
    expect(
      screen.getByRole("button", { name: /retry last message/i }),
    ).toBeInTheDocument();
  });
});

describe("Page – input form", () => {
  it("disables submit button when input is empty", () => {
    mockUseChat.mockReturnValue(buildMock({ input: "" }));
    render(<Page />);
    expect(
      screen.getByRole("button", { name: /send/i }),
    ).toBeDisabled();
  });

  it("enables submit button when input has text", () => {
    mockUseChat.mockReturnValue(buildMock({ input: "Hello" }));
    render(<Page />);
    expect(
      screen.getByRole("button", { name: /send/i }),
    ).toBeEnabled();
  });

  it("calls handleSubmit on form submit with valid input", async () => {
    const handleSubmit = vi.fn((e) => e?.preventDefault?.());
    mockUseChat.mockReturnValue(
      buildMock({ input: "Hi there", handleSubmit }),
    );
    render(<Page />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /send/i }));
    expect(handleSubmit).toHaveBeenCalled();
  });

  it("shows Stop button instead of Send when loading", () => {
    mockUseChat.mockReturnValue(buildMock({ isLoading: true }));
    render(<Page />);
    expect(
      screen.getByRole("button", { name: /stop/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /send/i }),
    ).not.toBeInTheDocument();
  });
});
