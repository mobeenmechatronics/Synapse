import { test } from "node:test";
import assert from "node:assert/strict";
import { seed } from "../lib/seed";
import { login, saveProfile, portfolio } from "../lib/actions";
import { schema, valid, member, password, type DB } from "../lib/data";
function sign(d: DB, role: string) {
  login(role + "@demo.synapse.pk", password)(d);
}
test("profile owners can maintain professional fields and experience without changing ownership", () => {
  const d = seed();
  for (const [role, id] of [
    ["industry", "c0"],
    ["faculty", "f0"],
    ["student", "s0"],
  ]) {
    sign(d, role);
    const p = member(d, id);
    saveProfile({
      ...p,
      fields: {
        ...p.fields,
        linkedin: "https://example.org/profile",
        avatar: "data:image/webp;base64,AAAA",
      },
    })(d);
    assert.equal(member(d, id).fields.linkedin, "https://example.org/profile");
    assert.throws(() =>
      saveProfile({
        ...p,
        fields: { ...p.fields, avatar: "javascript:alert(1)" },
      })(d),
    );
    const item = {
      id: "new-" + id,
      owner: id,
      title: "Illustrative experience",
      description: "Prototype work",
      image: "gearbox",
      start: "2026-01",
      end: "2026-06",
      skills: [],
      contribution: "Design",
      link: "",
      faculty: "",
    };
    portfolio(item)(d);
    assert.ok(d.experiences.find((e) => e.id === item.id));
    portfolio({ ...item, title: "Updated experience" })(d);
    assert.equal(
      d.experiences.find((e) => e.id === item.id)?.title,
      "Updated experience",
    );
    assert.throws(() => portfolio({ ...item, owner: "d1" })(d));
    portfolio(item, true)(d);
    assert.ok(!d.experiences.find((e) => e.id === item.id));
    assert.ok(valid(schema.parse(d)));
  }
  sign(d, "faculty");
  const dep = member(d, "d0");
  saveProfile({ ...dep, about: "Updated department overview." })(d);
  assert.equal(dep.about, "Updated department overview.");
  assert.throws(() => saveProfile(member(d, "d1"))(d));
});
