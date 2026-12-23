"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Clock,
  MapPin,
  Plus,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";
import {
  type Project,
  type Profile,
  member,
  canView,
  open,
  linked,
  teamFor,
  projectPath,
  when,
  unique,
  uid,
  requestPath,
  uni,
  interests,
  split,
} from "@/lib/data";
import { match, templates, suggest, domains, weights } from "@/lib/engineering";
import { saveProject } from "@/lib/actions";
import { useDemo } from "./demo-state";
import { Button } from "./ui/button";
import { Modal, Tags } from "./modal";
import {
  Box,
  Go,
  Heading,
  Empty,
  Fact,
  External,
  Field,
  Chips,
  Mark,
  Status,
  Ref,
  Person,
  Query,
} from "./common";
import Image from "next/image";
import { SaveItem } from "./opportunities";
import { Contact, AssignmentSummary } from "./collaboration";

const money = (p: Project) =>
  p.budget
    ? "PKR " + Number(p.budget).toLocaleString("en-US")
    : "Budget to discuss";
export function Marketplace({ mine }: { mine: boolean }) {
  const { d, account, me } = useDemo();
  const [q, Q] = useState(""),
    [filters, F] = useState<Record<string, string>>({}),
    [order, O] = useState("Newest"),
    [expanded, E] = useState(false);
  const faculty = me?.kind === "faculty",
    industry = account?.role === "industry";
  const available =
    mine && me
      ? linked(d, me)
      : d.projects.filter(
          (p) =>
            canView(d, p) &&
            (account?.role === "admin" || p.status !== "Draft"),
        );
  const accessors: Record<string, (p: Project) => string[]> = {
    Domain: (p) => p.domains,
    Skill: (p) => p.skills,
    Sector: (p) => [member(d, p.company).fields.sector],
    Status: (p) => [p.status],
    Location: (p) => [p.city],
    Duration: (p) => [p.duration ? p.duration + " months" : ""],
  };
  const results = available.filter(
    (p) =>
      Object.entries(filters).every(
        ([k, v]) => !v || accessors[k](p).includes(v),
      ) &&
      [
        p.title,
        p.summary,
        p.problem,
        ...p.skills,
        ...p.domains,
        p.city,
        member(d, p.company).name,
        member(d, p.company).fields.sector,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const score = (p: Project) =>
    faculty ? match(d, p, member(d, me.department)).score : 0;
  results.sort((a, b) =>
    order === "Newest"
      ? b.date.localeCompare(a.date)
      : order === "Title"
        ? a.title.localeCompare(b.title)
        : order === "Best match"
          ? score(b) - score(a)
          : Number(a.duration) - Number(b.duration),
  );
  const count = Object.values(filters).filter(Boolean).length;
  return (
    <>
      <Heading
        title={mine ? "My projects" : "Project marketplace"}
        kicker={mine ? "Workspace" : "Discover"}
        sub={
          mine
            ? "Projects linked to your account."
            : "Explore engineering challenges from companies across Pakistan."
        }
      >
        {industry && (
          <Go href="/create">
            <Plus /> Create project
          </Go>
        )}
      </Heading>
      <div className="filters panel">
        <div className="tools">
          <Query
            value={q}
            set={Q}
            placeholder="Search projects, companies or skills"
          />
          <Button
            variant="outline"
            aria-expanded={expanded}
            onClick={() => E(!expanded)}
          >
            <SlidersHorizontal />
            Filters {count || ""}
            <ChevronDown />
          </Button>
          <select
            className="field"
            aria-label="Sort projects"
            value={order}
            onChange={(e) => O(e.target.value)}
          >
            {[
              "Newest",
              "Title",
              "Shortest duration",
              ...(faculty ? ["Best match"] : []),
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="quick-filters">
          {[0, 1, 2, 4, 6, 11]
            .filter((i) =>
              available.some((p) => p.domains.includes(domains[i])),
            )
            .map((i) => (
              <button
                key={i}
                aria-pressed={filters.Domain === domains[i]}
                onClick={() =>
                  F({
                    ...filters,
                    Domain: filters.Domain === domains[i] ? "" : domains[i],
                  })
                }
              >
                {i === 0 ? "Mechanical design" : domains[i]}
              </button>
            ))}
        </div>
        <div className={"filter-grid " + (expanded ? "shown" : "")}>
          {Object.entries(accessors).map(([label, fn]) => (
            <select
              className="field"
              key={label}
              aria-label={label}
              value={filters[label] || ""}
              onChange={(e) => F({ ...filters, [label]: e.target.value })}
            >
              <option value="">{label}</option>
              {unique(available.flatMap(fn))
                .sort()
                .map((v) => (
                  <option key={v}>{v}</option>
                ))}
            </select>
          ))}
        </div>
      </div>
      <div className="panel-title my-5">
        <b aria-live="polite">
          {results.length} {results.length === 1 ? "project" : "projects"}
        </b>
        <div className="tools">
          {Object.entries(filters).map(
            ([k, v]) =>
              v && (
                <button
                  key={k}
                  className="tag"
                  onClick={() => F({ ...filters, [k]: "" })}
                >
                  {v} ×
                </button>
              ),
          )}
          <button
            className="ref"
            onClick={() => {
              Q("");
              F({});
              O("Newest");
            }}
          >
            Clear filters
          </button>
        </div>
      </div>
      <div className="market">
        {results.map((p) => {
          const c = member(d, p.company);
          return (
            <article key={p.id} className="panel project-card">
              <div className="flex items-center gap-3">
                <Mark x={c} />
                <div className="flex-1">
                  <Ref id={c.id} />
                  <small>{c.fields.sector}</small>
                </div>
                <Status s={p.status} />
              </div>
              <h2>
                <Link href={projectPath(p)}>{p.title}</Link>
              </h2>
              <p>{p.summary}</p>
              <div className="domains">{p.domains.join(" · ")}</div>
              <Tags tags={p.skills} />
              <div className="meta">
                <MapPin size={15} />
                {p.city}
                <Clock size={15} />
                {p.duration || "—"} months <span>{money(p)}</span>
              </div>
              <div className="panel-title rule">
                <SaveItem kind="projects" target={p.id} />
                <small>
                  {when(p.date)}
                  {faculty && open(p) && " · " + score(p) + "% match"}
                </small>
                <Link className="textlink" href={projectPath(p)}>
                  {c.id === me?.id
                    ? "Manage project"
                    : faculty && open(p)
                      ? "Review opportunity"
                      : open(p) && me?.kind === "students"
                        ? "Review opportunity"
                        : teamFor(d, p)?.students.includes(me?.id || "")
                          ? "View assignment"
                          : "View project"}{" "}
                  <ArrowRight />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      {!results.length && (
        <Empty>
          No projects found. Clear the filters or try a different keyword.
        </Empty>
      )}
    </>
  );
}
export function Fit({ p, x }: { p: Project; x: Profile }) {
  const { d } = useDemo(),
    m = match(d, p, x);
  const details = [
    m.skills.join(", ") || "No matching skills recorded",
    m.related.map((e) => e.title).join(" · ") || "No related work on file",
    m.equipment.join(", ") ||
      (p.equipment.length ? "No equipment match" : "No equipment specified"),
    [
      m.available
        ? x.fields.teams + " teams with supervision"
        : "Confirm team or supervisor availability",
      m.fits
        ? "Within the " + x.fields.duration + "-month window"
        : "Check the academic window",
    ].join(" · "),
    m.local
      ? "Same city · " + p.city
      : x.city + " · Confirm travel arrangements",
  ];
  return (
    <div className="fit-card">
      <div className="panel-title">
        <strong>{m.score}% match</strong>
        <span className="fine">
          {m.skills.length} of {p.skills.length} skills
        </span>
      </div>
      <div className="rail">
        <div style={{ width: m.score + "%" }} />
      </div>
      <p className="fine">
        {m.related.length} related projects ·{" "}
        {p.equipment.length
          ? m.equipment.length +
            " of " +
            p.equipment.length +
            " equipment matches"
          : "Equipment unspecified"}
      </p>
      <p className="fine">
        {m.gaps.length
          ? "Check availability of " + m.gaps.join(", ")
          : "All listed skills and equipment matched"}
      </p>
      <details className="fit">
        <summary>How the score works</summary>
        {Object.values(weights).map((w, i) => (
          <div className="score-line" key={i}>
            <div className="panel-title">
              <b>
                {
                  [
                    "Skills",
                    "Experience",
                    "Laboratories",
                    "Academic fit",
                    "Location",
                  ][i]
                }
              </b>
              <span>
                {+m.points[i].toFixed(1)} / {w}
              </span>
            </div>
            <div className="rail">
              <div style={{ width: (m.points[i] / w) * 100 + "%" }} />
            </div>
            <small>{details[i]}</small>
          </div>
        ))}
        <Fact name="Relevant faculty">
          {m.staff.length
            ? m.staff.map((f) => (
                <div key={f.id}>
                  <Ref id={f.id} /> · {f.skills.join(", ")}
                </div>
              ))
            : "No matching faculty skills listed"}
        </Fact>
        <p className="fine">
          Points out of 100, rounded after summing. Experience counts skills
          supported by past work. Academic fit splits evenly between staff and
          team capacity together, and duration. Missing evidence earns zero.
        </p>
      </details>
    </div>
  );
}
function Compare({
  p,
  items,
  close,
}: {
  p: Project;
  items: Profile[];
  close: () => void;
}) {
  const { d } = useDemo();
  const data = items.map((x) => {
    const m = match(d, p, x);
    return [
      <Person key={x.id} x={x} />,
      <strong key="match">{m.score}%</strong>,
      m.skills.join(", "),
      m.related.map((e) => e.title).join(" · "),
      m.staff.map((f) => f.name).join(", "),
      x.labs.map((l) => l.name).join(" · "),
      m.gaps.join(", ") || "No listed gaps",
      x.fields.teams +
        " teams · " +
        (m.available ? "Supervisor available" : "Confirm capacity"),
      x.fields.start +
        " · " +
        x.fields.duration +
        " months · " +
        (m.fits ? "Fits" : "Confirm dates"),
      x.city,
      <Contact key="send" p={p} dept={x.id} />,
    ];
  });
  return (
    <Modal title="Compare departments" close={close}>
      <p className="fine my-3">
        {p.title} · {p.duration} months · {p.city}
      </p>
      <div
        className="comparison"
        tabIndex={0}
        role="region"
        aria-label="Department comparison"
      >
        <table>
          <tbody>
            {[
              "Department",
              "Compatibility",
              "Matching skills",
              "Related work",
              "Relevant faculty",
              "Laboratories",
              "Unconfirmed",
              "Availability",
              "Academic window",
              "Location",
              "Next step",
            ].map((label, j) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {data.map((values, i) => (
                  <td key={i}>{values[j] || "None recorded"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
function Recommendations({ p }: { p: Project }) {
  const { d } = useDemo(),
    [q, Q] = useState(""),
    [ids, set] = useState<string[]>([]),
    [show, S] = useState(false);
  const depts = d.profiles
    .filter(
      (x) =>
        x.kind === "departments" &&
        [x.name, uni(d, x), x.city, ...x.skills]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) => match(d, p, b).score - match(d, p, a).score);
  return (
    <Box title="Recommended departments">
      <p className="prose-text">
        Ranked by skills, experience, labs, availability and location. These
        demo weights are advisory. You choose which department to invite.
      </p>
      <div className="tools">
        <Query
          value={q}
          set={Q}
          placeholder="Find a department or university"
        />
        <Button disabled={ids.length < 2} onClick={() => S(true)}>
          Compare ({ids.length}/3)
        </Button>
        {ids.length > 0 && (
          <button className="ref" onClick={() => set([])}>
            Clear selection
          </button>
        )}
      </div>
      <div className="matches">
        {depts.map((x) => (
          <div className="rule" data-selected={ids.includes(x.id)} key={x.id}>
            <Person x={x} />
            <Fit p={p} x={x} />
            <label className="choice">
              <input
                type="checkbox"
                checked={ids.includes(x.id)}
                disabled={!ids.includes(x.id) && ids.length === 3}
                onChange={(e) =>
                  set(
                    e.target.checked
                      ? [...ids, x.id]
                      : ids.filter((v) => v !== x.id),
                  )
                }
              />{" "}
              Compare
              <span className="sr-only">
                {" "}
                {uni(d, x)} {x.name}
              </span>
            </label>
            <Contact p={p} dept={x.id} />
          </div>
        ))}
      </div>
      {!depts.length && <Empty>No department matches your search.</Empty>}
      {show && (
        <Compare
          p={p}
          items={ids.map((id) => member(d, id))}
          close={() => S(false)}
        />
      )}
    </Box>
  );
}
function Brief({ p }: { p: Project }) {
  return (
    <>
      <Box title="Project brief">
        <p className="prose-text">{p.summary}</p>
        <Fact name="Technical problem">{p.problem}</Fact>
        <Fact name="Engineering objectives">{p.objectives}</Fact>
        <Fact name="Expected deliverables">{p.deliverables}</Fact>
        <Fact name="Technical constraints">
          {p.constraints || "Requires clarification"}
        </Fact>
        <Fact name="Collaboration preferences">
          {p.preferences || "To discuss"}
        </Fact>
        <External href={p.link}>Supporting material</External>
      </Box>
      <Box title="Requirements">
        <Fact name="Engineering domains">
          <Tags tags={p.domains} />
        </Fact>
        <Fact name="Required skills">
          <Tags tags={p.skills} />
        </Fact>
        <Fact name="Equipment">
          {p.equipment.join(", ") || "Requires clarification"}
        </Fact>
        <Fact name="Estimated budget">{money(p)}</Fact>
        <Fact name="Duration and location">
          {p.duration} months · {p.city}
        </Fact>
      </Box>
    </>
  );
}
export function ProjectView({ p }: { p: Project }) {
  const { d, me, account } = useDemo(),
    c = member(d, p.company),
    owner = me?.id === c.id,
    team = teamFor(d, p);
  const ownDept = me?.kind === "faculty" && p.award === me.department;
  const prior = interests(d).find(
    (i) => i.project === p.id && i.student === me?.id,
  );
  const req = d.requests.find(
    (r) => r.project === p.id && r.status === "Awarded",
  );
  return (
    <>
      <Heading
        title={p.title}
        kicker={p.status}
        sub={
          <>
            <Ref id={c.id} /> · {when(p.date)}
          </>
        }
      >
        <SaveItem kind="projects" target={p.id} />
        {owner && (open(p) || p.status === "Draft") && (
          <Go href={projectPath(p) + "/edit"}>
            {p.status === "Draft" ? "Continue draft" : "Edit project"}
          </Go>
        )}
      </Heading>
      {req && <AssignmentSummary p={p} r={req} />}
      <div
        className={
          open(p) &&
          !owner &&
          (!account || me?.kind === "students" || me?.kind === "faculty")
            ? "columns actionable"
            : "columns"
        }
      >
        <div>
          {open(p) && owner && (
            <div className="tools">
              <Go outline href="/mine">
                My projects
              </Go>
              <Go href="#recommendations">
                View recommended departments <ArrowRight />
              </Go>
            </div>
          )}
          {p.award && (
            <Box title="Awarded department">
              <Person x={member(d, p.award)} />
              {req && (ownDept || owner || account?.role === "admin") && (
                <Link className="ref" href={requestPath(req)}>
                  View agreed scope ↗
                </Link>
              )}
              {ownDept && p.status !== "Completed" && (
                <div className="mt-4">
                  <Go href={"/assignments/" + p.id}>
                    {team ? "Modify team" : "Assign team"}
                  </Go>
                </div>
              )}
            </Box>
          )}
          <Brief p={p} />
        </div>
        <div>
          {open(p) && !account && (
            <Box title="Interested in this project?">
              <p className="prose-text">
                Sign in to request a collaboration or ask a supervisor to review
                your interest.
              </p>
              <Go href={"/login?return=" + projectPath(p)}>
                Sign in to collaborate
              </Go>
            </Box>
          )}
          {open(p) && me?.kind === "faculty" && (
            <Box title="Your department">
              <Person x={member(d, me.department)} />
              <Fit p={p} x={member(d, me.department)} />
              <Contact p={p} dept={me.department} />
            </Box>
          )}
          {open(p) && me?.kind === "students" && (
            <Box title="Faculty review">
              <p className="prose-text">
                Ask a supervisor in your department to consider this project.
              </p>
              {prior ? (
                <Go href="/interests">Interest · {prior.status}</Go>
              ) : (
                <Contact p={p} dept={me.department} student />
              )}
            </Box>
          )}
          {p.image && (
            <div className="panel product-figure">
              <Image
                width={600}
                height={390}
                src={"/" + p.image + ".webp"}
                alt={p.figure}
              />
              <span className="kicker">Illustration · {p.figure}</span>
            </div>
          )}
          <Box title="Publishing company">
            <Person x={c} />
            <p className="prose-text">{c.about}</p>
          </Box>
        </div>
      </div>
      {owner && open(p) && (
        <div id="recommendations" className="mt-6">
          <Recommendations p={p} />
        </div>
      )}
    </>
  );
}
const blank: Project = {
  id: "",
  company: "",
  award: "",
  image: "",
  figure: "",
  status: "Draft",
  date: "",
  title: "",
  summary: "",
  problem: "",
  objectives: "",
  deliverables: "",
  domains: [],
  skills: [],
  equipment: [],
  constraints: "",
  budget: "",
  duration: "",
  city: "",
  preferences: "",
  link: "",
};
export function Author({ initial }: { initial?: Project }) {
  const { d, me, save, flash } = useDemo();
  const [p, P] = useState<Project>(
      initial || { ...blank, company: me!.id, city: me!.city },
    ),
    [mode, M] = useState(initial ? "Brief" : "Templates"),
    [answers, A] = useState(["", "", "", "", ""]),
    [preview, V] = useState(false);
  function patch(v: Partial<Project>) {
    P((s) => ({ ...s, ...v }));
  }
  function field(
    k: keyof Project,
    label: string,
    required = false,
    type = "text",
  ) {
    return (
      <Field
        label={label}
        required={required}
        type={type}
        min={1}
        placeholder={
          (
            {
              title: "e.g. Quick-change milling fixture",
              summary:
                "Who faces this problem and how does it affect production?",
              problem:
                "What happens today? Include relevant operating conditions.",
              objectives: "What should the team measure, design or improve?",
              deliverables:
                "e.g. CAD files, measured drawings and a fit report",
              constraints: "Existing interfaces, materials or test limits",
              preferences: "Site visits, samples or access to equipment",
              link: "https://…",
            } as Partial<Record<keyof Project, string>>
          )[k]
        }
        v={String(p[k])}
        set={(v) => patch({ [k]: v })}
      />
    );
  }
  function persist(publish: boolean) {
    const item = { ...p, id: p.id || uid() };
    if (
      save(
        saveProject(item, publish),
        publish ? "Project published" : "Draft saved",
        projectPath(item),
      )
    )
      V(false);
  }
  const hints = suggest([p.title, p.problem, p.summary].join(" "));
  const changed = initial && initial.status !== "Draft";
  return (
    <>
      <Heading
        title={initial ? "Edit project" : "Create project"}
        kicker="Industry workspace"
        sub="Start with a real problem. Use a template or guided questions if you are unsure of the technical requirements. Save a draft after naming your project."
      />
      {!initial && (
        <div className="tabs mb-5">
          {["Templates", "Manual", "Guided"].map((s) => (
            <button
              key={s}
              aria-pressed={mode === s || (mode === "Brief" && s === "Manual")}
              onClick={() => M(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {mode === "Templates" ? (
        <Box title="Start with an engineering template">
          <p className="fine mt-3">
            Choose a ready-made example, write your own with Manual, or answer
            five simple questions with Guided. If you are new to engineering
            project briefs, Guided is a good place to start.
          </p>
          <div className="tile-grid mt-4">
            {templates.map((t, i) => (
              <button
                className="template"
                key={t[0]}
                onClick={() => {
                  patch({
                    title: t[0] + " project",
                    summary:
                      t[0] + " study for a supervised final year team. " + t[2],
                    problem: [
                      "Operators manually count parts between cycles. The transfer station needs a repeatable sequence.",
                      "The existing board does not fit the new enclosure. Connector positions must remain accessible.",
                      "An imported part is worn and no manufacturing drawing is available.",
                      "A heavy mounting plate makes changeovers difficult. The mating surfaces must stay in place.",
                      "A sensor signal fluctuates on the bench. The team needs a record of readings over time.",
                      "Inspection results vary by shift as lighting changes across the production line.",
                      "Parts arrive in mixed orientations and the current gripper slips during transfer.",
                      "A shared meter hides the consumption of individual machines during idle periods.",
                      "A support deflects under load. The team needs to compare simulated and measured movement.",
                    ][i],
                    objectives: t[2],
                    deliverables: t[3],
                    domains: [domains[t[1]]],
                    skills: split(t[4]),
                    equipment: [t[5]],
                    duration: "6",
                  });
                  M("Brief");
                }}
              >
                <strong>{t[0]}</strong>
                <p>{t[2]}</p>
                <ArrowRight size={18} />
              </button>
            ))}
          </div>
        </Box>
      ) : mode === "Guided" ? (
        <Box title="Turn a problem into a brief">
          <p className="prose-text">
            This rule-based drafting tool organizes your answers and suggests
            tags. Missing specifications are flagged for clarification.
          </p>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const [machine, issue, change, limits, success] = answers.map(
                (a) => a.trim() || "Requires clarification",
              );
              patch({
                title: machine,
                summary: issue,
                problem: machine + " — " + issue,
                objectives: change,
                constraints: limits,
                deliverables: success,
                ...suggest(answers.join(" ")),
              });
              M("Brief");
            }}
          >
            {[
              "What process or machine is causing a problem?",
              "What is currently happening?",
              "What improvement is required?",
              "What constraints exist?",
              "What outcome would be successful?",
            ].map((label, i) => (
              <Field
                key={i}
                required={i < 2}
                label={label}
                v={answers[i]}
                set={(v) => A(answers.map((s, j) => (i === j ? v : s)))}
              />
            ))}
            <Button>Generate editable brief</Button>
          </form>
        </Box>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (!p.skills.length || !p.domains.length)
              return flash("Add a domain and a technical skill.");
            V(true);
          }}
        >
          <div className="author-index">
            <a href="#brief">1. Describe the problem</a>
            <a href="#technical">2. Skills &amp; requirements</a>
            <a href="#terms">3. Budget &amp; timeline</a>
            <span>4. Review &amp; publish</span>
          </div>
          <div id="brief">
            <Box title="Engineering brief">
              <p className="fine mt-3">
                Fields marked * are required to publish. Check example text,
                equipment and duration against your actual process.
              </p>
              <div className="form-grid">
                {field("title", "Project title", true)}
                {field("city", "Location", true)}
                {field("summary", "Plain-language description", true, "area")}
                {field("problem", "Technical problem statement", true, "area")}
                {field("objectives", "Engineering objectives", true, "area")}
                {field(
                  "deliverables",
                  "Expected deliverables (what should the team produce?)",
                  true,
                  "area",
                )}
              </div>
            </Box>
          </div>
          <div id="technical">
            <Box title="Technical requirements">
              <p className="fine mt-3">
                Choose at least one domain and one skill. Press Enter to add
                your own. Equipment is optional.
              </p>
              {!!(hints.skills.length + hints.domains.length) && (
                <div className="suggestion">
                  Suggested from your description ·{" "}
                  {[...hints.domains, ...hints.skills].join(", ")}{" "}
                  <button
                    type="button"
                    className="ref"
                    onClick={() =>
                      patch({
                        domains: unique([...p.domains, ...hints.domains]),
                        skills: unique([...p.skills, ...hints.skills]),
                      })
                    }
                  >
                    Add suggestions
                  </button>
                </div>
              )}
              <div className="form-grid">
                <Chips
                  label="Engineering domains"
                  values={p.domains}
                  choices={domains}
                  set={(domains) => patch({ domains })}
                />
                <Chips
                  label="Required skills"
                  values={p.skills}
                  choices={d.taxonomy
                    .filter((x) => x.kind === "skill")
                    .map((x) => x.name)}
                  set={(skills) => patch({ skills })}
                />
                <Chips
                  label="Required equipment"
                  values={p.equipment}
                  set={(equipment) => patch({ equipment })}
                />
                {field("constraints", "Technical constraints", false, "area")}
              </div>
            </Box>
          </div>
          <div id="terms">
            <Box title="Collaboration">
              <div className="form-grid">
                {field("budget", "Estimated budget (PKR)", false, "number")}
                {field(
                  "duration",
                  "Expected duration (months)",
                  true,
                  "number",
                )}
                {field(
                  "preferences",
                  "Collaboration preferences",
                  false,
                  "area",
                )}
                {field("link", "Supporting link", false, "url")}
              </div>
            </Box>
          </div>
          {changed && (
            <p className="notice">
              Publishing edits will require both parties to confirm the updated
              scope and acknowledgement again.
            </p>
          )}
          <div className="tools savebar">
            <Button>Preview project</Button>
            {!changed && (
              <Button
                type="button"
                variant="outline"
                onClick={() => persist(false)}
              >
                Save draft
              </Button>
            )}
            <Link href="/mine">Cancel</Link>
          </div>
        </form>
      )}
      {preview && (
        <Modal title={p.title} close={() => V(false)}>
          <div className="stack mt-4">
            <Brief p={p} />
            <div className="tools">
              <Button onClick={() => persist(true)}>
                {changed ? "Publish changes" : "Publish project"}
              </Button>
              <Button variant="outline" onClick={() => V(false)}>
                Keep editing
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
