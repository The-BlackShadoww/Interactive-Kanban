import { Board, expect, test, watchConsole } from "./board";

test("a copied link shows the same cards and the same open card", async ({ board, browser }) => {
  await board.open();
  await board.page.getByRole("searchbox").fill("invoice");
  await board.page.getByRole("button", { name: "Priya Nair" }).click();
  await board.page.getByRole("button", { name: "Amara Okafor" }).click();
  await expect(board.page).toHaveURL("/?q=invoice&assignee=amara,priya");
  const backlog = await board.titles("Backlog");
  await board.card(backlog[0]!).click();
  await expect(board.drawer).toBeVisible();
  await expect(board.page).toHaveURL(/&task=KAN-\d+$/);

  const visitor = await browser.newContext();
  const theirs = new Board(await visitor.newPage());
  const problems = watchConsole(theirs.page);
  await theirs.open(board.page.url());
  await expect(theirs.drawer).toHaveAccessibleName(backlog[0]!);

  await theirs.press("Escape");
  await expect(theirs.drawer).toHaveCount(0);
  await expect(theirs.page.getByRole("searchbox")).toHaveValue("invoice");
  expect(await theirs.titles("Backlog")).toEqual(backlog);
  expect(problems).toEqual([]);
  await visitor.close();
});

test("Copy link copies the filters and the open card", async ({ board, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await board.open("/?priority=high");
  const [title] = await board.titles("Review");
  await board.card(title!).click();
  await expect(board.page).toHaveURL(/\?priority=high&task=KAN-\d+$/);

  await board.drawer.getByRole("button", { name: "Copy link" }).click();
  await expect(board.drawer.getByRole("status")).toHaveText("Link copied");
  expect(await board.page.evaluate(() => navigator.clipboard.readText())).toBe(board.page.url());
  await expect(board.drawer.getByRole("status")).toBeEmpty();
});

test("Copy link says so when the browser refuses", async ({ board }) => {
  await board.page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("refused"));
  });
  await board.open();
  const [title] = await board.titles("Review");
  await board.card(title!).click();

  await board.drawer.getByRole("button", { name: "Copy link" }).click();
  await expect(board.toast).toContainText("Couldn’t copy the link");
  await expect(board.drawer.getByRole("status")).toBeEmpty();
});

test("filters are in the URL and nowhere else", async ({ board }) => {
  await board.open("/?priority=high,urgent");
  await expect(board.page.getByRole("button", { name: "High", pressed: true })).toBeVisible();
  expect(await board.page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);

  await board.page.goto("/");
  await expect(board.page.getByRole("button", { pressed: true })).toHaveCount(0);
});

test("Clear all shows every card again", async ({ board }) => {
  await board.page.goto("/?q=zebra&priority=low");
  await expect(board.page.getByRole("heading", { name: "No cards match" })).toBeVisible();

  await board.page.getByRole("button", { name: "Clear all filters" }).click();
  await expect(board.page.getByRole("heading", { name: "Backlog 60 cards" })).toBeVisible();
  await expect(board.page).toHaveURL("/");
  await expect(board.page.getByRole("searchbox")).toBeFocused();
});

test("a link to an unknown card opens the board and says so", async ({ board }) => {
  await board.open("/?task=KAN-999&priority=low");
  await expect(board.toast).toContainText("There is no card called “KAN-999”");
  await expect(board.page).toHaveURL("/?priority=low");
  await expect(board.drawer).toHaveCount(0);
});

test("Back closes the card and Forward opens it", async ({ board }) => {
  await board.open();
  const [title] = await board.titles("Review");
  await board.card(title!).click();
  await expect(board.page).toHaveURL(/task=/);

  await board.page.goBack();
  await expect(board.drawer).toHaveCount(0);
  await board.page.goForward();
  await expect(board.drawer).toBeVisible();
});
