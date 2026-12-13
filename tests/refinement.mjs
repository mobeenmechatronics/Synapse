import { chromium } from "playwright";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH ||
    (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1580 },
  reducedMotion: "reduce",
});
const p = await context.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (e) => {
  if (e.type() === "error") errors.push(e.text().slice(0, 250));
});
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.status() + " " + r.url());
});
const base = process.env.BASE_URL || "http://127.0.0.1:3000";
p.setDefaultTimeout(9000);
const btn = (name) =>
  p.getByRole("button", { name, exact: typeof name === "string" });
const click = (name) => btn(name).first().click();
const link = (name) =>
  p
    .getByRole("link", { name, exact: typeof name === "string" })
    .first()
    .click();
const field = (s) => p.getByLabel(s).first();
const title = (s) =>
  p.getByRole("heading", { name: s, exact: true }).first().waitFor();
const contains = (s) =>
  p.getByText(s, { exact: false }).filter({ visible: true }).first().waitFor();
const go = async (path) => {
  await p.goto(base + path);
  await p.locator("main h1").first().waitFor();
  await p.evaluate(() => document.fonts.ready);
};
const confirm = async (label) => {
  await click(label);
  await p
    .getByRole("dialog")
    .getByRole("button", { name: "Confirm", exact: true })
    .click();
};
const url = (path) => p.waitForURL("**" + path);
async function sign(role) {
  if (await btn(/Profile menu/).count()) {
    await click(/Profile menu/);
    await p.getByRole("menuitem", { name: "Log out" }).click();
    await url("/login");
  } else await go("/login");
  await click(role);
  await click("Sign in");
  await url("/dashboard");
  await btn(/Profile menu/).waitFor();
}
const faculty = /Faculty member/,
  industry = /Industry representative/,
  student = /Student Areeba/,
  admin = /Administrator/;
const desktop = async () => p.setViewportSize({ width: 1280, height: 830 });
async function inspect() {
  for (const width of [1440, 1280, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 900 });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
      p.url() + " overflow at " + width,
    );
  }
  await desktop();
}
try {
  await desktop();
  await go("/projects/drive");
  await link("Sign in to collaborate");
  await click(industry);
  await click("Sign in");
  await url("/projects/drive");
  await contains("View recommended departments");

  await go("/create");
  await click("Manual");
  for (const [l, v] of Object.entries({
    "Project title": "Production test jig for two shaft diameters",
    "Plain-language": "Inspect shafts before assembly.",
    "Technical problem": "Changeovers require manual alignment.",
    "Engineering objectives": "Compare locating surfaces.",
    "Expected deliverables": "CAD models and bench inspection results",
    "Expected duration": "5",
  }))
    await field(l).fill(v);
  for (const [l, v] of [
    ["Engineering domains", "Manufacturing"],
    ["Required skills", "Metrology"],
  ]) {
    await field(l).fill(v);
    await field(l).press("Enter");
  }
  await click("Preview project");
  await click("Keep editing");
  await click("Preview project");
  await click("Publish project");
  await title("Production test jig for two shaft diameters");
  await go("/projects/drive");
  await link("View recommended departments");
  const picks = p.locator("#recommendations input[type=checkbox]");
  await picks.nth(0).check();
  await picks.nth(1).check();
  await picks.nth(2).check();
  assert.ok(await picks.nth(3).isDisabled());
  await click(/Compare \(3/);
  await title("Compare departments");
  assert.equal(await p.locator(".comparison tr:first-child td").count(), 3);
  await inspect();
  await p.keyboard.press("Escape");
  await click("Clear selection");
  await go("/departments/d0");
  await click("Save");
  await p.getByLabel("Your open project").selectOption("drive");
  await click("Send collaboration request");
  await p.keyboard.press("Escape");
  await go("/patents/pat0");
  await click("Save");
  await click(/Profile menu/);
  await p.getByRole("menuitem", { name: "Saved opportunities" }).click();
  await title("Saved opportunities");
  await p.reload();
  await contains("2 saved");
  await link(/Self-centering collet/);
  await click("Express commercial interest");
  assert.ok(await btn("Send inquiry").isDisabled());
  await field("Intended application").fill(
    "Compare tube distortion in our press.",
  );
  await click("Send inquiry");
  await url("/commercial");
  await link(/Self-centering collet/);
  await contains("Compare tube distortion");
  await inspect();
  const detail = new URL(p.url()).pathname;
  await go("/patents/pat0");
  assert.equal(await btn("Express commercial interest").count(), 0);
  await sign(student);
  await go(detail);
  await title("Page unavailable");
  await go("/projects/drive");
  await click("Save");
  await go("/saved");
  await contains("1 saved");
  await click("Saved");
  await contains("0 saved");
  await sign(faculty);
  await go("/saved");
  await contains("0 saved");
  await go("/notifications");
  await link(/expressed interest in Self-centering/);
  await url(detail);
  await inspect();
  await field("Response").fill("Please share fixture geometry.");
  await confirm("Acknowledge");
  await contains("Under Discussion");
  await p.reload();
  await field("Response").fill("Arrange a trial in our workshop.");
  await confirm("Accept for discussion");
  await contains("Accepted for Further Discussion");
  await sign(industry);
  await go("/notifications");
  await link(/Accepted for Further Discussion/);
  await contains("Arrange a trial");
  await sign(admin);
  await go(detail);
  await contains("Arrange a trial");
  assert.equal(await btn("Withdraw inquiry").count(), 0);
  await go("/dashboard");
  await confirm("Reset demo data");
  await go("/commercial");
  await contains("Delta Gauge Works");
  assert.equal(await p.locator("main .line-item").count(), 2);
  assert.deepEqual(errors, []);
  console.log(
    "Manual publication, three-way comparison, invitation, saved items, account isolation, commercial response, notifications, reset and five widths passed.",
  );
} catch (error) {
  console.error(p.url(), (await p.locator("body").innerText()).slice(-700));
  throw error;
} finally {
  await browser.close();
}
