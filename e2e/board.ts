import { expect, test as base, type Locator, type Page } from "@playwright/test";

type ColumnName = "Backlog" | "In Progress" | "Review" | "Done";

/** Opens the board, and fails the test if the page logs an error or a warning. */
export const test = base.extend<{ board: Board }>({
  board: async ({ page }, provide) => {
    const problems = watchConsole(page);
    await provide(new Board(page));
    expect(problems, "messages in the console").toEqual([]);
  },
});

export { expect };

export function watchConsole(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  return problems;
}

export class Board {
  readonly drawer: Locator;
  readonly toast: Locator;
  /** Reads out what happens to a lifted card. */
  readonly announcement: Locator;

  constructor(readonly page: Page) {
    this.drawer = page.getByRole("dialog");
    this.toast = page.locator("[data-sonner-toast]");
    // Next and dnd-kit each add an empty one of their own, with a role.
    this.announcement = page.locator("main [aria-live=assertive]:not([role])");
  }

  async open(url = "/") {
    await this.page.goto(url);
    await expect(this.page.locator("[data-card]").first()).toBeVisible();
  }

  column(name: ColumnName): Locator {
    return this.page.getByRole("listbox", { name: new RegExp(`^${name} `) });
  }

  card(title: string): Locator {
    return this.page.getByRole("option", { name: title });
  }

  /** The titles in a column from top to bottom. Long columns only draw the nearby ones. */
  titles(column: ColumnName): Promise<string[]> {
    return this.column(column)
      .getByRole("option")
      .evaluateAll((cards) =>
        cards.map((card) => card.getAttribute("aria-label")!.split(", ")[0]!),
      );
  }

  async expectOrder(column: ColumnName, titles: string[]) {
    await expect
      .poll(async () => (await this.titles(column)).slice(0, titles.length))
      .toEqual(titles);
  }

  /** Picks a card up with the mouse and holds it so that its top left corner is at a point. */
  async dragTo(card: Locator, point: { x: number; y: number }) {
    const box = (await card.boundingBox())!;
    const grip = { x: 40, y: 30 };
    await this.page.mouse.move(box.x + grip.x, box.y + grip.y);
    await this.page.mouse.down();
    await this.page.mouse.move(box.x + grip.x + 8, box.y + grip.y + 8, { steps: 3 });
    await this.page.mouse.move(point.x + grip.x, point.y + grip.y, { steps: 15 });
  }

  /** Drags a card to the place that another card has now. */
  async dragOnto(card: Locator, target: Locator) {
    await this.dragTo(card, (await target.boundingBox())!);
    await expect(this.page.locator("[data-drop-slot]")).toBeVisible();
  }

  async drop() {
    await this.page.mouse.up();
    await expect(this.page.locator("[data-drag-overlay]")).toHaveCount(0);
  }

  async press(...keys: string[]) {
    for (const key of keys) await this.page.keyboard.press(key);
  }

  async failNextSave() {
    await this.page.getByRole("button", { name: "Fail next save" }).click();
  }

  retry(): Locator {
    return this.toast.getByRole("button", { name: "Retry" });
  }
}
