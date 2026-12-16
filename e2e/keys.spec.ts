import { expect, test } from "./board";

test("the board is one Tab stop, and the arrow keys move from there", async ({ board }) => {
  await board.open();
  const backlog = await board.titles("Backlog");
  const inProgress = await board.titles("In Progress");

  await board.page.getByRole("button", { name: "Urgent" }).focus();
  await board.press("Tab");
  await expect(board.card(backlog[0]!)).toBeFocused();

  await board.press("ArrowDown", "ArrowDown");
  await expect(board.card(backlog[2]!)).toBeFocused();
  await board.press("ArrowRight");
  await expect(board.card(inProgress[2]!)).toBeFocused();

  await board.press("Tab");
  await expect(board.page.locator("[data-card]:focus")).toHaveCount(0);
  await board.press("Shift+Tab");
  await expect(board.card(inProgress[2]!)).toBeFocused();
});

test("End reaches a card that was not drawn before", async ({ board }) => {
  await board.open();
  await board.page.getByRole("option").first().focus();
  await board.press("End");

  const focused = board.page.locator("[data-card]:focus");
  await expect(focused).toHaveAttribute("aria-posinset", "60");
  await expect(focused).toBeInViewport({ ratio: 0.99 });
});

test("Space lifts a card, the arrows carry it and Space drops it", async ({ board }) => {
  await board.open();
  const [, title] = await board.titles("Backlog");
  const [first, second] = await board.titles("Review");
  const card = board.card(title!);

  await card.focus();
  await board.press("Space");
  await expect(board.announcement).toContainText(
    `Picked up “${title}”. Backlog, position 2 of 60.`,
  );

  await board.press("ArrowRight", "ArrowRight");
  await expect(board.announcement).toHaveText("Review, position 2 of 9.");
  await expect(card).toBeFocused();

  await board.press("Space");
  await expect(board.announcement).toHaveText(`Dropped “${title}”. Review, position 2 of 9.`);
  await board.expectOrder("Review", [first!, title!, second!]);
  await expect(card).toBeFocused();
});

test("Esc puts a lifted card back, and focus stays on it", async ({ board }) => {
  await board.open();
  const before = await board.titles("Review");
  const card = board.card(before[1]!);

  await card.focus();
  await board.press("Space", "ArrowRight", "ArrowDown", "Escape");

  await board.expectOrder("Review", before);
  await expect(card).toBeFocused();
  await expect(board.announcement).toContainText("Move cancelled.");
});

test("a lifted card goes back when focus leaves the board", async ({ board }) => {
  await board.open();
  const before = await board.titles("Review");
  await board.card(before[0]!).focus();
  await board.press("Space", "ArrowLeft", "Tab");
  await board.expectOrder("Review", before);
});
