import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
const origin = process.env.BASE_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH ||
    (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
});
const context = await browser.newContext({ reducedMotion: "reduce" });
const p = await context.newPage();
p.setDefaultTimeout(5500);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url() + " " + r.status());
});
const paths = new Set(["/"]);
const btn = (name) => p.getByRole("button", { name });
const goto = async (path) => {
  const response = await p.goto(origin + path);
  assert.equal(response.status(), 200, path);
  await p.locator("main h1").waitFor();
  await p.evaluate(() => document.fonts.ready);
};
const audit = async () => {
  const result = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  for (const v of result.violations)
    errors.push([p.url(), v.id, v.nodes.slice(0, 3).map((n) => n.target)]);
};
const layout = async (width) => {
  await p.setViewportSize({ width, height: 880 });
  const overflow = await p.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  if (overflow > 0)
    errors.push(p.url() + " at " + width + " overflow " + overflow);
};
p.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
const scan = async (path, axe = false) => {
  await goto(path);
  for (const width of [
    320, 375, 390, 560, 768, 820, 920, 1024, 1081, 1280, 1440,
  ]) {
    await layout(width);
    if (axe && (width === 390 || width === 1440)) await audit();
  }
  for (const href of await p
    .locator("a[href^='/']")
    .evaluateAll((links) =>
      links.map((link) => link.getAttribute("href").split("#")[0]),
    ))
    paths.add(href);
  console.log("Checked", path, JSON.stringify(errors.slice(-3)));
};
try {
  await scan("/", true);
  await btn("Next illustration").focus();
  await p.keyboard.press("Enter");
  await btn(/Motor controller PCB/).click();
  await p.waitForURL("**/projects/motor");
  await p
    .getByRole("heading", { name: /motor controller PCB/ })
    .first()
    .waitFor();
  await goto("/");
  await btn("Previous illustration").click();
  await btn(/Robotic sorting arm/).waitFor();
  await btn("Students").click();
  await p.getByText("Meet your department").waitFor();
  await p.getByRole("link", { name: "Sign in", exact: true }).first().click();
  await p.waitForURL("**/login");
  await scan("/guide");
  await scan("/screenshots");
  await scan("/login", true);
  await scan("/projects", true);
  await p.getByLabel("Status", { exact: true }).selectOption("Open");
  await p.getByLabel("Location", { exact: true }).selectOption("Lahore");
  await p.getByRole("searchbox").fill("gearbox");
  assert.equal(await p.locator("article").count(), 1);
  await btn("Clear filters").click();
  assert.equal(await p.locator("article").count(), 14);
  for (const path of [
    "/departments/d0",
    "/industries/c0",
    "/students/s0",
    "/faculty/f0",
    "/patents",
    "/projects/drive",
    "/departments",
    "/industries",
    "/faculty",
  ])
    await scan(path, ["/departments/d0", "/students/s0"].includes(path));
  for (const [role, additional] of [
    [
      /Industry representative/,
      [
        "/create",
        "/projects/drive",
        "/requests",
        "/requests/r0",
        "/requests/r10",
        "/commercial",
        "/commercial/q1",
        "/patents/pat0",
        "/saved",
        "/assignments",
        "/notifications",
      ],
    ],
    [
      /Faculty member/,
      [
        "/students",
        "/interests",
        "/requests/r1",
        "/requests/r3",
        "/commercial/q0",
        "/assignments/fixture",
        "/departments/d0",
      ],
    ],
    [/Student Areeba/, ["/mine", "/students/s0", "/experiences"]],
    [/Administrator/, ["/requests", "/projects", "/assignments", "/students"]],
  ]) {
    await goto("/login");
    await btn(role).click();
    await btn("Sign in").click();
    await p.waitForURL("**/dashboard");
    await scan("/dashboard", true);
    await btn("Collapse sidebar").click();
    await btn("Expand sidebar").click();
    await p.getByRole("link", { name: /Notifications/ }).click();
    await p.waitForURL("**/notifications");
    await btn("Search workspace").click();
    const field = p.getByRole("searchbox");
    await field.waitFor();
    assert.equal(
      await field.evaluate((el) => document.activeElement === el),
      true,
    );
    await field.fill("unknown-search");
    await p.getByText(/No results/).waitFor();
    await field.fill("predictive");
    await p
      .getByRole("dialog")
      .getByRole("link", { name: /Predictive maintenance/ })
      .first()
      .click();
    await p.waitForURL("**/projects/bearing");
    for (const path of additional)
      await scan(
        path,
        [
          "/requests/r3",
          "/commercial/q0",
          "/projects/drive",
          "/patents/pat0",
        ].includes(path),
      );
    await layout(390);
    await btn("Open sidebar").click();
    await p
      .getByRole("dialog")
      .getByRole("link", { name: "Dashboard" })
      .click();
    await p.waitForURL("**/dashboard");
    await btn("Profile menu").click();
    await p.getByRole("menuitem", { name: "Log out" }).click();
    await p.waitForURL("**/login");
  }
  await goto("/");
  await btn("Open navigation").click();
  await p
    .getByRole("dialog")
    .getByRole("link", { name: "Departments" })
    .click();
  await p.waitForURL("**/departments");
  for (const path of paths) {
    const res = await p.request.get(origin + path);
    assert.equal(res.status(), 200, path);
    if (path.endsWith(".png")) {
      assert.equal(res.headers()["content-type"], "image/png");
      assert.ok((await res.body()).length > 10000, path);
    } else if (path === "/DEMO_GUIDE.md") {
      assert.ok((await res.text()).includes("# SYNAPSE presentation guide"));
    } else assert.ok((await res.text()).includes("<main"), path);
  }
  console.log("Checked " + paths.size + " linked routes");
  assert.deepEqual(errors, []);
  console.log("Smoke checks passed");
} finally {
  await browser.close();
}
