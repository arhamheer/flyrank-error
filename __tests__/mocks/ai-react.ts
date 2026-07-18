import { vi } from "vitest";

export type MockMessages = Array<{
  id: string;
  role: "user" | "assistant";
  content: string;
}>;

export function createMockUseChat(overrides: Record<string, unknown> = {}) {
  const defaultHandleSubmit = vi.fn((e) => {
    e?.preventDefault?.();
  });

  return {
    messages: [],
    input: "",
    handleInputChange: vi.fn(),
    handleSubmit: defaultHandleSubmit,
    append: vi.fn(),
    isLoading: false,
    error: undefined,
    reload: vi.fn(),
    stop: vi.fn(),
    setInput: vi.fn(),
    ...overrides,
  };
}
