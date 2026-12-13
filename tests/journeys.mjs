import { chromium } from "playwright";
import { existsSync, mkdirSync } from "node:fs";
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
const shot = async (name) => {
  if (process.env.CAPTURE) {
    mkdirSync(process.env.CAPTURE, { recursive: true });
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.screenshot({
      path: process.env.CAPTURE + "/" + name + ".png",
      style: ".toast{display:none}",
    });
  }
};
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
const name = "Drive shaft alignment fixture";
async function request() {
  await go("/requests");
  await link(new RegExp(name));
  await title("Original request");
}
async function agree() {
  await confirm("Confirm scope");
  await confirm("Acknowledge NDA/IP");
}
const checkNo = async (re) => assert.equal(await btn(re).count(), 0);
const edit = async (path, label, content, button = "Edit profile") => {
  await go(path);
  await click(button);
  await field(label).fill(content);
  await click("Save changes");
  await contains(content);
  await p.reload();
  await contains(content);
};
try {
  for (const [path, file] of [
    ["/projects", "marketplace"],
    ["/students/s0", "student"],
    ["/departments/d0", "department"],
    ["/industries/c0", "industry"],
  ]) {
    await go(path);
    await shot(file);
  }
  await go("/students/s5");
  await title("Page unavailable");
  await go("/create");
  await title("Sign in to SYNAPSE");
  await sign(industry);
  await edit(
    "/industries/c0",
    "About",
    "Ravi Motion Works builds industrial drives and CNC fixtures in Lahore.",
  );
  await go("/create");
  await click(/Mechanical component design/);
  await field("Project title").fill(name);
  await click("Preview project");
  await click("Publish project");
  await title(name);
  await go("/projects");
  await contains(name);
  await go("/industries/c0");
  await link(new RegExp(name));
  await title(name);
  await link("View recommended departments");
  await p
    .locator("#recommendations .rule")
    .filter({ hasText: "UET Lahore" })
    .filter({ hasText: "Mechanical Engineering" })
    .first()
    .getByRole("button", { name: "Send collaboration request" })
    .click();
  await field("Collaboration message").fill(
    "Can your team design a test fixture using the shop drawings?",
  );
  await click("Send request");
  await url("/requests");
  await contains(name);
  await sign(faculty);
  await request();
  await confirm("Accept request");
  await click("Edit scope");
  await field("Department approach").fill(
    "Measure reference shafts in the metrology lab and compare two fixture geometries under load.",
  );
  await field("Proposed supervisor").selectOption("f0");
  await click("Save scope");
  await agree();
  await sign(industry);
  await request();
  assert.ok(await btn("Award project").isDisabled());
  await agree();
  await shot("collaboration");
  await confirm("Award project");
  await contains("Awarded");
  await sign(faculty);
  await request();
  await link("Assign team");
  await field("Faculty supervisor").selectOption("f0");
  await p.getByRole("checkbox", { name: /Areeba/ }).check();
  await p.getByRole("checkbox", { name: /Umar/ }).check();
  await confirm("Confirm assignment");
  await title(name);
  await contains("Areeba Khan");
  await sign(student);
  await contains(name);
  await link("My profile");
  await contains(name);
  await p.reload();
  await contains(name);
  console.log("A passed");
  await sign(faculty);
  await go("/projects");
  await link(/Reverse engineering a planetary/);
  await click("Request collaboration");
  await field("Department proposal").fill(
    "We can measure the bearing seats with our CMM.",
  );
  await click("Send request");
  await url("/requests");
  await sign(industry);
  await go("/requests");
  await click("Incoming");
  await link(/planetary gearbox/);
  await confirm("Decline");
  await contains("Declined");
  await sign(faculty);
  await go("/requests");
  await click("Outgoing");
  await contains("Declined");
  console.log("B passed");
  await sign(student);
  await go("/projects");
  await link(/Predictive maintenance/);
  await checkNo(/Request collaboration/);
  await click("Express interest");
  await field("Reviewing faculty").selectOption("f0");
  await field("Your interest").fill("I can test motor vibration with MATLAB.");
  await click("Submit interest");
  await url("/interests");
  await sign(faculty);
  await go("/interests");
  await contains("I can test motor");
  await link(/Areeba Khan/);
  await title("Areeba Khan");
  await go("/interests");
  await click("Approve for consideration");
  await click("Request collaboration");
  await field("Department proposal").fill(
    "Our students can compare vibration readings to bearing wear.",
  );
  await click("Send request");
  await url("/requests");
  await sign(industry);
  await go("/requests");
  await click("Incoming");
  await link(/Predictive maintenance/);
  await contains("Our students can compare");
  console.log("C passed");
  await sign(student);
  await go("/students/s0");
  await click("Edit profile");
  await field("About").fill("Student researcher exploring precision tooling.");
  await field("Technical skills").fill("Simulink");
  await field("Technical skills").press("Enter");
  await click("Save changes");
  await contains("Simulink");
  await click("Add experience");
  await field("Title").fill("Precision fixture study");
  await field("Description").fill("Compared two clamps.");
  await field("Start date").fill("2025-02");
  await field("End date").fill("2025-06");
  await field("Individual contribution").fill("Tested the fixture.");
  await click("Save experience");
  await contains("Precision fixture study");
  await p.reload();
  await contains("Simulink");
  await contains("Precision fixture study");
  await contains("Student researcher exploring");
  await sign(faculty);
  await edit(
    "/faculty/f0",
    "About",
    "Leading a final-year design lab in Lahore.",
  );
  await edit(
    "/departments/d0",
    "About",
    "The mechanical design group welcomes new industry partners.",
    "Edit department",
  );
  console.log("D passed");
  await go("/students/s0");
  await checkNo("Edit profile");
  await go("/departments/d1");
  await checkNo("Edit department");
  await go("/faculty/f1");
  await checkNo("Edit profile");
  await go("/projects/bearing");
  await checkNo("Request collaboration");
  await contains("Pending request");
  await go("/projects/drive/edit");
  await title("Page unavailable");
  await sign(industry);
  await go("/students/s5");
  await title("Page unavailable");
  await go("/students/s0");
  await checkNo("Edit profile");
  await go("/students");
  await title("Page unavailable");
  await go("/projects");
  await go("/assignments/fixture");
  await title("Page unavailable");
  console.log("E passed");
  await sign(admin);
  await contains("Platform overview");
  await contains("16");
  await go("/students/s5");
  await title("Ali Hamid");
  await go("/projects");
  await contains(name);
  await go("/requests");
  await contains(name);
  await go("/assignments");
  await contains(name);
  await go("/dashboard");
  await confirm("Reset demo data");
  await contains("Demo data restored");
  await go("/projects");
  assert.equal(await p.getByText(name).count(), 0);
  await contains("15 projects");
  await go("/requests");
  await contains("12 requests");
  await go("/students/s0");
  assert.equal(await p.getByText("Precision fixture study").count(), 0);
  console.log("F passed");
  assert.deepEqual(errors, []);
} catch (e) {
  console.error(
    p.url(),
    errors,
    (await p.locator("body").innerText()).slice(-1500),
  );
  throw e;
} finally {
  await browser.close();
}
