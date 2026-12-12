import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.goto(new URL("index.html", import.meta.url).href);
  const rows = page.locator("dl");
  const inputs = page.locator("input");
  assert.ok((await rows.innerText()).includes("320 g"));
  assert.equal(await rows.locator("dd").count(), 6);
  for (const field of await inputs.all())
    assert.ok(await field.evaluate((node) => node.labels.length));
  for (const [index, value] of [15, 16, 2].entries())
    await inputs.nth(index).fill(String(value));
  assert.ok((await rows.innerText()).includes("240 g"));
  await page.getByRole("button", { name: "Single cup", exact: true }).click();
  assert.deepEqual(
    await inputs.evaluateAll((nodes) => nodes.map((node) => node.value)),
    ["15", "16", "2"],
  );
  await page.getByRole("button", { name: "Bright", exact: true }).click();
  assert.deepEqual(
    await inputs.evaluateAll((nodes) => nodes.map((node) => node.value)),
    ["18", "18", "3"],
  );
  await page.getByRole("button", { name: "Rich", exact: true }).click();
  assert.deepEqual(
    await inputs.evaluateAll((nodes) => nodes.map((node) => node.value)),
    ["22", "14", "2"],
  );
  await page.getByRole("button", { name: "Carafe", exact: true }).click();
  assert.deepEqual(
    await inputs.evaluateAll((nodes) => nodes.map((node) => node.value)),
    ["45", "17", "2.5"],
  );
  await page.locator("#reset").click();
  assert.ok((await rows.innerText()).includes("320 g"));
  await page.setViewportSize({ width: 320, height: 640 });
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= 320),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
