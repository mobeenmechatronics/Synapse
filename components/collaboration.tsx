"use client";
import { useState } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import {
  progress,
  type Project,
  type Request,
  type Profile,
  type Interest,
  type Scope,
  type DB,
  member,
  projectBy,
  projectPath,
  requestPath,
  when,
  open,
  live,
  canManage,
  linked,
  teamFor,
  side,
  incoming,
  inbox,
  interests,
  ready,
  personName,
  uni,
  unique,
} from "@/lib/data";
import {
  assign,
  express,
  negotiate,
  respond,
  review,
  send,
} from "@/lib/actions";
import { useDemo } from "./demo-state";
import { Button } from "./ui/button";
import { Modal, Tags } from "./modal";
import {
  Box,
  Go,
  Heading,
  Empty,
  Fact,
  Field,
  Mark,
  Status,
  Ref,
  Person,
  Work,
  Confirm,
  Query,
  Unavailable,
  Row,
} from "./common";

function staff(d: DB, id: string) {
  return d.profiles.filter((f) => f.kind === "faculty" && f.department === id);
}
function Supervisor({
  dept,
  value,
  set,
  label = "Faculty supervisor",
}: {
  dept: string;
  value: string;
  set: (v: string) => void;
  label?: string;
}) {
  const { d } = useDemo();
  return (
    <label className="control">
      {label}
      <select
        className="field"
        value={value}
        onChange={(e) => set(e.target.value)}
      >
        <option value="">Choose a faculty member</option>
        {staff(d, dept).map((f) => (
          <option key={f.id} value={f.id}>
            {f.name} · {f.fields.specialization}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Contact({
  p,
  dept,
  student = false,
}: {
  p: Project;
  dept: string;
  student?: boolean;
}) {
  const { d, me, save } = useDemo(),
    [show, S] = useState(false),
    [message, M] = useState(""),
    [faculty, F] = useState("");
  const existing = inbox(d).find(
    (r) => r.department === dept && r.project === p.id && live(r),
  );
  if (!open(p)) return null;
  if (existing && !student)
    return (
      <Go outline href={requestPath(existing)}>
        {existing.status} request
      </Go>
    );
  const industry = me?.kind === "industries";
  const label = student
    ? "Express interest"
    : industry
      ? "Send collaboration request"
      : "Request collaboration";
  return (
    <>
      <Button onClick={() => S(true)}>
        <Send />
        {label}
      </Button>
      {show && (
        <Modal title={label} close={() => S(false)}>
          <form
            className="stack mt-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (
                save(
                  student
                    ? express(p.id, faculty, message)
                    : send(p.id, dept, message),
                  student ? "Interest sent for faculty review" : "Request sent",
                  student ? "/interests" : "/requests",
                )
              )
                S(false);
            }}
          >
            <b>{p.title}</b>
            <p className="fine">
              {member(d, p.company).name} · {member(d, dept).name} ·{" "}
              {uni(d, member(d, dept))}
            </p>
            {student && (
              <Supervisor
                dept={dept}
                value={faculty}
                set={F}
                label="Reviewing faculty member"
              />
            )}
            <Field
              required
              type="area"
              label={
                student
                  ? "Your interest and relevant skills"
                  : industry
                    ? "Collaboration message"
                    : "Department proposal"
              }
              v={message}
              set={M}
            />
            <Button disabled={!message.trim() || (student && !faculty)}>
              {student ? "Submit interest" : "Send request"}
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}
export const needsAction = (d: DB, r: Request) =>
  r.status === "Pending"
    ? incoming(d, r)
    : r.status === "Accepted"
      ? !!side(d, r) &&
        (!r.signed.includes(side(d, r)) ||
          (side(d, r) === "industry" && ready(r)))
      : r.status === "Awarded" &&
        side(d, r) === "faculty" &&
        !teamFor(d, projectBy(d, r.project));
export function RequestLink({ r }: { r: Request }) {
  const { d, account } = useDemo(),
    p = projectBy(d, r.project),
    dep = member(d, r.department),
    c = member(d, p.company);
  return (
    <Row
      title={p.title}
      href={requestPath(r)}
      left={<Mark x={account?.role === "industry" ? dep : c} />}
      sub={
        (account?.role === "admin"
          ? r.fromIndustry
            ? "Industry initiated"
            : "Faculty initiated"
          : incoming(d, r)
            ? "Incoming"
            : "Outgoing") +
        " · " +
        c.name +
        " · " +
        dep.name +
        " · " +
        uni(d, dep) +
        " · " +
        when(r.date) +
        " · " +
        progress(d, r).next
      }
      status={r.status}
    />
  );
}
export function Requests() {
  const { d, account } = useDemo(),
    [q, Q] = useState(""),
    [direction, D] = useState("All"),
    [status, S] = useState("");
  const admin = account?.role === "admin";
  const rows = inbox(d).filter((r) => {
    const p = projectBy(d, r.project),
      x = member(d, r.department);
    return (
      (!status || r.status === status) &&
      (direction === "All" ||
        (direction === "Needs action"
          ? needsAction(d, r)
          : incoming(d, r) === (direction === "Incoming"))) &&
      [
        p.title,
        x.name,
        uni(d, x),
        member(d, p.company).name,
        member(d, r.by).name,
        r.message,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase())
    );
  });
  return (
    <>
      <Heading
        title="Collaboration requests"
        sub={
          account?.role === "faculty"
            ? "Shared by all faculty in your department."
            : "Open a request to review its message, terms and next steps."
        }
      >
        {account?.role === "faculty" && (
          <Go href="/interests">Student interest</Go>
        )}
      </Heading>
      {!admin && (
        <div className="profile-tabs">
          {["All", "Incoming", "Outgoing", "Needs action"].map((x) => (
            <button key={x} aria-pressed={direction === x} onClick={() => D(x)}>
              {x}
            </button>
          ))}
        </div>
      )}
      <div className="tools my-5">
        <Query value={q} set={Q} placeholder="Search requests" />
        <select
          className="field"
          value={status}
          onChange={(e) => S(e.target.value)}
          aria-label="Request status"
        >
          <option value="">All statuses</option>
          {[
            "Pending",
            "Accepted",
            "Declined",
            "Withdrawn",
            "Awarded",
            "Closed",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <Box title={rows.length + " requests"}>
        {rows.map((r) => (
          <RequestLink key={r.id} r={r} />
        ))}
        {!rows.length && <Empty>No matching requests.</Empty>}
      </Box>
    </>
  );
}
function Terms({ r }: { r: Request }) {
  const { d, save } = useDemo(),
    [draft, set] = useState<Scope>();
  const p = projectBy(d, r.project),
    actor = side(d, r),
    can = actor && r.status === "Accepted";
  const names = {
    approach: "Department approach",
    outputs: "Agreed deliverables",
    timeline: "Expected timeline",
    resources: "Budget or resources",
    notes: "Discussion notes",
  };
  const keys = Object.keys(names) as (keyof typeof names)[];
  const complete = [
    r.scope.approach,
    r.scope.outputs,
    r.scope.timeline,
    r.scope.resources,
  ].every((x) => x.trim());
  return (
    <>
      <div id="scope">
        <Box
          title={r.confirmed.length === 2 ? "Agreed scope" : "Proposed scope"}
          action={
            can &&
            !draft && (
              <Button variant="outline" onClick={() => set(r.scope)}>
                Edit scope
              </Button>
            )
          }
        >
          {draft && can ? (
            <form
              className="stack mt-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  save(
                    negotiate(r.id, "scope", draft),
                    "Scope updated. Both parties must reconfirm.",
                  )
                )
                  set(undefined);
              }}
            >
              <p className="notice">
                Editing the scope clears both parties’ confirmations and
                agreement acknowledgements.
              </p>
              {keys.map((k) => (
                <Field
                  key={k}
                  label={names[k]}
                  type={k === "resources" || k === "timeline" ? "text" : "area"}
                  v={draft[k]}
                  required={k !== "notes"}
                  set={(v) => set({ ...draft, [k]: v })}
                />
              ))}
              <Supervisor
                dept={r.department}
                label="Proposed supervisor"
                value={draft.supervisor}
                set={(supervisor) => set({ ...draft, supervisor })}
              />
              <div className="tools">
                <Button>Save scope</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => set(undefined)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <>
              {keys.map((k) => (
                <Fact key={k} name={names[k]}>
                  {r.scope[k] || "To be agreed"}
                </Fact>
              ))}
              <Fact name="Proposed supervisor">
                {r.scope.supervisor ? (
                  <Ref id={r.scope.supervisor} />
                ) : (
                  "To be agreed"
                )}
              </Fact>
            </>
          )}
        </Box>
      </div>
      <div id="agreement">
        <Box title="Scope & agreement">
          <p className="prose-text">
            Both parties agree to keep shared materials confidential and settle
            ownership and licensing before use. This demo NDA/IP acknowledgement
            has no legal effect.
          </p>
          {["faculty", "industry"].map((s) => (
            <div className="consent" key={s}>
              <b>{s === "industry" ? "Industry" : "Department"}</b>
              <span>
                {r.confirmed.includes(s) ? "✓ Scope" : "Scope pending"}
              </span>
              <span>
                {r.signed.includes(s) ? "✓ NDA/IP" : "NDA/IP pending"}
              </span>
            </div>
          ))}
          {can && !draft && (
            <div className="stack mt-4">
              {!complete && (
                <p className="notice">
                  Edit the scope to agree on the approach and missing terms
                  before confirming.
                </p>
              )}
              {!r.confirmed.includes(actor) ? (
                <Confirm
                  label="Confirm scope"
                  disabled={!complete}
                  run={() =>
                    save(negotiate(r.id, "confirm"), "Scope confirmed")
                  }
                >
                  Confirm these deliverables and terms on behalf of your
                  organization?
                </Confirm>
              ) : !r.signed.includes(actor) ? (
                <Confirm
                  label="Acknowledge NDA/IP"
                  run={() =>
                    save(negotiate(r.id, "sign"), "Agreement acknowledged")
                  }
                >
                  Acknowledge the illustrative confidentiality and intellectual
                  property terms?
                </Confirm>
              ) : (
                <p className="fine">
                  You have confirmed both steps.{" "}
                  {ready(r)
                    ? "The company can now award the project."
                    : "Waiting for the other party."}
                </p>
              )}
              {actor === "industry" && (
                <Confirm
                  label="Award project"
                  disabled={!ready(r)}
                  run={() => save(negotiate(r.id, "award"), "Project awarded")}
                >
                  Award this project to {member(d, r.department).name} at{" "}
                  {uni(d, member(d, r.department))}? All competing requests will
                  close.
                </Confirm>
              )}
            </div>
          )}
          {r.status === "Awarded" &&
            teamFor(d, p) &&
            actor === "faculty" &&
            p.status !== "Completed" && (
              <div className="mt-4">
                <Go href={"/assignments/" + p.id}>
                  {teamFor(d, p) ? "Modify team" : "Assign team"}
                </Go>
              </div>
            )}
        </Box>
      </div>
    </>
  );
}
export function AssignmentSummary({ p, r }: { p: Project; r: Request }) {
  const { d, account, me } = useDemo();
  const team = teamFor(d, p);
  if (
    !team ||
    !(
      side(d, r) ||
      account?.role === "admin" ||
      team.students.includes(me?.id || "")
    )
  )
    return null;
  return (
    <section className="panel assignment" id="team">
      <div className="panel-title">
        <h2>Assignment summary</h2>
        <Status s="Team assigned" />
      </div>
      <Work p={p} />
      <div className="facts-grid">
        <Fact name="Industry">
          <Ref id={p.company} />
        </Fact>
        <Fact name="Awarded department">
          <Ref id={p.award} />
        </Fact>
        <Fact name="Faculty supervisor">
          <Ref id={team.supervisor} />
        </Fact>
        <Fact name="Assigned students">
          {team.students.map((id) => (
            <div key={id}>
              <Ref id={id} />
            </div>
          ))}
        </Fact>
        <Fact name="Agreed deliverables">{r.scope.outputs}</Fact>
        <Fact name="Duration and assignment">
          {r.scope.timeline} · Assigned {when(team.date)}
        </Fact>
      </div>
    </section>
  );
}
function Tracker({ r, p }: { r: Request; p: Project }) {
  const { d } = useDemo(),
    { blocked, complete, index, next } = progress(d, r),
    actor = side(d, r);
  const stage = [
    "Request sent",
    "Request accepted",
    "Scope agreement",
    "NDA/IP acknowledged",
    "Project awarded",
    "Team assigned",
  ];
  const changed = r.history.some((s) =>
    /Scope updated|requirements changed/.test(s),
  );
  const scopeReady =
    r.scope.approach.trim() &&
    r.scope.outputs.trim() &&
    r.scope.resources.trim() &&
    r.scope.timeline.trim();
  const action = needsAction(d, r) && index > 1 && index < 5;
  return (
    <section aria-label="Collaboration progress" className="tracker panel">
      <ol>
        {stage.map((s, j) => (
          <li
            key={s}
            data-step={
              complete[j]
                ? "done"
                : blocked
                  ? "blocked"
                  : index === j
                    ? "current"
                    : "later"
            }
            aria-current={!blocked && index === j ? "step" : undefined}
          >
            <span aria-hidden>{complete[j] ? "✓" : j + 1}</span>
            <span className="sr-only">
              {complete[j]
                ? "Completed"
                : blocked
                  ? "Blocked"
                  : index === j
                    ? "Current"
                    : "Upcoming"}{" "}
            </span>
            {s}
          </li>
        ))}
      </ol>
      <div className="next-action" data-blocked={blocked}>
        <div aria-live="polite">
          <div className="kicker">
            {blocked
              ? "Request ended"
              : index === 6
                ? "Collaboration confirmed"
                : "Next step · " + (index + 1) + " of 6"}
          </div>
          <strong>{next}</strong>
          {changed && !blocked && index === 2 && (
            <p className="fine">
              Terms changed. Both parties must confirm the latest scope and
              acknowledge NDA/IP again.
            </p>
          )}
          {index === 2 &&
            actor &&
            r.confirmed.includes(actor) &&
            !r.signed.includes(actor) && (
              <p className="fine">You can acknowledge your terms now.</p>
            )}
        </div>
        {action && (
          <Go href={scopeReady ? "#agreement" : "#scope"}>
            {!scopeReady
              ? "Complete scope"
              : index === 4
                ? "Review award"
                : r.confirmed.includes(actor)
                  ? "Review NDA/IP"
                  : "Review terms"}
          </Go>
        )}
        {index === 5 && actor === "faculty" && (
          <Go href={"/assignments/" + p.id}>Assign team</Go>
        )}
      </div>
    </section>
  );
}
export function Collaboration({ id }: { id: string }) {
  const { d, save } = useDemo(),
    r = inbox(d).find((x) => x.id === id);
  if (!r) return <Unavailable />;
  const p = projectBy(d, r.project),
    actor = side(d, r);
  return (
    <>
      <Heading
        title={p.title}
        kicker="Collaboration request"
        sub={
          <>
            <Ref id={p.company} /> · <Ref id={r.department} />
          </>
        }
      >
        <Status s={r.status} />
      </Heading>
      <Tracker p={p} r={r} />
      {r.status === "Awarded" && <AssignmentSummary p={p} r={r} />}
      <div className="columns">
        <div>
          <Box title="Original request">
            <p className="prose-text">{r.message}</p>
            <p className="fine">
              Sent by {personName(d, member(d, r.by))} · {when(r.date)}
            </p>
            {r.status === "Pending" && actor && (
              <div className="tools mt-5">
                {incoming(d, r) ? (
                  <>
                    <Confirm
                      label="Accept request"
                      run={() =>
                        save(respond(id, "Accepted"), "Request accepted")
                      }
                    >
                      Begin a scope discussion? Awarding the project is a
                      separate decision.
                    </Confirm>
                    <Confirm
                      label="Decline"
                      outline
                      run={() =>
                        save(respond(id, "Declined"), "Request declined")
                      }
                    >
                      Decline this request?
                    </Confirm>
                  </>
                ) : (
                  <Confirm
                    label="Withdraw"
                    run={() =>
                      save(respond(id, "Withdrawn"), "Request withdrawn")
                    }
                  >
                    Withdraw this pending request?
                  </Confirm>
                )}
              </div>
            )}
          </Box>
          {["Accepted", "Awarded"].includes(r.status) && <Terms r={r} />}
        </div>
        <div>
          <Box title="Project requirements">
            <Work p={p} />
            <Fact name="Technical problem">{p.problem}</Fact>
            <Fact name="Original deliverables">{p.deliverables}</Fact>
            <Fact name="Requirements">
              {p.constraints || "See project brief"}
            </Fact>
            <Fact name="Skills">
              <Tags tags={p.skills} />
            </Fact>
          </Box>
          {!!r.history.length && (
            <Box title="Activity">
              {r.history.map((s, i) => (
                <p key={i} className="fine rule">
                  {s.replace(/\d{4}-\d\d-\d\dT.+$/, when)}
                </p>
              ))}
            </Box>
          )}
        </div>
      </div>
    </>
  );
}
function InterestCard({ i }: { i: Interest }) {
  const { d, account, save } = useDemo(),
    [reason, R] = useState("");
  const p = projectBy(d, i.project),
    s = member(d, i.student),
    faculty = account?.role === "faculty";
  return (
    <Box title={p.title} action={<Status s={i.status} />}>
      <Person x={s} />
      <p className="prose-text">{i.message}</p>
      <p className="fine">
        Sent to <Ref id={i.faculty} /> · {when(i.date)} ·{" "}
        <Link className="ref" href={projectPath(p)}>
          View project
        </Link>
      </p>
      {i.reviewer && (
        <Fact name="Reviewed by">
          <Ref id={i.reviewer} /> {i.reason}
        </Fact>
      )}
      {faculty && ["Pending", "Acknowledged"].includes(i.status) && (
        <div className="stack mt-5">
          <Field label="Optional response" v={reason} set={R} />
          <div className="tools">
            {i.status === "Pending" && (
              <Button
                variant="outline"
                onClick={() =>
                  save(
                    review(i.id, "Acknowledged", reason),
                    "Interest acknowledged",
                  )
                }
              >
                Acknowledge
              </Button>
            )}
            <Button
              onClick={() =>
                save(
                  review(i.id, "Approved", reason),
                  "Approved for consideration",
                )
              }
            >
              Approve for consideration
            </Button>
            <Confirm
              outline
              label="Decline"
              run={() =>
                save(review(i.id, "Declined", reason), "Interest declined")
              }
            >
              Decline this interest?
            </Confirm>
          </div>
        </div>
      )}
      {i.status === "Approved" && (
        <div className="mt-4">
          <p className="fine mb-3">
            Approved for consideration only. Team assignment follows a project
            award.
          </p>
          {faculty && <Contact dept={s.department} p={p} />}
        </div>
      )}
    </Box>
  );
}
export function Interests() {
  const { d } = useDemo(),
    [q, Q] = useState("");
  const rows = interests(d).filter((i) =>
    [member(d, i.student).name, projectBy(d, i.project).title, i.status]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  return (
    <div className="stack">
      <Heading
        title="Student interest"
        sub="Internal faculty reviews are separate from industry requests."
      />
      <Query value={q} set={Q} placeholder="Search interests" />
      {rows.map((i) => (
        <InterestCard i={i} key={i.id} />
      ))}
      {!rows.length && <Empty>No student interests found.</Empty>}
    </div>
  );
}
function AssignmentForm({ p }: { p: Project }) {
  const { d, save } = useDemo(),
    prev = teamFor(d, p),
    r = d.requests.find((r) => r.project === p.id && r.status === "Awarded");
  const [q, Q] = useState(""),
    [chosen, C] = useState(prev?.students || []),
    [sup, S] = useState(prev?.supervisor || r?.scope.supervisor || ""),
    [preview, V] = useState<Profile>();
  const students = d.profiles.filter(
    (s) =>
      s.kind === "students" &&
      s.department === p.award &&
      [s.name, ...s.skills].join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <Heading title={prev ? "Modify team" : "Assign team"} sub={p.title} />
      <div className="columns">
        <Box title="Registered departmental students">
          <Query value={q} set={Q} placeholder="Search students or skills" />
          {students.map((s) => {
            const active = linked(d, s).filter(
              (x) => x.status !== "Completed" && x.id !== p.id,
            );
            const interest = d.interests.find(
              (i) => i.student === s.id && i.project === p.id,
            );
            return (
              <div className="rule" key={s.id}>
                <label className="checkline">
                  <input
                    type="checkbox"
                    checked={chosen.includes(s.id)}
                    onChange={(e) =>
                      C(
                        e.target.checked
                          ? [...chosen, s.id]
                          : chosen.filter((x) => x !== s.id),
                      )
                    }
                  />
                  <Mark x={s} />
                  <strong>{s.name}</strong>
                </label>
                <Tags tags={s.skills} />
                <p className="fine my-2">
                  {s.fields.availability} ·{" "}
                  {active.length
                    ? active.map((x) => x.title).join(", ")
                    : "No other assignments"}{" "}
                  ·{" "}
                  {interest
                    ? "Interest " + interest.status
                    : "No prior interest"}
                </p>
                <button className="ref" onClick={() => V(s)}>
                  Preview profile
                </button>
              </div>
            );
          })}
          {!students.length && <Empty>No matches in this department.</Empty>}
        </Box>
        <Box title="Team selection">
          <div className="stack mt-5">
            <Supervisor dept={p.award} value={sup} set={S} />
            <Fact name={chosen.length + " selected"}>
              {chosen.map((id) => member(d, id).name).join(", ") ||
                "Select at least one student."}
            </Fact>
            <Confirm
              label="Confirm assignment"
              disabled={!sup || !chosen.length}
              run={() =>
                save(assign(p.id, sup, chosen), "Team assigned", projectPath(p))
              }
            >
              Save this team and notify the supervisor, company and affected
              students?
            </Confirm>
          </div>
        </Box>
      </div>
      {preview && (
        <Modal title={preview.name} close={() => V(undefined)}>
          <p className="prose-text">{preview.about}</p>
          <Tags tags={preview.skills} />
          {linked(d, preview).map((p) => (
            <Work key={p.id} p={p} />
          ))}
        </Modal>
      )}
    </>
  );
}
export function Teams({ id }: { id: string }) {
  const { d, account, me } = useDemo(),
    [q, Q] = useState(""),
    [state, S] = useState("");
  const rows = d.projects.filter(
    (p) =>
      p.award &&
      (account?.role === "admin" ||
        p.company === me?.id ||
        (me?.kind === "faculty" && me.department === p.award)),
  );
  if (id) {
    const p = rows.find((x) => x.id === id);
    return p && canManage(d, p.award) && p.status !== "Completed" ? (
      <AssignmentForm p={p} />
    ) : (
      <Unavailable />
    );
  }
  const results = rows.filter((p) => {
    const t = teamFor(d, p);
    return (
      (!state || p.status === state) &&
      [
        p.title,
        member(d, p.company).name,
        member(d, p.award).name,
        ...(t
          ? [t.supervisor, ...t.students].map((id) => member(d, id).name)
          : []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase())
    );
  });
  return (
    <div className="stack">
      <Heading title="Project assignments" />
      <div className="tools">
        <Query value={q} set={Q} placeholder="Search projects and teams" />
        <select
          className="field"
          aria-label="Status"
          onChange={(e) => S(e.target.value)}
          value={state}
        >
          <option value="">All statuses</option>
          {unique(rows.map((p) => p.status)).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {results.map((p) => {
        const t = teamFor(d, p);
        return (
          <Box key={p.id} title={p.title} action={<Status s={p.status} />}>
            <div className="fine my-3">
              <Ref id={p.company} /> · <Ref id={p.award} />
            </div>
            {t ? (
              <>
                <Fact name="Faculty supervisor">
                  <Ref id={t.supervisor} />
                </Fact>
                {t.students.map((id) => (
                  <Person key={id} x={member(d, id)} />
                ))}
              </>
            ) : (
              <Empty>Awaiting departmental assignment.</Empty>
            )}
            <div className="tools mt-4">
              <Go href={projectPath(p)} outline>
                View project
              </Go>
              {canManage(d, p.award) && p.status !== "Completed" && (
                <Go href={"/assignments/" + p.id}>
                  {t ? "Modify team" : "Assign team"}
                </Go>
              )}
            </div>
          </Box>
        );
      })}
      {!results.length && <Empty>No matching assignments.</Empty>}
    </div>
  );
}
