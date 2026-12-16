import { expect, test, type Page } from "@playwright/test";

/** Scrolls at about the speed of a determined flick of the wheel, in pixels per second. */
const SPEED = 1600;
const ROUND_TRIPS = 3;
/** The agreed pass mark: at least 99% of frames arrive on time. */
const ON_TIME = 0.99;

test.describe.configure({ mode: "serial" });

for (const { name, url, cards, drawn } of [
  { name: "60 cards, drawn as needed", url: "/", cards: 60, drawn: 20 },
  // Everyone but Daniel. 50 is the most that is ever drawn at once, so this is the heavier case.
  {
    name: "50 cards, all drawn",
    url: "/?assignee=amara,hana,lucas,priya,tomas",
    cards: 50,
    drawn: 50,
  },
]) {
  test(`Backlog scrolls smoothly with ${name}`, async ({ page }) => {
    await page.goto(url);
    const list = page.locator('[data-list="backlog"]');
    await expect(list.getByRole("option").first()).toHaveAttribute("aria-setsize", String(cards));
    expect(await list.getByRole("option").count()).toBeLessThanOrEqual(drawn);
    await page.waitForTimeout(1_000);

    const distance = await list.evaluate((el) => el.scrollHeight - el.clientHeight);
    const gaps: number[] = [];
    for (let trip = 0; trip < ROUND_TRIPS; trip++) {
      gaps.push(...(await recordFrames(page, () => scroll(page, distance))));
      expect(await list.evaluate((el) => el.scrollTop)).toBeGreaterThan(distance - 2);
      gaps.push(...(await recordFrames(page, () => scroll(page, -distance))));
    }

    const sorted = gaps.toSorted((a, b) => a - b);
    const refresh = sorted[Math.floor(sorted.length / 2)]!;
    const late = gaps.filter((gap) => gap > refresh * 1.5).length;
    const onTime = 1 - late / gaps.length;
    const fps = 1000 / (gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length);
    console.log(
      `${name}: ${fps.toFixed(1)} fps, ${(onTime * 100).toFixed(2)}% of ${gaps.length} frames ` +
        `on time, slowest ${sorted.at(-1)!.toFixed(1)}ms, screen refreshes every ${refresh.toFixed(1)}ms`,
    );
    expect(onTime).toBeGreaterThanOrEqual(ON_TIME);
  });
}

/** Scrolls the Backlog with the mouse wheel at a steady speed. */
async function scroll(page: Page, distance: number) {
  const box = (await page.locator('[data-list="backlog"]').boundingBox())!;
  const session = await page.context().newCDPSession(page);
  await session.send("Input.synthesizeScrollGesture", {
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
    yDistance: -distance,
    speed: SPEED,
    gestureSourceType: "mouse",
  });
  await session.detach();
}

/** The time between frames, in milliseconds, while `action` runs. */
async function recordFrames(page: Page, action: () => Promise<void>): Promise<number[]> {
  const recording = await page.evaluateHandle(() => {
    const state = { times: [] as number[], isOn: true };
    const tick = (time: number) => {
      if (!state.isOn) return;
      state.times.push(time);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return state;
  });
  await action();
  const times = await recording.evaluate((state) => {
    state.isOn = false;
    return state.times;
  });
  return times.slice(1).map((time, index) => time - times[index]!);
}
