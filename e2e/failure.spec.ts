import { expect, test } from "./board";

const QUOTES = "Let clients approve quotes online";

test("a failed save returns only that card, and Retry moves it again", async ({ board }) => {
  await board.open();
  const backlog = await board.titles("Backlog");
  const review = await board.titles("Review");
  const [done] = await board.titles("Done");

  await board.failNextSave();
  await board.dragOnto(board.card(QUOTES), board.card(review[0]!));
  await board.drop();
  await board.dragOnto(board.card(review[3]!), board.card(done!));
  await board.drop();

  await expect(board.toast).toContainText("The card is back in Backlog.");
  await board.expectOrder("Backlog", backlog.slice(0, 4));
  await board.expectOrder("Done", [review[3]!, done!]);

  await board.retry().click();
  await board.expectOrder("Review", [QUOTES, review[0]!]);
  await expect(board.toast).toHaveCount(0);
  await board.page.waitForTimeout(800); // longer than a save, so a second failure would show
  await board.expectOrder("Review", [QUOTES, review[0]!]);
});

test("changing the card again removes the old Retry", async ({ board }) => {
  await board.open();
  const card = board.card(QUOTES);
  await board.failNextSave();
  await card.focus();
  await board.press("Space", "ArrowRight", "Space");
  await expect(board.toast).toHaveCount(1);

  await card.focus();
  await board.press("Space", "ArrowRight", "ArrowRight", "Space");
  await expect(board.toast).toHaveCount(0);
  await expect.poll(() => board.titles("Review")).toContain(QUOTES);
});

test("the Retry message stays until it is used", async ({ board }) => {
  await board.page.clock.install();
  await board.open();
  await board.failNextSave();
  await board.card(QUOTES).focus();
  await board.press("Space", "ArrowRight", "Space");
  await board.page.clock.runFor(1_000);
  await expect(board.retry()).toBeVisible();

  await board.page.clock.runFor(10 * 60_000);
  await expect(board.retry()).toBeVisible();
});

test("focus goes back with the card, and along again with Retry", async ({ board }) => {
  await board.open();
  const card = board.card(QUOTES);
  await board.failNextSave();
  await card.focus();
  await board.press("Space", "ArrowRight", "Space");

  await expect(board.toast).toHaveCount(1);
  await expect(card).toBeFocused();
  await expect(card).toHaveAttribute("aria-setsize", "60");

  await board.press("Tab", "Tab");
  await expect(board.retry()).toBeFocused();
  await board.press("Enter");
  await expect(card).toBeFocused();
  await expect(card).toHaveAttribute("aria-setsize", "13");
});

test("a failed change in the drawer can be retried without leaving it", async ({ board }) => {
  await board.open();
  await board.failNextSave();
  await board.card(QUOTES).click();
  const subtask = board.drawer.getByRole("checkbox").first();

  await subtask.focus();
  await board.press("Space");
  await expect(subtask).toBeChecked();
  await expect(board.toast).toContainText("Your change was undone.");
  await expect(subtask).not.toBeChecked();

  await board.retry().focus();
  await board.press("Enter");
  await expect(subtask).toBeChecked();
  await expect(subtask).toBeFocused();
});
