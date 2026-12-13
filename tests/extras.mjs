import { chromium } from "playwright";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH ||
    (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
});
const c = await browser.newContext({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const p = await c.newPage(),
  errors = [];
p.setDefaultTimeout(8500);
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
const origin = process.env.BASE_URL || "http://127.0.0.1:3000";
const go = async (path) => {
  await p.goto(origin + path);
  await p.locator("main h1").first().waitFor();
};
const click = (name) =>
  p
    .getByRole("button", { name, exact: typeof name === "string" })
    .first()
    .click();
const label = (name) => p.getByLabel(name).first();
const see = (s) =>
  p.getByText(s, { exact: false }).filter({ visible: true }).first().waitFor();
const signup = async (role) => {
  await click(role);
  await click("Sign in");
  await p.waitForURL("**/dashboard");
};
const exit = async () => {
  await click(/Profile menu/);
  await p.getByRole("menuitem", { name: "Log out" }).click();
  await p.waitForURL("**/login");
};
try {
  await go("/screenshots");
  await p.evaluate(async () => {
    const images = [...document.images];
    await Promise.all(
      images.map((e) => {
        e.loading = "eager";
        return e.decode();
      }),
    );
  });
  assert.equal(await p.locator("img").count(), 18);
  await p.evaluate(() =>
    localStorage.setItem("synapse.browser.v2", "{bad data"),
  );
  await go("/login");
  await see("fresh demo");
  await label("Email address").fill("invalid@example.org");
  await label(/^Password/).fill("invalid");
  await click("Show password");
  await click("Sign in");
  await see("Check your email");
  await signup(/Industry representative/);
  await go("/create");
  await click("Guided");
  await label("What process").fill("CNC sensor for machine temperature");
  await label("What is currently").fill("Sensor readings drift.");
  await click("Generate editable brief");
  assert.equal(
    await label("Engineering objectives").inputValue(),
    "Requires clarification",
  );
  await click("Save draft");
  await see("Continue draft");
  const draft = p.url();
  await p.reload();
  await see("Continue draft");
  await exit();
  await p.goto(draft);
  await see("Page unavailable");
  await go("/login");
  await signup(/Industry representative/);
  await p.goto(draft);
  await p.getByRole("link", { name: "Continue draft" }).click();
  await label("Expected duration").fill("7");
  await label("Engineering objectives").fill(
    "Verify data against a reference thermometer.",
  );
  await label("Expected deliverables").fill("Calibration table");
  await click("Preview project");
  await click("Publish project");
  await see("View recommended departments");
  await p.getByRole("link", { name: "Edit project" }).click();
  await label("Project title").fill("Calibration of CNC temperature sensors");
  await click("Preview project");
  await click("Publish changes");
  await see("Calibration of CNC temperature sensors");
  await go("/notifications");
  await click("Mark all as read");
  await p.reload();
  await see("0 unread");
  await click("Mark unread");
  await see("1 unread");
  await exit();
  await signup(/Faculty member/);
  await go("/departments/d0");
  await click("Edit department");
  await label("Available student teams").fill("5");
  await label("Laboratory name").fill("Precision CAD studio");
  await p.getByRole("checkbox", { name: "Areeba Khan" }).uncheck();
  await click("Save changes");
  await see("Precision CAD studio");
  await click("Research");
  await click("Add listing");
  await label("Title").fill("Flexure stage tooling");
  await label("Technology description").fill("A low-friction flexure table");
  await label("Inventor").fill("Machining lab");
  await label("Engineering domain").selectOption("Manufacturing");
  await label("Problem addressed").fill("Position drift");
  await label("Industrial applications").fill("Precision metrology");
  await click("Save listing");
  await see("Flexure stage tooling");
  await go("/patents");
  await p.getByRole("searchbox").fill("flexure");
  await see("Flexure stage tooling");
  await exit();
  await go("/students/s0");
  await see("Page unavailable");
  await go("/login");
  await signup(/Student Areeba/);
  await go("/students/s0");
  await see("Areeba Khan");
  await go("/projects");
  await click(/Filters/);
  await label("Duration").selectOption("7 months");
  await see("1 project");
  assert.deepEqual(errors, []);
  console.log(
    "Mobile workflows, gallery, storage recovery, credentials, private drafts, guided brief, edit and publish, read states, department updates, research listing and featured visibility passed",
  );
} catch (e) {
  console.log(
    p.url(),
    (await p.locator("body").innerText()).slice(-1000),
    errors,
  );
  throw e;
} finally {
  await browser.close();
}
