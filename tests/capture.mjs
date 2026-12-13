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
const title = (s) =>
  p.getByRole("heading", { name: s, exact: true }).first().waitFor();
const go = async (path) => {
  await p.goto(base + path);
  await p.locator("main h1").first().waitFor();
  await p.evaluate(() => document.fonts.ready);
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
  industry = /Industry representative/;
async function shot(name, path, height = 1020, width = 1440) {
  await p.setViewportSize({ width, height });
  if (path !== null) await go(path);
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((i) => {
        i.loading = "eager";
        return i.decode();
      }),
    );
  });
  await p.waitForTimeout(240);
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    width,
  );
  await p.screenshot({
    path: "public/screenshots/" + name + ".png",
    style: ".toast{visibility:hidden}",
  });
  console.log("Captured", name);
}
try {
  for (const [file, route, h] of [
    ["home", "/", 960],
    ["marketplace", "/projects", 1000],
    ["project", "/projects/drive", 1160],
    ["industry", "/industries/c0", 1180],
    ["department", "/departments/d0", 1200],
    ["faculty", "/faculty/f0", 1160],
    ["student", "/students/s0", 1160],
    ["patents", "/patents", 1440],
  ])
    await shot(file, route, h);
  await shot("mobile-home", "/", 892, 390);
  await shot("mobile-student", "/students/s0", 950, 390);
  await sign(industry);
  await shot("create", "/create", 1020);
  await go("/projects/drive");
  await link("View recommended departments");
  await p
    .locator("#recommendations")
    .evaluate((e) => e.scrollIntoView({ block: "start" }));
  const boxes = p.locator(".matches input[type=checkbox]");
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await shot("matching", null, 980);
  await click(/Compare \(2/);
  await title("Compare departments");
  await shot("comparison", null, 1080);
  await p.keyboard.press("Escape");
  await shot("assignment", "/requests/r10", 1010);
  await shot("mobile-tracker", "/requests/r0", 940, 390);
  await sign(faculty);
  await shot("collaboration", "/requests/r3", 1080);
  await shot("inquiry", "/commercial/q0", 980);
  await go("/assignments/irrigation");
  await p.getByRole("checkbox", { name: /Areeba/ }).check();
  await p.getByRole("checkbox", { name: /Umar/ }).check();
  await shot("team", null, 1020);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
