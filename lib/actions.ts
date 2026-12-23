import { validProfileImage } from "./profile-media";
import {
  type DB,
  type Inquiry,
  type Bookmark,
  activeInquiry,
  canSave,
  type Project,
  type Request,
  type Interest,
  type Scope,
  type Profile,
  type Experience,
  type Patent,
  byId,
  member,
  projectBy,
  open,
  live,
  side,
  incoming,
  ready,
  user,
  own,
  department,
  canManage,
  uid,
  unique,
  requestPath,
  projectPath,
  teamFor,
  safeLink,
  password,
} from "./data";
import { initialScope } from "./seed";

export type Change = (d: DB) => void;
export function check(
  value: unknown,
  message = "This action is unavailable for this account.",
): asserts value {
  if (!value) throw Error(message);
}
const now = () => new Date().toISOString();
function notify(d: DB, recipients: string[], title: string, url: string) {
  // Address every person, including those without an interactive login.
  const people = d.profiles.filter(
    (x) =>
      recipients.includes(x.id) ||
      (x.kind === "faculty" && recipients.includes(x.department)),
  );
  for (const x of people) {
    if (x.kind === "departments") continue;
    d.notifications.unshift({
      id: uid(),
      date: now(),
      recipient: x.id,
      title,
      url,
      read: false,
    });
  }
}
export const login =
  (email: string, pass: string): Change =>
  (d) => {
    const account = d.accounts.find(
      (a) => a.email === email.trim().toLowerCase(),
    );
    check(
      account && pass === password,
      "Incorrect demo email or password. Choose an account below to fill both fields.",
    );
    d.session = account.id;
  };
export const saveProfile =
  (profile: Profile): Change =>
  (d) => {
    const prev = member(d, profile.id);
    check(
      canManage(d, prev.id) &&
        prev.department === profile.department &&
        prev.university === profile.university &&
        prev.kind === profile.kind,
    );
    check(
      profile.name.trim() && profile.city.trim() && profile.about.trim(),
      "Name, location and introduction are required.",
    );
    check(
      profile.featured.every(
        (id) =>
          member(d, id).kind === "students" &&
          member(d, id).department === prev.id,
      ) && profile.featured.length <= 4,
      "Choose up to four registered students.",
    );
    check(
      profile.labs.every((l) => l.name.trim() && l.description.trim()),
      "Every lab needs a name and description.",
    );
    for (const key of ["website", "github", "linkedin", "scholar"])
      if (profile.fields[key])
        check(
          safeLink(profile.fields[key]),
          "Enter links beginning with https:// or http://.",
        );
    check(
      ["avatar", "coverImage"].every((key) =>
        validProfileImage(profile.fields[key] || ""),
      ),
      "Choose a supported, resized profile image.",
    );
    Object.assign(prev, profile);
  };
export const portfolio =
  (item: Experience | Patent, remove = false): Change =>
  (d) => {
    const owner = member(d, item.owner);
    check(canManage(d, item.owner));
    if ("team" in item) {
      check(
        owner.kind === "departments" &&
          !d.patents.some((x) => x.id === item.id && x.owner !== item.owner),
      );
      if (remove) {
        check(
          !d.inquiries.some((i) => i.patent === item.id),
          "Keep listings with commercial correspondence for the request history.",
        );
        d.saved = d.saved.filter(
          (b) => b.kind !== "patents" || b.target !== item.id,
        );
      }
      d.patents = d.patents.filter((x) => x.id !== item.id);
      if (!remove) d.patents.unshift(item);
    } else {
      check(
        !d.experiences.some((x) => x.id === item.id && x.owner !== item.owner),
      );
      check(
        !item.faculty ||
          (member(d, item.faculty).kind === "faculty" &&
            member(d, item.faculty).department === owner.id),
      );
      check(
        remove || !item.link || safeLink(item.link),
        "Enter a valid portfolio link.",
      );
      check(
        remove || !item.end || item.start <= item.end,
        "End date must follow the start date.",
      );
      d.experiences = d.experiences.filter((x) => x.id !== item.id);
      if (!remove) d.experiences.unshift(item);
    }
  };
export const clearConsent = (r: Request) => {
  r.confirmed = [];
  r.signed = [];
};
export const saveProject =
  (item: Project, publish: boolean): Change =>
  (d) => {
    const old = d.projects.find((p) => p.id === item.id);
    check(
      user(d)?.role === "industry" &&
        canManage(d, item.company) &&
        (!old ||
          (old.company === item.company &&
            (old.status === "Draft" || open(old)))),
    );
    check(item.title.trim(), "Give the project a title first.");
    check(!item.link || safeLink(item.link), "Enter a valid supporting link.");
    check(
      !item.budget || Number(item.budget) > 0,
      "Enter a positive amount in PKR.",
    );
    if (publish) {
      check(
        [
          item.problem,
          item.summary,
          item.objectives,
          item.deliverables,
          item.city,
        ].every((s) => s.trim()) &&
          item.skills.length &&
          item.domains.length &&
          Number(item.duration) > 0,
        "Complete the brief, including duration, a domain and at least one skill.",
      );
    } else check(!old || old.status === "Draft");
    const p = {
      ...item,
      award: "",
      date: old?.date || (publish ? now() : ""),
      status: publish
        ? old?.status === "Under Discussion"
          ? "Under Discussion"
          : "Open"
        : "Draft",
    } as Project;
    if (old) {
      if (JSON.stringify(p) === JSON.stringify(old))
        throw Error("No project changes to save.");
      Object.assign(old, p);
      for (const r of d.requests.filter((r) => r.project === p.id && live(r))) {
        clearConsent(r);
        r.history.push("Project requirements changed · " + now());
        notify(
          d,
          [r.department],
          "Brief updated. Review scope again for " + p.title,
          requestPath(r),
        );
      }
    } else d.projects.unshift(p);
  };
export const send =
  (project: string, dept: string, message: string): Change =>
  (d) => {
    const p = projectBy(d, project),
      industry = user(d)?.role === "industry";
    check(
      (industry
        ? canManage(d, p.company)
        : user(d)?.role === "faculty" && department(d) === dept) &&
        member(d, dept).kind === "departments",
    );
    check(open(p) && message.trim(), "Enter a message for an open project.");
    check(
      !d.requests.some(
        (r) => live(r) && r.project === project && r.department === dept,
      ),
      "An active request already exists for this department.",
    );
    const r: Request = {
      id: uid(),
      date: now(),
      project,
      department: dept,
      message,
      by: own(d)!.id,
      status: "Pending",
      fromIndustry: industry,
      scope: initialScope(p, industry ? "" : message),
      confirmed: [],
      signed: [],
      history: [],
    };
    d.requests.unshift(r);
    notify(
      d,
      [industry ? dept : p.company],
      "New collaboration request · " + p.title,
      requestPath(r),
    );
  };
export const respond =
  (id: string, status: "Accepted" | "Declined" | "Withdrawn"): Change =>
  (d) => {
    const r = byId(d.requests, id),
      p = projectBy(d, r.project);
    check(
      side(d, r) &&
        open(p) &&
        r.status === "Pending" &&
        incoming(d, r) === (status !== "Withdrawn"),
    );
    r.status = status;
    if (status === "Accepted") p.status = "Under Discussion";
    audit(d, r, status);
  };
function audit(d: DB, r: Request, event: string) {
  const p = projectBy(d, r.project);
  r.history.unshift(event + " · " + own(d)!.name + " · " + now());
  notify(
    d,
    [side(d, r) === "faculty" ? p.company : r.department],
    event + " · " + p.title,
    requestPath(r),
  );
}
export const negotiate =
  (
    id: string,
    action: "scope" | "confirm" | "sign" | "award",
    scope?: Scope,
  ): Change =>
  (d) => {
    const r = byId(d.requests, id),
      p = projectBy(d, r.project),
      actor = side(d, r);
    check(
      actor &&
        r.status === "Accepted" &&
        p.status === "Under Discussion" &&
        !p.award,
    );
    if (action === "scope") {
      check(
        scope &&
          (!scope.supervisor ||
            (member(d, scope.supervisor).department === r.department &&
              member(d, scope.supervisor).kind === "faculty")),
      );
      check(
        JSON.stringify(scope) !== JSON.stringify(r.scope),
        "No changes to save.",
      );
      r.scope = scope;
      clearConsent(r);
      audit(d, r, "Scope updated");
    } else if (action === "confirm") {
      check(
        [
          r.scope.approach,
          r.scope.outputs,
          r.scope.timeline,
          r.scope.resources,
        ].every((x) => x.trim()),
        "Complete the approach, deliverables, timeline and resources first.",
      );
      check(!r.confirmed.includes(actor));
      r.confirmed.push(actor);
      audit(d, r, "Scope confirmed");
    } else if (action === "sign") {
      check(r.confirmed.includes(actor) && !r.signed.includes(actor));
      r.signed.push(actor);
      audit(d, r, "Demo NDA/IP acknowledged");
    } else {
      check(
        actor === "industry" && ready(r),
        "Both parties must confirm the scope and agreement.",
      );
      r.status = "Awarded";
      p.award = r.department;
      p.status = "Awarded";
      audit(d, r, "Project awarded");
      for (const other of d.requests.filter(
        (x) => x.project === p.id && live(x),
      )) {
        other.status = "Closed";
        notify(
          d,
          [other.department],
          "Another department was selected · " + p.title,
          requestPath(other),
        );
      }
      for (const i of d.interests.filter(
        (i) =>
          i.project === p.id &&
          member(d, i.student).department !== p.award &&
          i.status !== "Declined",
      )) {
        i.status = "Closed";
        notify(d, [i.student], "Opportunity closed · " + p.title, "/interests");
      }
    }
  };
export const express =
  (project: string, faculty: string, message: string): Change =>
  (d) => {
    const p = projectBy(d, project),
      me = own(d),
      f = member(d, faculty);
    check(
      me?.kind === "students" &&
        f.kind === "faculty" &&
        f.department === me.department &&
        open(p) &&
        message.trim(),
    );
    check(
      !d.interests.some((i) => i.project === project && i.student === me.id),
      "You have already expressed interest.",
    );
    d.interests.unshift({
      id: uid(),
      student: me.id,
      faculty,
      project,
      message,
      status: "Pending",
      reason: "",
      reviewer: "",
      date: now(),
    });
    notify(d, [faculty], "Student interest · " + p.title, "/interests");
  };
export const review =
  (
    id: string,
    status: Extract<
      Interest["status"],
      "Approved" | "Declined" | "Acknowledged"
    >,
    reason: string,
  ): Change =>
  (d) => {
    const i = byId(d.interests, id);
    check(
      user(d)?.role === "faculty" &&
        member(d, i.student).department === department(d) &&
        ["Pending", "Acknowledged"].includes(i.status) &&
        status !== i.status,
    );
    Object.assign(i, { status, reason, reviewer: own(d)!.id });
    notify(
      d,
      [i.student],
      "Interest " +
        status.toLowerCase() +
        " · " +
        projectBy(d, i.project).title,
      "/interests",
    );
  };
export const assign =
  (project: string, supervisor: string, students: string[]): Change =>
  (d) => {
    const p = projectBy(d, project),
      f = member(d, supervisor),
      prev = teamFor(d, p);
    check(
      user(d)?.role === "faculty" &&
        p.award === department(d) &&
        ["Awarded", "Ongoing"].includes(p.status),
    );
    check(
      f.kind === "faculty" &&
        f.department === p.award &&
        students.length &&
        students.every(
          (id) =>
            member(d, id).kind === "students" &&
            member(d, id).department === p.award,
        ),
      "Select a supervisor and students in your department.",
    );
    const before = prev ? [prev.supervisor, ...prev.students] : [];
    const team = {
      id: prev?.id || uid(),
      project,
      supervisor,
      students: unique(students),
      date: now(),
      by: own(d)!.id,
    };
    check(
      !prev ||
        prev.supervisor !== supervisor ||
        prev.students.length !== team.students.length ||
        team.students.some((id) => !prev.students.includes(id)),
      "This team is already assigned.",
    );
    if (prev) Object.assign(prev, team);
    else d.assignments.unshift(team);
    notify(
      d,
      [...before, p.company, supervisor, ...students],
      (prev ? "Team updated" : "Team assigned") + " · " + p.title,
      projectPath(p),
    );
  };

export const toggleSave =
  (kind: Bookmark["kind"], target: string): Change =>
  (d) => {
    check(canSave(d, kind, target));
    const account = d.session;
    const i = d.saved.findIndex(
      (b) => b.account === account && b.kind === kind && b.target === target,
    );
    if (i < 0) d.saved.unshift({ account, kind, target });
    else d.saved.splice(i, 1);
  };
export const inquire =
  (patent: string, message: string): Change =>
  (d) => {
    const p = byId(d.patents, patent),
      company = own(d);
    check(company?.kind === "industries" && user(d)?.role === "industry");
    check(message.trim(), "Describe your intended application.");
    check(
      !d.inquiries.some(
        (i) =>
          i.company === company.id && i.patent === patent && activeInquiry(i),
      ),
      "You already have an active inquiry for this listing.",
    );
    const id = uid();
    d.inquiries.unshift({
      id,
      company: company.id,
      representative: company.fields.representative || company.name,
      patent,
      department: p.owner,
      message: message.trim(),
      date: now(),
      status: "Pending",
      reviewer: "",
      updated: "",
      response: "",
    });
    notify(
      d,
      [p.owner],
      company.name + " expressed interest in " + p.title,
      "/commercial/" + id,
    );
  };
export const reply =
  (
    id: string,
    status: Exclude<Inquiry["status"], "Pending">,
    response = "",
  ): Change =>
  (d) => {
    const i = byId(d.inquiries, id),
      p = byId(d.patents, i.patent);
    const withdrawal = status === "Withdrawn";
    check(
      i.status === "Pending" ||
        (i.status === "Under Discussion" && status !== "Under Discussion"),
    );
    if (withdrawal) check(canManage(d, i.company));
    else {
      check(user(d)?.role === "faculty" && canManage(d, p.owner));
      check(response.trim(), "Add a response to the company.");
      i.reviewer = own(d)!.id;
      i.response = response.trim();
    }
    i.status = status;
    i.updated = now();
    notify(
      d,
      [withdrawal ? i.department : i.company],
      "Commercial interest · " + status + " · " + p.title,
      "/commercial/" + id,
    );
  };
