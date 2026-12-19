import { expect, test } from "./board";

test("the first Esc cancels a title edit and the second closes the drawer", async ({ board }) => {
  await board.open();
  const [title] = await board.titles("Review");
  const card = board.card(title!);
  await card.focus();
  await board.press("Enter");

  await board.drawer.getByRole("button", { name: "Edit title" }).click();
  await board.drawer.getByRole("textbox", { name: "Title" }).fill("Not this");
  await board.press("Escape");
  // Longer than the closing animation, during which the title would still be on screen.
  await board.page.waitForTimeout(500);
  await expect(board.drawer.getByRole("heading", { name: title })).toBeVisible();
  await expect(board.drawer.getByRole("button", { name: "Edit title" })).toBeFocused();

  await board.press("Escape");
  await expect(board.drawer).toHaveCount(0);
  await expect(board.page).toHaveURL("/");
  await expect(card).toBeFocused();
});

test("Enter saves a new title on the card and in its timeline", async ({ board }) => {
  await board.open();
  const [title] = await board.titles("Review");
  await board.card(title!).click();
  await board.drawer.getByRole("button", { name: "Edit title" }).click();
  await board.drawer.getByRole("textbox", { name: "Title" }).fill("A better title");
  await board.press("Enter");

  await expect(board.drawer).toContainText(`You renamed this from “${title}” to “A better title”`);
  await board.press("Escape");
  await expect(board.card("A better title")).toBeFocused();
});

test("Tab stays inside the drawer", async ({ board }) => {
  await board.open("/?task=KAN-36");
  const first = board.drawer.getByRole("button", { name: "Copy link" });
  await board.press("Tab");
  await expect(first).toBeFocused();
  await board.press("Shift+Tab");
  await expect(board.drawer.getByRole("checkbox").last()).toBeFocused();
  await board.press("Tab");
  await expect(first).toBeFocused();
});

test("closing leaves no extra history, even when Esc is pressed repeatedly", async ({ board }) => {
  await board.page.goto("/icon.svg");
  await board.open();
  const [title] = await board.titles("Review");
  await board.card(title!).click();
  await expect(board.page).toHaveURL(/task=/);
  await board.press("Escape", "Escape", "Escape");
  await expect(board.drawer).toHaveCount(0);
  await expect(board.page).toHaveURL("/");

  await board.page.goBack();
  await expect(board.page).toHaveURL("/icon.svg");
});
