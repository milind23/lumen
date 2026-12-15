import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

const sales = "http://127.0.0.1:8025/api/v1";
const grid = (page: Page) => page.locator(".tile");
const names = (page: Page) => grid(page).locator("strong");
async function search(page: Page, q: string) {
  await page.getByRole("searchbox").fill(q);
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(q.trim());
}
async function fillEnquiry(page: Page, email: string, message: string) {
  await page.getByRole("button", { name: "Enquire", exact: true }).click();
  await page.getByLabel("Name", { exact: true }).fill("Sam Lee");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Message (optional)", { exact: true }).fill(message);
}

test("home has exactly the five ordered picks and a linked spotlight", async ({
  page,
}) => {
  await page.goto("/");
  await expect(names(page)).toHaveText(["Sola", "Bell", "Arc", "Fold", "Halo"]);
  await expect(
    page.getByRole("link", { name: "Arc Floor Lamp", exact: true }),
  ).toHaveAttribute("href", "?product=4");
  await page.getByRole("button", { name: "Next lamp" }).click();
  await expect(
    page.getByRole("link", { name: "Sola Table Lamp", exact: true }),
  ).toHaveAttribute("href", "?product=1");
  await page.getByRole("link", { name: "View all lights" }).click();
  await expect(grid(page)).toHaveCount(12);
  await page.getByRole("combobox").selectOption("low");
  await expect(names(page).first()).toHaveText("Fold");
});

for (const [category, expected] of Object.entries({
  Table: ["Orbit", "Sola", "Fold", "Kumo"],
  Floor: ["Arc", "Reed", "Pillar", "Lido"],
  Pendant: ["Halo", "Bell", "Pearl", "Dew"],
})) {
  test(
    category + " shows two leaders and two additional lights",
    async ({ page }) => {
      await page.goto("/");
      await page
        .getByRole("navigation")
        .getByRole("link", { name: category, exact: true })
        .click();
      await expect(names(page)).toHaveText(expected);
      await expect(
        grid(page).filter({ hasText: "Top rated" }).locator("strong"),
      ).toHaveText(expected.slice(0, 2));
    },
  );
}
test("matches display text and clears unrelated results, including empty results", async ({
  page,
}) => {
  await page.goto("/");
  await search(page, "  MuShRoOm  ");
  await expect(names(page)).toHaveText(["Sola"]);
  await search(page, "pendant");
  await expect(names(page)).toHaveCount(4);
  await search(page, "zz-no-light");
  await expect(grid(page)).toHaveCount(0);
  await page.getByRole("link", { name: "Browse all lights" }).click();
  await expect(grid(page)).toHaveCount(12);
});

test("product URL survives reload, photo opens, and a missing product recovers", async ({
  page,
}) => {
  await page.goto("/");
  await grid(page).getByText("Arc", { exact: true }).click();
  await expect(page).toHaveURL(/product=4$/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Arc", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("$380 USD")).toBeVisible();
  await page.getByRole("button", { name: "Enlarge Arc photo" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.goto("/?product=999");
  await expect(page.getByRole("alert")).toContainText("Product unavailable");
  await page.getByRole("link", { name: "Return home" }).click();
  await expect(grid(page)).toHaveCount(5);
});

test("search to sales inbox delivers the correct product, reply address and message", async ({
  page,
  request,
}) => {
  // A unique text marker isolates this run from other mail. Never clear the inbox.
  const marker = "lumene2e" + randomUUID().replaceAll("-", "");
  const email = marker + "@example.org";
  const message = "Checking availability " + marker;
  const findMail = async () => {
    const response = await request.get(sales + "/search", {
      params: { query: marker },
    });
    expect(response.ok()).toBeTruthy();
    const body = (await response.json()) as { messages: { ID: string }[] };
    return body.messages ?? [];
  };
  expect(await findMail()).toHaveLength(0);
  await page.goto("/");
  await search(page, "mushroom");
  await grid(page).getByText("Sola", { exact: true }).click();
  await fillEnquiry(page, email, message);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByRole("status")).toContainText("Thank you");
  await expect
    .poll(async () => (await findMail()).length, { timeout: 10000 })
    .toBe(1);
  const [match] = await findMail();
  const mail = await (
    await request.get(sales + "/message/" + encodeURIComponent(match.ID))
  ).json();
  expect(mail.Subject).toContain("#1 — Sola");
  expect(mail.To).toMatchObject([
    { Address: process.env.SALES_EMAIL ?? "sales@lumen.test" },
  ]);
  expect(mail.ReplyTo).toMatchObject([{ Address: email }]);
  expect(mail.Text).toContain("Sola Table Lamp (#1)");
  expect(mail.Text).toContain("Sam Lee");
  expect(mail.Text).toContain(message);
  expect(await findMail()).toHaveLength(1);
});

test("invalid input stays local and an outage preserves a retryable draft", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/api/enquiries", (route) =>
    route.fulfill({ status: ++calls === 1 ? 503 : 204 }),
  );
  await page.goto("/?product=4");
  await fillEnquiry(page, "invalid", "Keep me");
  const submit = page.getByRole("button", { name: "Send enquiry" });
  await submit.click();
  await expect(page.locator("input[type=email]:invalid")).toHaveCount(1);
  expect(calls).toBe(0);
  await page.getByLabel("Email", { exact: true }).fill("sample@example.org");
  await submit.click();
  await expect(page.getByRole("alert")).toContainText("confirm delivery");
  await expect(page.getByText(/Thank you/)).toHaveCount(0);
  await expect(
    page.getByLabel("Message (optional)", { exact: true }),
  ).toHaveValue("Keep me");
  await submit.click();
  await expect(page.getByRole("status")).toContainText("Thank you");
  expect(calls).toBe(2);
});

test("mobile room guide and saved lights survive navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Save Sola" }).click();
  await page.getByRole("button", { name: "Entrance hall" }).click();
  await page.getByRole("link", { name: "Discover Pearl" }).click();
  await expect(
    page.getByRole("heading", { name: "Pearl", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Saved lights (1)" }).click();
  await expect(names(page)).toHaveText(["Sola"]);
  await page.reload();
  await expect(names(page)).toHaveText(["Sola"]);
  await page.getByRole("button", { name: "Save Sola" }).click();
  await expect(page.getByText(/Select the heart/)).toBeVisible();
});
