import { z } from "zod";
const str = z.string(),
  list = z.array(str),
  id = z.object({ id: str });
export const accountSchema = id.extend({
  role: z.enum(["industry", "faculty", "student", "admin"]),
  email: str,
  person: str,
});
export type Account = z.infer<typeof accountSchema>;
export const kinds = [
  "industries",
  "departments",
  "faculty",
  "students",
] as const;
const profile = id.extend({
  kind: z.enum(kinds),
  name: str,
  city: str,
  photo: z.number(),
  cover: z.number(),
  department: str,
  university: str,
  skills: list,
  domains: list,
  about: str,
  fields: z.record(str, str),
  featured: list,
  labs: z.array(id.extend({ name: str, description: str })),
});
export type Profile = z.infer<typeof profile>;
export const states = [
  "Draft",
  "Open",
  "Under Discussion",
  "Awarded",
  "Ongoing",
  "Completed",
  "Closed",
] as const;
const project = id.extend({
  company: str,
  status: z.enum(states),
  date: str,
  title: str,
  summary: str,
  problem: str,
  objectives: str,
  deliverables: str,
  domains: list,
  skills: list,
  equipment: list,
  constraints: str,
  budget: str,
  duration: str,
  city: str,
  preferences: str,
  link: str,
  image: str,
  figure: str,
  award: str,
});
export type Project = z.infer<typeof project>;
const scope = z.object({
  approach: str,
  outputs: str,
  timeline: str,
  resources: str,
  supervisor: str,
  notes: str,
});
export type Scope = z.infer<typeof scope>;
const request = id.extend({
  project: str,
  department: str,
  fromIndustry: z.boolean(),
  by: str,
  message: str,
  date: str,
  status: z.enum([
    "Pending",
    "Accepted",
    "Declined",
    "Withdrawn",
    "Closed",
    "Awarded",
  ]),
  scope,
  confirmed: list,
  signed: list,
  history: list,
});
export type Request = z.infer<typeof request>;
const interest = id.extend({
  project: str,
  student: str,
  faculty: str,
  date: str,
  message: str,
  status: z.enum(["Pending", "Acknowledged", "Approved", "Declined", "Closed"]),
  reason: str,
  reviewer: str,
});
export type Interest = z.infer<typeof interest>;
const assignment = id.extend({
  project: str,
  supervisor: str,
  students: list,
  by: str,
  date: str,
});
export type Assignment = z.infer<typeof assignment>;
const record = id.extend({
  owner: str,
  title: str,
  description: str,
  image: str,
  link: str,
  start: str,
  end: str,
  contribution: str,
  skills: list,
  faculty: str,
});
export type Experience = z.infer<typeof record>;
export const stages = [
  "Research prototype",
  "Patent pending",
  "Granted patent",
] as const;
const patent = id.extend({
  owner: str,
  title: str,
  team: str,
  domain: str,
  problem: str,
  description: str,
  applications: str,
  status: z.enum(stages),
  image: str,
});
export type Patent = z.infer<typeof patent>;
const inquiry = id.extend({
  company: str,
  representative: str,
  patent: str,
  department: str,
  message: str,
  date: str,
  status: z.enum([
    "Pending",
    "Under Discussion",
    "Accepted for Further Discussion",
    "Declined",
    "Withdrawn",
  ]),
  response: str,
  reviewer: str,
  updated: str,
});
export type Inquiry = z.infer<typeof inquiry>;
const bookmark = z.object({
  account: str,
  kind: z.enum(["projects", "departments", "patents"]),
  target: str,
});
export type Bookmark = z.infer<typeof bookmark>;
export const schema = z.object({
  version: z.literal(2),
  revision: z.number(),
  session: str,
  accounts: z.array(accountSchema),
  universities: z.array(id.extend({ name: str })),
  taxonomy: z.array(
    id.extend({ kind: z.enum(["skill", "domain"]), name: str }),
  ),
  profiles: z.array(profile),
  projects: z.array(project),
  requests: z.array(request),
  interests: z.array(interest),
  assignments: z.array(assignment),
  experiences: z.array(record),
  patents: z.array(patent),
  inquiries: z.array(inquiry).default([]),
  saved: z.array(bookmark).default([]),
  notifications: z.array(
    id.extend({
      recipient: str,
      title: str,
      url: str,
      date: str,
      read: z.boolean(),
    }),
  ),
});
export type DB = z.infer<typeof schema>;
export type Entry = {
  id: string;
  title: string;
  org: string;
  summary: string;
  tags: string[];
  city?: string;
  image?: string;
  figure?: string;
};
export const demoNotice =
  "Illustrative demo only. People, companies, capabilities and collaborations are fictional. University names do not imply affiliation.";
export const loginRoles = {
  industry: "Industry representative",
  faculty: "Faculty member",
  student: "Student",
  admin: "Administrator",
};
export const password = "Synapse123!";
export const byId = <T extends { id: string }>(array: T[], id: string): T => {
  const x = array.find((x) => x.id === id);
  if (!x) throw Error("This record is unavailable.");
  return x;
};
export const member = (d: DB, id: string) => byId(d.profiles, id);
export const projectBy = (d: DB, id: string) => byId(d.projects, id);
export const uni = (d: DB, x: Profile) =>
  d.universities.find((u) => u.id === x.university)?.name || "";
export const affiliation = (d: DB, x: Profile) =>
  x.department
    ? member(d, x.department).name + " · " + uni(d, x)
    : uni(d, x) || x.fields.sector;
export const user = (d: DB) => d.accounts.find((a) => a.id === d.session);
export const own = (d: DB) => d.profiles.find((x) => x.id === user(d)?.person);
export const department = (d: DB) => own(d)?.department || "";
export const canManage = (d: DB, id: string) =>
  !!id &&
  (own(d)?.id === id || (user(d)?.role === "faculty" && department(d) === id));
export const visible = (d: DB, p: Profile) => {
  if (
    p.kind !== "students" ||
    user(d)?.role === "admin" ||
    canManage(d, p.id) ||
    member(d, p.department).featured.includes(p.id)
  )
    return true;
  const me = own(d);
  if (!me) return false;
  if (me.kind === "faculty") return me.department === p.department;
  return d.assignments.some(
    (a) =>
      a.students.includes(p.id) &&
      (a.students.includes(me.id) || projectBy(d, a.project).company === me.id),
  );
};
export const canView = (d: DB, p: Project) =>
  p.status !== "Draft" || user(d)?.role === "admin" || canManage(d, p.company);
export const open = (p: Project) =>
  ["Open", "Under Discussion"].includes(p.status);
export const live = (r: Request) => ["Pending", "Accepted"].includes(r.status);
export const side = (d: DB, r: Request) =>
  canManage(d, r.department)
    ? "faculty"
    : canManage(d, projectBy(d, r.project).company)
      ? "industry"
      : "";
export const incoming = (d: DB, r: Request) =>
  !!side(d, r) && (side(d, r) === "industry") !== r.fromIndustry;
export const ready = (r: Request) =>
  ["faculty", "industry"].every(
    (s) => r.confirmed.includes(s) && r.signed.includes(s),
  );
export const inbox = (d: DB) =>
  d.requests.filter((r) => user(d)?.role === "admin" || side(d, r));
export const interests = (d: DB) =>
  d.interests.filter(
    (i) =>
      user(d)?.role === "admin" ||
      canManage(d, i.student) ||
      canManage(d, member(d, i.student).department),
  );
export const notices = (d: DB) =>
  d.notifications.filter((n) => n.recipient === user(d)?.person);
export const teamFor = (d: DB, p: Project) =>
  d.assignments.find((a) => a.project === p.id);
export const linked = (d: DB, x: Profile) =>
  d.projects.filter(
    (p) =>
      canView(d, p) &&
      (p.company === x.id ||
        p.award === x.id ||
        teamFor(d, p)?.supervisor === x.id ||
        teamFor(d, p)?.students.includes(x.id)),
  );
export const personName = (d: DB, p: Profile) =>
  p.kind === "industries" ? p.fields.representative : p.name;
export const urlFor = (x: Profile) => "/" + x.kind + "/" + x.id;
export const unique = (a: string[]) => [...new Set(a.filter(Boolean))];
export const split = (s: string) =>
  unique(s.split(/[,\n]/).map((t) => t.trim()));
export const uid = () => crypto.randomUUID();
export const when = (s: string) =>
  s
    ? new Date(s).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Unpublished";
export const safeLink = (s: string) =>
  /^https?:\/\/[^\s]+$/i.test(s) && URL.canParse(s);
export const projectPath = (p: Project) => "/projects/" + p.id;
export const requestPath = (r: Request) => "/requests/" + r.id;
export const imageNames = {
  pat0: "Clamping collet",
  pat1: "Compliant gripper",
  pat2: "Sensing board",
  pat3: "Heat sink",
  pat4: "Energy harvester",
  pat5: "Optical gauge",
  gearbox: "Planetary gearbox",
  pcb: "Motor controller PCB",
  arm: "Robotic sorting arm",
};
export function valid(d: DB) {
  const exists = (id: string, kind: Profile["kind"]) =>
    d.profiles.some((p) => p.id === id && p.kind === kind);
  const has = (id: string) => d.projects.some((p) => p.id === id);
  return (
    d.accounts.length >= 4 &&
    d.projects.filter((p) => p.figure && p.image && p.status !== "Draft")
      .length >= 3 &&
    d.profiles.every(
      (p) =>
        p.kind === "industries" ||
        d.universities.some((u) => u.id === p.university),
    ) &&
    d.notifications.every((n) =>
      /^\/(requests|interests|projects|commercial)(\/[a-z0-9-]+)?$/i.test(
        n.url,
      ),
    ) &&
    d.assignments.every((a) => {
      const dep = d.projects.find((p) => p.id === a.project)?.award;
      return (
        !!dep &&
        [a.supervisor, ...a.students].every(
          (id) => d.profiles.find((x) => x.id === id)?.department === dep,
        )
      );
    }) &&
    (!d.session || !!user(d)) &&
    d.accounts.every(
      (a) =>
        a.role === "admin" ||
        exists(
          a.person,
          a.role === "student"
            ? "students"
            : a.role === "industry"
              ? "industries"
              : "faculty",
        ),
    ) &&
    d.profiles.every(
      (x) =>
        (!["students", "faculty"].includes(x.kind) ||
          exists(x.department, "departments")) &&
        x.featured.every((id) => exists(id, "students")),
    ) &&
    d.projects.every(
      (p) =>
        exists(p.company, "industries") &&
        (!p.award || exists(p.award, "departments")),
    ) &&
    d.requests.every(
      (r) =>
        has(r.project) &&
        exists(r.department, "departments") &&
        d.profiles.some((p) => p.id === r.by),
    ) &&
    d.interests.every(
      (i) =>
        has(i.project) &&
        exists(i.faculty, "faculty") &&
        exists(i.student, "students"),
    ) &&
    d.assignments.every(
      (a) =>
        has(a.project) &&
        exists(a.supervisor, "faculty") &&
        a.students.every((s) => exists(s, "students")),
    ) &&
    d.inquiries.every(
      (i) =>
        exists(i.company, "industries") &&
        d.patents.some((p) => p.id === i.patent && p.owner === i.department) &&
        (!i.reviewer || exists(i.reviewer, "faculty")),
    ) &&
    d.patents.every((p) => exists(p.owner, "departments")) &&
    d.experiences.every((e) => d.profiles.some((p) => p.id === e.owner))
  );
}

export const commercialInbox = (d: DB) =>
  d.inquiries.filter(
    (i) =>
      user(d)?.role === "admin" ||
      canManage(d, i.company) ||
      canManage(d, i.department),
  );
export const activeInquiry = (i: Inquiry) =>
  !["Declined", "Withdrawn"].includes(i.status);
export const canSave = (d: DB, kind: Bookmark["kind"], target: string) => {
  const role = user(d)?.role;
  if (kind === "projects")
    return (
      (role === "student" || role === "faculty") &&
      canView(d, projectBy(d, target))
    );
  return (
    role === "industry" &&
    (kind === "departments"
      ? member(d, target).kind === "departments"
      : d.patents.some((p) => p.id === target))
  );
};
export const timestamp = (date: string) =>
  when(date) +
  " · " +
  new Date(date).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

// The first incomplete stage controls the shared progress indicator.
// Each party can acknowledge immediately after confirming its own scope.
export function progress(d: DB, r: Request) {
  const p = projectBy(d, r.project);
  const blocked = ["Declined", "Withdrawn", "Closed"].includes(r.status);
  const accepted = r.status === "Accepted" || r.status === "Awarded";
  const both = ["industry", "faculty"];
  const complete = [
    true,
    accepted,
    accepted && both.every((s) => r.confirmed.includes(s)),
    accepted && ready(r),
    r.status === "Awarded",
    r.status === "Awarded" && !!teamFor(d, p),
  ];
  const index = complete.filter(Boolean).length;
  const missing = (s: string[]) =>
    !s.length
      ? "both parties"
      : s.includes("faculty")
        ? "industry"
        : "the department";
  const next = blocked
    ? r.status + " · No further action on this request"
    : index === 1
      ? "Awaiting " + (r.fromIndustry ? "department" : "industry") + " response"
      : index === 2
        ? ![
            r.scope.approach,
            r.scope.outputs,
            r.scope.timeline,
            r.scope.resources,
          ].every((v) => v.trim())
          ? "Complete the proposed scope together"
          : "Scope confirmation needed from " + missing(r.confirmed)
        : index === 3
          ? "NDA/IP acknowledgement needed from " + missing(r.signed)
          : index === 4
            ? "Ready for industry award"
            : index === 5
              ? "Awaiting faculty team assignment"
              : "Student team assigned";
  return { blocked, complete, index, next };
}
