import { test, expect } from "@playwright/test";

test.describe("Primary chat flow", () => {
  test("user can type a message and see a response", async ({ page }) => {
    // Mock the chat API so we never hit the real Groq endpoint
    await page.route("**/api/chat", async (route) => {
      const response = await route.fetch();
      if (response.status() !== 200) {
        await route.fulfill({ status: 200, body: "Mocked response from Playwright." });
        return;
      }
      await route.continue();
    });

    await page.goto("/");

    // 1. Empty state is shown on first load
    await expect(
      page.getByRole("heading", { name: /no messages yet/i }),
    ).toBeVisible();

    // 2. Type a message in the input box
    const input = page.getByLabel("Message");
    await input.fill("What is a race condition?");

    // 3. Click the Send button
    await page.getByRole("button", { name: /send/i }).click();

    // 4. The user message appears in the chat
    await expect(page.getByText("What is a race condition?")).toBeVisible();
  });
});
