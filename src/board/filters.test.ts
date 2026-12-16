import { createLoader, createSerializer } from "nuqs";
import { describe, expect, it } from "vitest";
import { filterParams, filterTasks, hasFilters, toggleOption, type Filters } from "./filters";
import type { AssigneeId, Priority, Task } from "./types";

const none: Filters = { q: "", assignee: [], priority: [] };

function card(
  id: string,
  assignee: AssigneeId,
  priority: Priority,
  title: string,
  description = "",
): Task {
  return {
    id,
    title,
    description,
    priority,
    assignee,
    points: 1,
    subtasks: [],
    activity: [],
    rank: id,
    column: "backlog",
    completedAt: null,
  };
}

const tasks = [
  card("KAN-1", "amara", "high", "Late invoice reminder", "Send an email after 14 days"),
  card("KAN-2", "amara", "low", "Invoice template"),
  card("KAN-3", "priya", "urgent", "Email bounces", "Invoices to José never arrive"),
  card("KAN-12", "tomas", "high", "Password reset"),
];

const find = (filters: Partial<Filters>) =>
  filterTasks(tasks, { ...none, ...filters }).map((task) => task.id);

describe("filterTasks", () => {
  it("shows everything without filters", () => {
    expect(find({})).toEqual(["KAN-1", "KAN-2", "KAN-3", "KAN-12"]);
  });

  it("matches any of the chosen options within one filter", () => {
    expect(find({ assignee: ["amara", "tomas"] })).toEqual(["KAN-1", "KAN-2", "KAN-12"]);
    expect(find({ priority: ["low", "urgent"] })).toEqual(["KAN-2", "KAN-3"]);
  });

  it("needs a match in every filter that is in use", () => {
    expect(find({ assignee: ["amara", "priya"], priority: ["high", "urgent"] })).toEqual([
      "KAN-1",
      "KAN-3",
    ]);
    expect(find({ assignee: ["amara"], priority: ["high"], q: "template" })).toEqual([]);
  });

  it.each([
    ["title", "password", ["KAN-12"]],
    ["description", "14 days", ["KAN-1"]],
    ["ID", "kan-3", ["KAN-3"]],
    ["all words in any order, across fields", "email invoice", ["KAN-1", "KAN-3"]],
    ["upper case and extra spaces", "  INVOICE   Template ", ["KAN-2"]],
    ["text without its accents", "jose", ["KAN-3"]],
    ["text with its accents", "José", ["KAN-3"]],
    ["only spaces", "   ", ["KAN-1", "KAN-2", "KAN-3", "KAN-12"]],
    ["characters that are special in patterns", ".*(", []],
  ])("searches by %s", (_, q, expected) => {
    expect(find({ q })).toEqual(expected);
  });
});

describe("hasFilters", () => {
  it("ignores a search box that only contains spaces", () => {
    expect(hasFilters(none)).toBe(false);
    expect(hasFilters({ ...none, q: "  " })).toBe(false);
    expect(hasFilters({ ...none, q: "a" })).toBe(true);
    expect(hasFilters({ ...none, priority: ["low"] })).toBe(true);
  });
});

describe("toggleOption", () => {
  const options = ["a", "b", "c"];

  it("adds and removes, always in the same order", () => {
    expect(toggleOption(options, ["c"], "a")).toEqual(["a", "c"]);
    expect(toggleOption(options, ["a", "c"], "c")).toEqual(["a"]);
    expect(toggleOption(options, ["a"], "a")).toEqual([]);
  });
});

describe("the URL", () => {
  const read = createLoader(filterParams);
  const write = createSerializer(filterParams);

  it("survives a round trip", () => {
    const filters = {
      q: "late & unpaid?",
      assignee: ["amara", "priya"] as AssigneeId[],
      priority: ["high", "urgent"] as Priority[],
    };
    const url = write(filters);
    expect(url).toContain("assignee=amara,priya&priority=high,urgent");
    expect(read(url)).toEqual(filters);
  });

  it("is empty when nothing is filtered", () => {
    expect(write({ q: "", assignee: [], priority: [] })).toBe("");
  });

  it("ignores values it does not know", () => {
    expect(read("?assignee=amara,nobody&priority=HIGH,low&other=1")).toEqual({
      q: "",
      assignee: ["amara"],
      priority: ["low"],
    });
  });
});
