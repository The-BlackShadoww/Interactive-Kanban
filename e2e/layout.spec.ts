import { expect, test } from "./board";

for (const { name, width, column } of [
  { name: "desktop: four equal columns", width: 1440, column: 343 },
  { name: "tablet: 320px columns", width: 900, column: 320 },
  { name: "phone: columns of 85% of the window", width: 390, column: 331.5 },
]) {
  test(`${name}, and only the columns scroll`, async ({ board }) => {
    await board.page.setViewportSize({ width, height: 800 });
    await board.open();
    const widths = await board.page
      .locator("[data-list]")
      .evaluateAll((lists) =>
        lists.map((list) => list.parentElement!.getBoundingClientRect().width),
      );
    expect(widths).toEqual([column, column, column, column]);

    const overflow = await board.page.evaluate(() => {
      const { scrollWidth, scrollHeight } = document.documentElement;
      return [scrollWidth - innerWidth, scrollHeight - innerHeight];
    });
    expect(overflow).toEqual([0, 0]);
  });
}

test("cards are 124px high and grow with the browser's font size", async ({ board }) => {
  const tops = () =>
    board
      .column("Review")
      .getByRole("option")
      .evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().top));

  await board.open();
  const card = board.page.getByRole("option").first();
  expect((await card.boundingBox())!.height).toBe(124);

  // The same as choosing "Very large" in the browser's settings.
  await board.page.addInitScript(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(":root { font-size: 24px }");
    document.adoptedStyleSheets = [sheet];
  });
  await board.page.reload();
  await expect(card).toBeVisible();
  expect((await card.boundingBox())!.height).toBe(186);
  const [first, second] = await tops();
  expect(second! - first!).toBe(194);
});

test("a window too short for two cards scrolls as a page", async ({ board }) => {
  await board.page.setViewportSize({ width: 740, height: 340 });
  await board.open();
  const room = await board.page
    .locator("[data-list]")
    .first()
    .evaluate((list) => list.clientHeight);
  expect(room).toBeGreaterThanOrEqual(2 * 124 + 8);
  expect(await board.page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(
    340,
  );
});
