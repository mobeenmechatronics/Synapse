import { test } from "node:test";
import assert from "node:assert/strict";
import { seed } from "../lib/seed";
import {
  login,
  saveProfile,
  saveProject,
  send,
  negotiate,
  respond,
  express,
  review,
  assign,
} from "../lib/actions";
import {
  schema,
  valid,
  visible,
  member,
  inbox,
  projectBy,
  linked,
  canView,
  notices,
  type DB,
  ready,
} from "../lib/data";
import { match, suggest } from "../lib/engineering";
function sign(d: DB, role: string) {
  login(role + "@demo.synapse.pk", "Synapse123!")(d);
}
test("seed has unique entities and complete links", () => {
  const d = seed();
  assert.ok(valid(schema.parse(d)));
  assert.equal(d.projects.length, 15);
  assert.deepEqual(
    ["industries", "departments", "faculty", "students"].map(
      (k) => d.profiles.filter((x) => x.kind === k).length,
    ),
    [9, 6, 18, 36],
  );
  for (const arr of [
    d.profiles,
    d.requests,
    d.interests,
    d.experiences,
    d.projects,
    d.assignments,
    d.patents,
    d.accounts,
    d.taxonomy,
  ])
    assert.equal(new Set(arr.map((x) => x.id)).size, arr.length);
  assert.throws(() => schema.parse({ version: 1 }));
  d.assignments[0].supervisor = "missing";
  assert.equal(valid(d), false);
});
test("only authorized student and profile access", () => {
  const d = seed(),
    hidden = member(d, "s5");
  assert.equal(visible(d, hidden), false);
  assert.equal(canView(d, projectBy(d, "controller")), false);
  assert.throws(() => login("student@demo.synapse.pk", "bad")(d));
  sign(d, "student");
  assert.throws(() => send("bearing", "d0", "x")(d));
  assert.throws(() => saveProfile(member(d, "f0"))(d));
  assert.throws(() => express("bearing", "f5", "bad")(d));
  express("bearing", "f0", "Interested")(d);
  const i = d.interests[0];
  assert.throws(() => express("bearing", "f0", "Again")(d));
  sign(d, "industry");
  assert.equal(visible(d, hidden), false);
  assert.throws(() => review(i.id, "Approved", "")(d));
  sign(d, "faculty");
  assert.ok(visible(d, hidden));
  assert.throws(() => saveProfile(member(d, "f1"))(d));
  assert.throws(() => saveProfile(member(d, "d1"))(d));
  review(i.id, "Acknowledged", "")(d);
  review(i.id, "Approved", "")(d);
  assert.equal(projectBy(d, "bearing").award, "");
  sign(d, "student");
  assert.equal(notices(d).filter((n) => n.url === "/interests").length, 2);
});
test("inbox is department-owned; initiating faculty is recorded", () => {
  const d = seed();
  sign(d, "faculty");
  send("bearing", "d0", "Proposal")(d);
  const r = d.requests[0];
  d.accounts.push({
    id: "peer",
    email: "peer@example.org",
    role: "faculty",
    person: "f1",
  });
  d.session = "peer";
  assert.equal(inbox(d)[0].by, "f0");
  assert.throws(() => send("bearing", "d0", "Proposal")(d));
  assert.throws(() => respond(r.id, "Accepted")(d));
  respond(r.id, "Withdrawn")(d);
  sign(d, "faculty");
  assert.equal(inbox(d)[0].status, "Withdrawn");
});
test("both confirmations required, edits clear consent, award closes competitors and locks brief", () => {
  const d = seed();
  sign(d, "industry");
  const p = projectBy(d, "drive");
  send(p.id, "d0", "Test application")(d);
  const r = d.requests[0];
  assert.throws(() => send(p.id, "d0", "Repeated")(d));
  assert.throws(() => respond(r.id, "Accepted")(d));
  sign(d, "faculty");
  respond(r.id, "Accepted")(d);
  assert.throws(() => negotiate(r.id, "confirm")(d));
  negotiate(r.id, "scope", { ...r.scope, approach: "Analyze gears" })(d);
  function consent() {
    negotiate(r.id, "confirm")(d);
    negotiate(r.id, "sign")(d);
  }
  consent();
  sign(d, "industry");
  assert.throws(() => negotiate(r.id, "award")(d));
  consent();
  assert.ok(ready(r));
  negotiate(r.id, "scope", { ...r.scope, notes: "Updated timeline" })(d);
  assert.deepEqual(r.confirmed, []);
  assert.deepEqual(r.signed, []);
  consent();
  saveProject({ ...p, summary: "Edited requirements" }, true)(d);
  assert.deepEqual(r.confirmed, []);
  assert.deepEqual(r.signed, []);
  consent();
  sign(d, "faculty");
  consent();
  assert.throws(() => negotiate(r.id, "award")(d));
  sign(d, "industry");
  negotiate(r.id, "award")(d);
  assert.equal(
    d.requests.find((r) => r.project === "drive" && r.department === "d3")
      ?.status,
    "Closed",
  );
  assert.throws(() => negotiate(r.id, "award")(d));
  assert.throws(() => saveProject(p, true)(d));
  assert.throws(() => send(p.id, "d5", "late")(d));
  assert.throws(() => assign(p.id, "f0", ["s0"])(d));
  sign(d, "faculty");
  assert.throws(() => assign(p.id, "f6", ["s0"])(d));
  assert.throws(() => assign(p.id, "f0", ["s6"])(d));
  assign(p.id, "f0", ["s0", "s5"])(d);
  assert.ok(linked(d, member(d, "s0")).includes(p));
  sign(d, "industry");
  assert.ok(visible(d, member(d, "s5")));
  sign(d, "faculty");
  assign(p.id, "f1", ["s0"])(d);
  sign(d, "industry");
  assert.ok(!visible(d, member(d, "s5")));
  sign(d, "student");
  assert.ok(notices(d).length >= 2);
});
test("matching is reproducible, updates with lab and profile edits, no free missing scores", () => {
  const d = seed(),
    p = projectBy(d, "drive"),
    x = member(d, "d0");
  const before = match(d, p, x).score;
  x.labs = [];
  assert.equal(match(d, p, x).score, before - 15);
  x.fields.teams = "0";
  assert.ok(match(d, p, x).score < before - 15);
  assert.ok(suggest("PLC and machine vision").skills.includes("OpenCV"));
  assert.equal(
    match(d, { ...p, duration: "", skills: [], equipment: [], city: "" }, x)
      .score,
    0,
  );
});

import { inquire, reply, toggleSave, portfolio } from "../lib/actions";
import { progress, commercialInbox, canSave } from "../lib/data";
test("existing v2 snapshots gain empty collections without losing edits", () => {
  const d = seed();
  d.profiles[0].name = "Edited by founder";
  sign(d, "industry");
  const old = JSON.parse(JSON.stringify(d));
  delete old.inquiries;
  delete old.saved;
  const updated = schema.parse(old);
  assert.ok(valid(updated));
  assert.equal(updated.profiles[0].name, d.profiles[0].name);
  assert.equal(updated.session, d.session);
  assert.deepEqual(updated.inquiries, []);
  assert.deepEqual(updated.saved, []);
});
test("company and owning department alone can act on commercial inquiries", () => {
  const d = seed();
  sign(d, "student");
  assert.throws(() => inquire("pat0", "trial")(d));
  assert.equal(commercialInbox(d).length, 0);
  sign(d, "industry");
  assert.throws(() => inquire("pat0", " ")(d));
  inquire("pat0", "trial")(d);
  const i = d.inquiries[0];
  assert.throws(() => inquire("pat0", "duplicate")(d));
  assert.throws(() => reply(i.id, "Under Discussion", "self")(d));
  sign(d, "faculty");
  assert.ok(notices(d).find((n) => n.url === "/commercial/" + i.id));
  assert.throws(() => reply(i.id, "Withdrawn")(d));
  assert.throws(() => reply("q1", "Declined", "other department")(d));
  assert.throws(() => portfolio(d.patents[0], true)(d));
  reply(i.id, "Under Discussion", "Please supply a drawing.")(d);
  assert.throws(() => reply(i.id, "Under Discussion", "again")(d));
  reply(i.id, "Accepted for Further Discussion", "Meet in workshop")(d);
  assert.throws(() => reply(i.id, "Declined", "late")(d));
  reply("q0", "Declined", "At capacity")(d);
  sign(d, "industry");
  assert.throws(() => inquire("pat0", "duplicate")(d));
  assert.throws(() => reply(i.id, "Withdrawn")(d));
  assert.equal(notices(d)[0].url, "/commercial/" + i.id);
  reply("q1", "Withdrawn")(d);
  inquire("pat3", "Revised trial")(d);
  sign(d, "admin");
  assert.equal(commercialInbox(d).length, 4);
  assert.throws(() => reply(d.inquiries[0].id, "Declined", "admin")(d));
  assert.ok(valid(schema.parse(d)));
});
test("saved opportunities remain account-specific and restricted", () => {
  const d = seed();
  for (const role of ["student", "faculty"]) {
    sign(d, role);
    toggleSave("projects", "drive")(d);
    assert.throws(() => toggleSave("projects", "controller")(d));
    assert.throws(() => toggleSave("departments", "d0")(d));
  }
  toggleSave("projects", "drive")(d);
  assert.equal(d.saved[0].account, "account-student");
  sign(d, "industry");
  assert.equal(canSave(d, "projects", "drive"), false);
  toggleSave("departments", "d0")(d);
  toggleSave("patents", "pat0")(d);
  assert.equal(d.saved.length, 3);
});
test("progress derives all six stages, blocked cases and reconfirmation", () => {
  const d = seed();
  sign(d, "industry");
  send("bearing", "d0", "Measure vibration")(d);
  const r = d.requests[0],
    stage = () => progress(d, r).index;
  assert.equal(stage(), 1);
  assert.ok(
    progress(
      d,
      d.requests.find((x) => x.status === "Declined")!,
    ).blocked,
  );
  sign(d, "faculty");
  respond(r.id, "Accepted")(d);
  assert.equal(stage(), 2);
  assert.throws(() => negotiate(r.id, "sign")(d));
  negotiate(r.id, "scope", { ...r.scope, approach: "Record vibration" })(d);
  negotiate(r.id, "confirm")(d);
  sign(d, "industry");
  negotiate(r.id, "confirm")(d);
  assert.equal(stage(), 3);
  negotiate(r.id, "sign")(d);
  negotiate(r.id, "scope", { ...r.scope, notes: "New baseline required" })(d);
  assert.equal(stage(), 2);
  assert.deepEqual(r.signed, []);
  for (const role of ["faculty", "industry"]) {
    sign(d, role);
    negotiate(r.id, "confirm")(d);
    negotiate(r.id, "sign")(d);
  }
  assert.equal(stage(), 4);
  negotiate(r.id, "award")(d);
  assert.equal(stage(), 5);
  sign(d, "faculty");
  assign("bearing", "f0", ["s0"])(d);
  assert.equal(stage(), 6);
});
