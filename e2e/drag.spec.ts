import { expect, test } from "./board";

const QUOTES = "Let clients approve quotes online";

test("a card lands in the gap that opens for it", async ({ board }) => {
  await board.open();
  const [first, second, third] = await board.titles("Review");

  await board.dragOnto(board.card(QUOTES), board.card(second!));
  await board.drop();

  await board.expectOrder("Review", [first!, QUOTES, second!, third!]);
  await expect(board.page.getByRole("heading", { name: "Backlog 59 cards" })).toBeVisible();
  await expect(board.page.getByRole("heading", { name: "Review 9 cards" })).toBeVisible();
});

test("cards can be put in a different order within a column", async ({ board }) => {
  await board.open();
  const [a, b, c, d] = await board.titles("In Progress");

  await board.dragOnto(board.card(a!), board.card(c!));
  await board.drop();
  await board.expectOrder("In Progress", [b!, c!, a!, d!]);

  await board.dragOnto(board.card(d!), board.card(b!));
  await board.drop();
  await board.expectOrder("In Progress", [d!, b!, c!, a!]);
});

test("a long column scrolls along while a card is held at its edge", async ({ board }) => {
  await board.open();
  const list = board.page.locator('[data-list="backlog"]');
  const { x, y, height } = (await list.boundingBox())!;

  await board.dragTo(board.card(QUOTES), { x: x + 8, y: y + height - 40 });
  await expect
    .poll(() => list.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop), {
      timeout: 20_000,
    })
    .toBeLessThan(2);
  await board.drop();

  await expect.poll(async () => (await board.titles("Backlog")).at(-1)).toBe(QUOTES);
  await expect(board.card(QUOTES)).toHaveAttribute("aria-posinset", "60");
});

test("Esc puts a dragged card back", async ({ board }) => {
  await board.open();
  const before = await board.titles("Review");

  await board.dragOnto(board.card(before[0]!), board.card(before[2]!));
  await board.press("Escape");
  await board.page.mouse.up();

  await board.expectOrder("Review", before);
  await expect(board.drawer).toHaveCount(0);
});

test("with filters on, a card lands right after the visible card above it", async ({ board }) => {
  await board.open("/?priority=urgent");
  const [moving] = await board.titles("Backlog");
  const [visible] = await board.titles("Review");
  const { x, y } = (await board.card(visible!).boundingBox())!;

  await board.dragTo(board.card(moving!), { x, y: y + 300 });
  await board.drop();
  await board.page.getByRole("button", { name: "Clear all" }).click();

  await expect
    .poll(async () => {
      const titles = await board.titles("Review");
      return titles.indexOf(moving!) - titles.indexOf(visible!);
    })
    .toBe(1);
});

test("dropping a card in Done adds its points to this week", async ({ board }) => {
  await board.open();
  const week = (name: string) => board.page.getByRole("row", { name }).getByRole("cell");
  const thisWeek = week("This week so far");
  const average = await week("Average of the 5 finished weeks").innerText();
  const before = Number(await thisWeek.innerText());

  const [top] = await board.titles("Done");
  await board.dragOnto(board.card(QUOTES), board.card(top!));
  await board.drop();

  await expect(thisWeek).toHaveText(String(before + 5));
  await expect(week("Average of the 5 finished weeks")).toHaveText(average);
});
