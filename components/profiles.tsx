"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MapPin, Pencil, Plus } from "lucide-react";
import {
  type Profile,
  type Experience,
  type Patent,
  type Project,
  stages,
  imageNames,
  member,
  linked,
  canManage,
  uid,
  uni,
  teamFor,
  unique,
  split,
  when,
} from "@/lib/data";
import { domains } from "@/lib/engineering";
import { portfolio, saveProfile } from "@/lib/actions";
import { useDemo } from "./demo-state";
import { Button } from "./ui/button";
import { Tags, Modal } from "./modal";
import {
  Box,
  Go,
  More,
  Heading,
  Empty,
  Fact,
  External,
  Field,
  Chips,
  Mark,
  Cover,
  Status,
  Ref,
  Person,
  Work,
  Confirm,
  Query,
  Unavailable,
} from "./common";
import { ResearchAction, SaveItem } from "./opportunities";
import { Contact } from "./collaboration";
import { open as availableProject } from "@/lib/data";
import { useEffect } from "react";
function Invite({ id }: { id: string }) {
  const { d, me } = useDemo(),
    [selected, S] = useState("");
  if (me?.kind !== "industries") return null;
  const projects = d.projects.filter(
    (p) => p.company === me.id && availableProject(p),
  );
  const p = projects.find((p) => p.id === selected) || projects[0];
  return (
    <Box title="Invite this department">
      <div className="stack mt-4">
        {p ? (
          <>
            <label className="control">
              Your open project
              <select
                className="field"
                value={p.id}
                onChange={(e) => S(e.target.value)}
              >
                {projects.map((v) => (
                  <option value={v.id} key={v.id}>
                    {v.title}
                  </option>
                ))}
              </select>
            </label>
            <Contact key={p.id} p={p} dept={id} />
          </>
        ) : (
          <Go href="/create">Create project</Go>
        )}
      </div>
    </Box>
  );
}
const labels: Record<string, string> = {
  designation: "Designation",
  representative: "Company representative",
  products: "Products & services",
  sector: "Industry sector",
  size: "Company size",
  operations: "Engineering operations",
  programs: "Academic programs",
  education: "Education & qualifications",
  cycle: "Academic cycle",
  teams: "Available student teams",
  start: "Expected start",
  duration: "Preferred duration (months)",
  contact: "Professional contact",
  research: "Research & technical interests",
  availability: "Availability",
  website: "Website or portfolio",
  specialization: "Specialization",
  achievements: "Selected achievements",
  github: "GitHub",
  linkedin: "LinkedIn",
  languages: "Programming languages",
  hardware: "Hardware & competencies",
  career: "Career interests",
  certifications: "Certifications",
  headline: "Professional headline",
  degree: "Degree program",
  year: "Academic year",
  graduation: "Graduation year",
};
const links = ["github", "linkedin", "website"];
const plural = ["departments", "industries"];
function Edit({ x, cancel }: { x: Profile; cancel: () => void }) {
  const { d, save, flash } = useDemo();
  const [v, V] = useState(x);
  const dirty = JSON.stringify(v) !== JSON.stringify(x);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    function navigate(e: MouseEvent) {
      if (
        e.target instanceof Element &&
        e.target.closest("a[href]") &&
        !confirm("Discard unsaved profile changes?")
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", navigate, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", navigate, true);
    };
  }, [dirty]);
  const patch = (u: Partial<Profile>) => V((s) => ({ ...s, ...u }));
  const dept = x.kind === "departments";
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (save(saveProfile(v), "Profile saved")) cancel();
      }}
    >
      <Heading title={dept ? "Edit department" : "Edit profile"} sub={x.name}>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (!dirty || confirm("Discard unsaved profile changes?")) cancel();
          }}
        >
          Cancel
        </Button>
      </Heading>
      <Box title="Profile information">
        <div className="form-grid">
          <Field
            required
            label={
              x.kind === "industries"
                ? "Company name"
                : dept
                  ? "Department name"
                  : "Full name"
            }
            v={v.name}
            set={(name) => patch({ name })}
          />
          <Field
            required
            label="Location"
            v={v.city}
            set={(city) => patch({ city })}
          />
          <Field
            required
            type="area"
            label="About"
            v={v.about}
            set={(about) => patch({ about })}
          />
          {Object.keys(v.fields).map((k) => (
            <Field
              key={k}
              label={labels[k]}
              v={v.fields[k]}
              set={(value) => patch({ fields: { ...v.fields, [k]: value } })}
              options={
                k === "availability" ? ["Available", "At capacity"] : undefined
              }
              required={[
                "representative",
                "designation",
                "sector",
                "teams",
                "duration",
                "graduation",
              ].includes(k)}
              min={k === "graduation" ? 2020 : k === "teams" ? 0 : 1}
              max={k === "graduation" ? 2100 : undefined}
              type={
                links.includes(k)
                  ? "url"
                  : ["duration", "teams", "graduation"].includes(k)
                    ? "number"
                    : ["operations", "achievements", "research"].includes(k)
                      ? "area"
                      : "text"
              }
            />
          ))}
        </div>
      </Box>
      <Box title="Expertise">
        <div className="form-grid">
          <Chips
            label="Engineering domains"
            choices={domains}
            values={v.domains}
            set={(domains) => patch({ domains })}
          />
          <Chips
            label="Technical skills"
            choices={d.taxonomy
              .filter((t) => t.kind === "skill")
              .map((t) => t.name)}
            values={v.skills}
            set={(skills) => patch({ skills })}
          />
        </div>
      </Box>
      {dept && (
        <>
          <Box title="Laboratories & facilities">
            {v.labs.map((l, i) => (
              <div key={l.id} className="form-grid rule">
                <Field
                  label="Laboratory name"
                  required
                  v={l.name}
                  set={(name) =>
                    patch({
                      labs: v.labs.map((a) => (a === l ? { ...a, name } : a)),
                    })
                  }
                />
                <Field
                  label="Facilities and equipment"
                  required
                  v={l.description}
                  set={(description) =>
                    patch({
                      labs: v.labs.map((a) =>
                        a === l ? { ...a, description } : a,
                      ),
                    })
                  }
                />
                <button
                  className="ref"
                  type="button"
                  onClick={() => patch({ labs: v.labs.filter((a) => a !== l) })}
                >
                  Remove lab {i + 1}
                </button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                patch({
                  labs: [...v.labs, { id: uid(), name: "", description: "" }],
                })
              }
            >
              Add lab
            </Button>
          </Box>
          <Box title="Featured students">
            <p className="fine">
              Choose up to four students for public display. Assigned students
              remain visible to their teams.
            </p>
            {d.profiles
              .filter((s) => s.kind === "students" && s.department === x.id)
              .map((s) => (
                <label className="checkline" key={s.id}>
                  <input
                    type="checkbox"
                    checked={v.featured.includes(s.id)}
                    onChange={(e) => {
                      if (e.target.checked && v.featured.length === 4)
                        return flash("Choose up to four students.");
                      patch({
                        featured: e.target.checked
                          ? [...v.featured, s.id]
                          : v.featured.filter((id) => id !== s.id),
                      });
                    }}
                  />
                  {s.name}
                </label>
              ))}
          </Box>
        </>
      )}
      <div className="tools savebar">
        <Button>Save changes</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (!dirty || confirm("Discard unsaved profile changes?")) cancel();
          }}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
function RecordEditor({
  item,
  close,
}: {
  item: Experience | Patent;
  close: () => void;
}) {
  const { d, save } = useDemo();
  const [v, V] = useState(item);
  const patent = "team" in v;
  function field(
    k: string,
    label: string,
    type = "text",
    options?: string[],
    required = true,
  ) {
    return (
      <Field
        label={label}
        v={String(v[k as keyof typeof v])}
        required={required}
        type={type}
        options={options}
        set={(value) => V({ ...v, [k]: value })}
      />
    );
  }
  return (
    <Modal title={patent ? "Research listing" : "Experience"} close={close}>
      <form
        className="stack mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (save(portfolio(v), "Record saved")) close();
        }}
      >
        {field("title", "Title")}
        {field(
          "description",
          patent ? "Technology description" : "Description",
          "area",
        )}
        {patent ? (
          <>
            {field("team", "Inventor or research team")}
            {field("domain", "Engineering domain", "text", domains)}
            {field("problem", "Problem addressed", "area")}
            {field("applications", "Industrial applications")}
            {field("status", "Commercialization status", "text", [...stages])}
          </>
        ) : (
          <>
            {field("start", "Start date", "month")}
            {field("end", "End date", "month", undefined, false)}
            <Chips
              label="Skills"
              values={v.skills}
              set={(skills) => V({ ...v, skills })}
            />
            {field("contribution", "Individual contribution", "area")}
            {field("link", "Portfolio link", "url", undefined, false)}
            {member(d, v.owner).kind === "departments" && (
              <label className="control">
                Faculty supervisor
                <select
                  className="field"
                  value={v.faculty}
                  onChange={(e) => V({ ...v, faculty: e.target.value })}
                >
                  <option value="">Unspecified</option>
                  {d.profiles
                    .filter(
                      (f) => f.kind === "faculty" && f.department === v.owner,
                    )
                    .map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                </select>
              </label>
            )}
          </>
        )}
        <label className="control">
          Illustration
          <select
            className="field"
            value={v.image}
            onChange={(e) => V({ ...v, image: e.target.value })}
          >
            {Object.entries(imageNames).map(([k, name]) => (
              <option key={k} value={k}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <Button>Save {patent ? "listing" : "experience"}</Button>
      </form>
    </Modal>
  );
}
function Records({ x, patents = false }: { x: Profile; patents?: boolean }) {
  const { d, save } = useDemo(),
    editable =
      canManage(d, x.id) && ["students", "departments"].includes(x.kind);
  const [editing, set] = useState<Experience | Patent>();
  const items = patents
    ? d.patents.filter((e) => e.owner === x.id)
    : d.experiences.filter((e) => e.owner === x.id || e.faculty === x.id);
  const blank = { owner: x.id, title: "", description: "", image: "gearbox" };
  return (
    <Box
      title={
        patents
          ? "Research & patents"
          : x.kind === "faculty"
            ? "Supervised FYPs"
            : "Experience portfolio"
      }
      action={
        editable && (
          <button
            className="ref inline-flex gap-1 items-center"
            onClick={() =>
              set(
                patents
                  ? {
                      ...blank,
                      id: uid(),
                      domain: "",
                      applications: "",
                      status: "Research prototype",
                      problem: "",
                      team: "",
                    }
                  : {
                      ...blank,
                      id: uid(),
                      start: "",
                      end: "",
                      skills: [],
                      contribution: "",
                      link: "",
                      faculty: "",
                    },
              )
            }
          >
            <Plus size={15} />
            Add {patents ? "listing" : "experience"}
          </button>
        )
      }
    >
      {!items.length && (
        <Empty>
          {editable ? "Add a record to showcase your work." : "No entries yet."}
        </Empty>
      )}
      {items.map((e) => (
        <div key={e.id} className="record rule">
          <Image src={"/" + e.image + ".webp"} alt="" width={112} height={75} />
          <div>
            {"team" in e ? (
              <>
                <Status s={e.status} />
                <h3>
                  <Link className="ref" href={"/patents/" + e.id}>
                    {e.title} ↗
                  </Link>
                </h3>
                <p>{e.description}</p>
              </>
            ) : (
              <>
                <small>
                  {x.kind === "students"
                    ? "Self-reported"
                    : "Department record"}{" "}
                  · {e.start} – {e.end || "Present"}
                </small>
                <h3>{e.title}</h3>
                <p>
                  {e.description} {e.contribution}
                </p>
                <Tags tags={e.skills} />
                {e.faculty && <Ref id={e.faculty} />}
                <External href={e.link}>Portfolio</External>
              </>
            )}
            {editable && (
              <div className="tools mt-3">
                <Button variant="outline" onClick={() => set(e)}>
                  Edit
                </Button>
                <Confirm
                  outline
                  label="Delete"
                  run={() => save(portfolio(e, true), "Record deleted")}
                >
                  Remove “{e.title}” from the profile?
                </Confirm>
              </div>
            )}
          </div>
        </div>
      ))}
      {editing && <RecordEditor item={editing} close={() => set(undefined)} />}
    </Box>
  );
}
function Connected({
  projects,
  title,
}: {
  projects: Project[];
  title: string;
}) {
  const { d } = useDemo();
  return (
    <Box title={title}>
      {projects.length ? (
        projects.map((p) => {
          const team = teamFor(d, p);
          return (
            <div key={p.id}>
              <Work p={p} />
              <div className="linked-work">
                <p>{p.objectives}</p>
                <Tags tags={p.skills} />
              </div>
              {p.award && (
                <div className="fine pb-3">
                  Department · <Ref id={p.award} />
                  {team && (
                    <>
                      {" "}
                      · Supervisor · <Ref id={team.supervisor} />
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })
      ) : (
        <Empty>No linked projects yet.</Empty>
      )}
    </Box>
  );
}
export function ProfileView({
  x,
  start = "Overview",
}: {
  x: Profile;
  start?: string;
}) {
  const { d } = useDemo();
  const [editing, E] = useState(false),
    [tab, T] = useState(start);
  const dept = x.kind === "departments",
    industry = x.kind === "industries",
    student = x.kind === "students",
    staff = d.profiles.filter(
      (p) => p.kind === "faculty" && p.department === x.id,
    ),
    editable = canManage(d, x.id);
  const all = linked(d, x).filter((p) => p.status !== "Draft");
  const current = all.filter(
    (p) => p.status !== "Completed" && p.status !== "Closed",
  );
  const f = x.fields;
  if (editing && editable) return <Edit x={x} cancel={() => E(false)} />;
  const tabs = [
    "Overview",
    "Projects",
    "Experience",
    ...(dept ? ["Faculty", "Facilities", "Featured students", "Research"] : []),
  ];
  const show = (s: string) => tab === "Overview" || tab === s;
  const title = industry
    ? f.sector
    : dept
      ? uni(d, x)
      : student
        ? f.headline
        : f.designation;
  return (
    <div className="stack">
      <section className="profile-head">
        <Cover n={x.cover} />
        <div className="profile-top">
          <Mark x={x} />
          <div className="flex-1">
            <div className="kicker">
              {industry
                ? "Industry"
                : dept
                  ? "Department"
                  : student
                    ? "Student"
                    : "Faculty"}
            </div>
            <h1>{x.name}</h1>
            <p>{title}</p>
            {x.department && (
              <div className="fine">
                <Ref id={x.department} />
              </div>
            )}
            <div className="meta">
              <MapPin size={15} />
              {x.city}
              {f.size && " · " + f.size}
              {f.availability && <Status s={f.availability} />}
            </div>
          </div>
          {dept && <SaveItem kind="departments" target={x.id} />}
          {editable && (
            <Button
              variant="outline"
              onClick={() => {
                E(true);
                window.scrollTo(0, 0);
              }}
            >
              <Pencil />
              {dept ? "Edit department" : "Edit profile"}
            </Button>
          )}
        </div>
        <div className="profile-facts">
          <span>
            {industry
              ? f.representative
              : dept
                ? f.teams + " available teams"
                : student
                  ? f.degree
                  : f.specialization}
          </span>
          <span>
            {all.length}{" "}
            {industry
              ? "published"
              : dept
                ? "awarded"
                : student
                  ? "assigned"
                  : "supervised"}{" "}
            project{all.length === 1 ? "" : "s"}
          </span>
          <span>
            {dept
              ? x.labs.length + " laboratories"
              : industry
                ? x.domains.length + " engineering interests"
                : student
                  ? "Class of " + f.graduation
                  : f.education}
          </span>
        </div>
        <div className="profile-tabs">
          {tabs.map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => T(t)}>
              {t}
            </button>
          ))}
        </div>
      </section>
      <div className="columns">
        <div>
          {tab === "Overview" && (
            <Box title={industry ? "About the company" : "About"}>
              <p className="prose-text">{x.about}</p>
              {[
                "products",
                "operations",
                "programs",
                "research",
                "specialization",
                "career",
                "achievements",
              ].map((k) => (
                <Fact key={k} name={labels[k]}>
                  {f[k]}
                </Fact>
              ))}
            </Box>
          )}
          {dept && show("Facilities") && (
            <Box title="Laboratories & facilities">
              {x.labs.map((l) => (
                <Fact key={l.id} name={l.name}>
                  {l.description}
                </Fact>
              ))}
              {!x.labs.length && <Empty />}
            </Box>
          )}
          {show("Projects") &&
            (industry ? (
              <Box
                title="Published projects"
                action={editable && <More href="/create">Create project</More>}
              >
                {[
                  "Open",
                  "Under Discussion",
                  "Awarded",
                  "Ongoing",
                  "Completed",
                  "Closed",
                ].map((status) => {
                  const rows = all.filter((p) => p.status === status);
                  return rows.length ? (
                    <div key={status}>
                      <h3 className="mt-5">{status}</h3>
                      {rows.map((p) => (
                        <Work
                          key={p.id}
                          p={p}
                          sub={when(p.date) + " · " + p.duration + " months"}
                        />
                      ))}
                    </div>
                  ) : null;
                })}
              </Box>
            ) : (
              <Connected
                title={
                  student
                    ? "Assigned projects"
                    : dept
                      ? "Current collaborations"
                      : "Supervised projects"
                }
                projects={current}
              />
            ))}
          {show("Experience") && (
            <>
              <Connected
                title={
                  industry
                    ? "Past academic collaborations"
                    : "Completed on SYNAPSE"
                }
                projects={all.filter((p) => p.status === "Completed")}
              />
              {!industry && <Records x={x} />}
            </>
          )}
          {dept && show("Faculty") && (
            <Box title="Faculty">
              {staff.map((p) => (
                <Person key={p.id} x={p} />
              ))}
            </Box>
          )}
          {dept && show("Featured students") && (
            <Box title="Featured students">
              <p className="fine">
                Selected by this department. This selection does not indicate a
                ranking.
              </p>
              {x.featured.map((id) => (
                <Person key={id} x={member(d, id)} />
              ))}
            </Box>
          )}
          {dept && show("Research") && <Records x={x} patents />}
        </div>
        <div>
          {dept && <Invite id={x.id} />}
          {dept && (
            <Box title="FYP availability">
              <Fact name="Student teams">{f.teams + " available"}</Fact>
              <Fact name="Academic cycle">
                {f.cycle + " · Starts " + f.start}
              </Fact>
              <Fact name="Preferred duration">{f.duration + " months"}</Fact>
              <Fact name="Available supervisors">
                {staff
                  .filter((p) => p.fields.availability === "Available")
                  .map((p) => p.name)
                  .join(", ") || "None available"}
              </Fact>
            </Box>
          )}
          {student && (
            <Box title="Education">
              <Fact name="Degree">{f.degree}</Fact>
              <Fact name="Academic year">
                {f.year + " · Class of " + f.graduation}
              </Fact>
            </Box>
          )}
          <Box
            title={industry ? "Engineering interests" : "Technical expertise"}
          >
            <Fact name="Domains">
              <Tags tags={x.domains} />
            </Fact>
            {!!x.skills.length && (
              <Fact name={student ? "Software, tools & skills" : "Skills"}>
                <Tags tags={x.skills} />
              </Fact>
            )}
            {["languages", "hardware"].map(
              (k) =>
                f[k] && (
                  <Fact key={k} name={labels[k]}>
                    <Tags tags={split(f[k])} />
                  </Fact>
                ),
            )}
          </Box>
          <Box
            title={
              plural.includes(x.kind) ? "Organization" : "Professional details"
            }
          >
            {[
              "representative",
              "designation",
              "education",
              "certifications",
              "contact",
            ].map((k) => (
              <Fact key={k} name={labels[k]}>
                {f[k]}
              </Fact>
            ))}
            {links.map(
              (k) =>
                f[k] && (
                  <div key={k} className="mt-3">
                    <External href={f[k]}>{labels[k]}</External>
                  </div>
                ),
            )}
          </Box>
        </div>
      </div>
    </div>
  );
}
export function Patents({ id }: { id: string }) {
  const { d } = useDemo(),
    [q, Q] = useState(""),
    [domain, D] = useState(""),
    [status, S] = useState("");
  const p = d.patents.find((x) => x.id === id);
  if (id)
    return p ? (
      <>
        <Heading title={p.title} sub={<Ref id={p.owner} />}>
          <div className="tools">
            <SaveItem kind="patents" target={p.id} />
            <Go href="/patents" outline>
              All research
            </Go>
          </div>
        </Heading>
        <div className="columns">
          <Box title="Technology overview">
            <Fact name="Problem">{p.problem}</Fact>
            <Fact name="Technology">{p.description}</Fact>
            <Fact name="Industrial applications">{p.applications}</Fact>
            <Fact name="Research team">{p.team}</Fact>
            <Fact name="Domain">{p.domain}</Fact>
            <ResearchAction p={p} />
          </Box>
          <Box title="Commercialization">
            <Image
              src={"/" + p.image + ".webp"}
              alt={p.title}
              width={280}
              height={190}
              className="mx-auto my-5"
            />
            <Status s={p.status} />
            <Fact name="Department contact">
              <Ref id={p.owner} />
              <p className="fine">{member(d, p.owner).fields.contact}</p>
            </Fact>
          </Box>
        </div>
      </>
    ) : (
      <Unavailable />
    );
  const rows = d.patents.filter(
    (p) =>
      (!domain || p.domain === domain) &&
      (!status || p.status === status) &&
      [
        p.title,
        p.team,
        p.description,
        p.problem,
        p.domain,
        p.applications,
        uni(d, member(d, p.owner)),
        member(d, p.owner).name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <>
      <Heading
        title="Patent marketplace"
        sub="Explore fictional university inventions and research available for collaboration."
      />
      <div className="tools mb-6">
        <Query value={q} set={Q} placeholder="Search research" />
        {[
          [domain, D, unique(d.patents.map((p) => p.domain)), "domains"],
          [status, S, stages, "stages"],
        ].map(([v, set, options, label]) => (
          <select
            key={String(label)}
            aria-label={String(label)}
            className="field"
            value={String(v)}
            onChange={(e) => (set as typeof D)(e.target.value)}
          >
            <option value="">All {String(label)}</option>
            {(options as string[]).map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ))}
      </div>
      <div className="tools mb-4">
        <span className="fine">{rows.length} research listings</span>
        {(q || domain || status) && (
          <button
            className="ref"
            onClick={() => {
              Q("");
              D("");
              S("");
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      <div className="tile-grid research">
        {rows.map((p) => (
          <section key={p.id} className="panel">
            <Image
              src={"/" + p.image + ".webp"}
              alt=""
              width={200}
              height={133}
              className="mx-auto mb-4"
            />
            <Status s={p.status} />
            <h2 className="my-4">
              <Link href={"/patents/" + p.id}>{p.title}</Link>
            </h2>
            <Ref id={p.owner} />
            <p className="prose-text">{p.description}</p>
            <p className="fine mb-4">
              {p.applications} · {p.domain}
            </p>
            <div className="tools mt-auto">
              <Go href={"/patents/" + p.id} outline>
                View listing
              </Go>
              <SaveItem kind="patents" target={p.id} />
            </div>
          </section>
        ))}
      </div>
      {!rows.length && <Empty>Try another topic or stage.</Empty>}
    </>
  );
}
