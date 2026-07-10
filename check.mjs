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
} finally {
  await browser.close();
}
