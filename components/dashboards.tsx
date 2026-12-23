"use client";
import Link from "next/link";
import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import {
  type Profile,
  member,
  affiliation,
  linked,
  notices,
  visible,
  states,
  projectPath,
  urlFor,
  interests,
  open,
  teamFor,
  inbox,
  incoming,
  unique,
} from "@/lib/data";
import { match } from "@/lib/engineering";
import { useDemo } from "./demo-state";
import {
  Box,
  Heading,
  Go,
  More,
  Work,
  Empty,
  Mark,
  Query,
  Person,
  Row,
  Confirm,
  Cover,
  Ref,
} from "./common";
import { RequestLink, needsAction } from "./collaboration";
import { Tags } from "./modal";

import { commercialInbox, timestamp, requestPath, projectBy } from "@/lib/data";
import { InquiryRow } from "./opportunities";
import { GettingStarted } from "./get-started";
export function Directory({ kind }: { kind: string }) {
  const { d, account, me } = useDemo();
  const [q, Q] = useState(""),
    [filter, F] = useState("");
  const rows = d.profiles.filter(
    (x) =>
      x.kind === kind &&
      visible(d, x) &&
      (kind !== "students" ||
        account?.role === "admin" ||
        x.department === me?.department),
  );
  const group = (x: Profile) =>
    kind === "industries"
      ? x.fields.sector
      : kind === "students" && account?.role === "faculty"
        ? x.fields.availability
        : affiliation(d, x);
  const results = rows.filter(
    (x) =>
      (!filter || group(x) === filter) &&
      [
        x.name,
        x.city,
        affiliation(d, x),
        ...x.domains,
        ...x.skills,
        ...Object.values(x.fields),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <>
      <Heading
        title={
          kind === "students"
            ? "Registered students"
            : kind === "faculty"
              ? "Faculty directory"
              : kind === "departments"
                ? "Department directory"
                : "Industries"
        }
        sub={
          kind === "students"
            ? "Private directory · " +
              (account?.role === "admin"
                ? "All departments"
                : "Your department")
            : "Browse expertise and explore collaboration opportunities."
        }
      />
      <div className="tools">
        <Query value={q} set={Q} placeholder="Search by name, skill or city" />
        <select
          aria-label="Filter directory"
          className="field"
          value={filter}
          onChange={(e) => F(e.target.value)}
        >
          <option value="">
            All{" "}
            {kind === "industries"
              ? "sectors"
              : kind === "students" && account?.role === "faculty"
                ? "availability"
                : "institutions"}
          </option>
          {unique(rows.map(group)).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <p className="fine my-5">{results.length} results</p>
      {kind === "students" || kind === "faculty" ? (
        <Box title={kind === "faculty" ? "Faculty members" : "Students"}>
          {results.map((x) => (
            <Person
              x={x}
              key={x.id}
              sub={
                (kind === "faculty"
                  ? x.fields.designation
                  : x.fields.availability) +
                " · " +
                affiliation(d, x) +
                " · " +
                x.skills.join(", ")
              }
            />
          ))}
        </Box>
      ) : (
        <div className="tile-grid">
          {results.map((x) => (
            <Link href={urlFor(x)} key={x.id} className="org-card">
              <Cover n={x.cover} image={x.fields.coverImage} />
              <div>
                <Mark x={x} />
                <h2>{x.name}</h2>
                <p className="fine">
                  {affiliation(d, x)} · {x.city}
                </p>
                <Tags tags={x.domains} />
              </div>
            </Link>
          ))}
        </div>
      )}
      {!results.length && (
        <Empty>No matches. Try a different keyword or clear the filter.</Empty>
      )}
    </>
  );
}
function Messages({ short = false }: { short?: boolean }) {
  const { d, save } = useDemo(),
    rows = notices(d).slice(0, short ? 3 : undefined);
  return (
    <>
      {rows.map((n) => (
        <div className="rule" key={n.id}>
          <Link
            className={n.read ? "fine" : "ref"}
            href={n.url}
            onClick={() => {
              if (!n.read)
                save((s) => {
                  s.notifications.find((x) => x.id === n.id)!.read = true;
                }, "");
            }}
          >
            {n.title} ↗
          </Link>
          <div className="flex justify-between items-center mt-2 gap-2">
            <small>{timestamp(n.date)}</small>
            <button
              className="ref"
              onClick={() =>
                save((s) => {
                  s.notifications.find((x) => x.id === n.id)!.read = !n.read;
                }, "Notification updated")
              }
            >
              {n.read ? "Mark unread" : "Mark read"}
            </button>
          </div>
        </div>
      ))}
      {!rows.length && <Empty>New activity will appear here.</Empty>}
    </>
  );
}
export function Notifications() {
  const { d, save } = useDemo(),
    count = notices(d).filter((n) => !n.read).length;
  return (
    <>
      <Heading title="Notifications" sub={count + " unread"}>
        {count > 0 && (
          <button
            className="ref"
            onClick={() =>
              save((s) => {
                notices(s).forEach((n) => (n.read = true));
              }, "All notifications marked read")
            }
          >
            Mark all as read
          </button>
        )}
      </Heading>
      <Box title="Activity">
        <Messages />
      </Box>
    </>
  );
}
function Admin() {
  const { d, save } = useDemo();
  return (
    <>
      <Heading
        title="Platform overview"
        kicker="Administrator"
        sub="Inspect registered records and collaboration activity."
      />
      <div className="columns">
        <Box title="Registered records">
          {[
            "industries",
            "departments",
            "faculty",
            "students",
            "projects",
            "requests",
            "assignments",
          ].map((key, i) => (
            <Row
              key={key}
              title={
                [
                  "Industries",
                  "Departments",
                  "Faculty members",
                  "Students",
                  "Projects",
                  "Collaboration requests",
                  "Project assignments",
                ][i]
              }
              href={"/" + key}
              status={String(
                key === "projects"
                  ? d.projects.length
                  : key === "requests"
                    ? d.requests.length
                    : key === "assignments"
                      ? d.assignments.length
                      : d.profiles.filter((x) => x.kind === key).length,
              )}
            />
          ))}
        </Box>
        <div>
          <Box title="Research activity">
            <Row
              title="Patent marketplace"
              href="/patents"
              status={String(d.patents.length)}
            />
            <Row
              title="Commercial interest"
              href="/commercial"
              status={String(d.inquiries.length)}
            />
          </Box>
          <Box title="Project status">
            {states.map((s) => {
              const n = d.projects.filter((p) => p.status === s).length;
              return (
                <div key={s} className="distribution">
                  <span>{s}</span>
                  <div>
                    <div
                      style={{ width: (n / d.projects.length) * 100 + "%" }}
                    />
                  </div>
                  {n}
                </div>
              );
            })}
          </Box>
          <Box title="Demo data">
            <p className="prose-text">
              Restore the original records in this browser. This removes all
              changes across accounts.
            </p>
            <Confirm
              label="Reset demo data"
              outline
              run={() => save("reset", "Demo data restored")}
            >
              Reset all profiles, projects, requests, notifications and
              assignments? This cannot be undone.
            </Confirm>
          </Box>
        </div>
      </div>
    </>
  );
}
export function Dashboard() {
  const { d, me } = useDemo();
  if (!me) return <Admin />;
  const faculty = me.kind === "faculty",
    industry = me.kind === "industries",
    student = me.kind === "students";
  const org = faculty ? member(d, me.department) : me;
  const projects = linked(d, org),
    active = projects.filter(
      (p) => !["Completed", "Closed"].includes(p.status),
    ),
    awarded = active.filter((p) => p.award);
  const pending = inbox(d).filter((r) => r.status === "Pending");
  const act = inbox(d).filter((r) => needsAction(d, r));
  const interestsList = interests(d);
  const ranking = d.projects
    .filter(open)
    .map((p) => ({
      p,
      score: faculty
        ? match(d, p, org).score
        : p.skills.filter((s) => me.skills.includes(s)).length,
    }))
    .sort((a, b) => b.score - a.score);
  const first = active.find(open);
  const inquiries = commercialInbox(d);
  const reviews = interestsList.filter((i) => i.status === "Pending");
  const attention = act[0],
    inquiry = inquiries.find((i) => i.status === "Pending");
  const action = attention
    ? [
        attention.status === "Pending"
          ? "Review request"
          : attention.status === "Awarded"
            ? "Assign team"
            : attention.signed.includes("industry") &&
                attention.signed.includes("faculty")
              ? "Award project"
              : "Review scope",
        projectBy(d, attention.project).title,
        requestPath(attention),
      ]
    : faculty && reviews.length
      ? ["Review interest", reviews.length + " student proposals", "/interests"]
      : faculty && inquiry
        ? [
            "Read inquiry",
            "Commercial interest in your department",
            "/commercial/" + inquiry.id,
          ]
        : student && active[0]
          ? ["View assignment", active[0].title, projectPath(active[0])]
          : first && industry
            ? [
                "Find departments",
                first.title,
                projectPath(first) + "#recommendations",
              ]
            : ["Explore projects", "Discover new opportunities", "/projects"];

  return (
    <>
      <Heading
        title={me.name}
        kicker={
          faculty
            ? "Faculty dashboard"
            : industry
              ? "Industry dashboard"
              : "Student dashboard"
        }
        sub={me.fields.sector || me.fields.designation || me.fields.headline}
      >
        <div className="tools">
          <Go href={urlFor(me) + "/edit"} outline={industry}>
            <Pencil /> Edit my profile
          </Go>
          {industry && (
            <Go href="/create">
              <Plus /> Create project
            </Go>
          )}
        </div>
      </Heading>
      <GettingStarted />
      <div className="next-action">
        <div>
          <div className="kicker">
            {student
              ? "Your work"
              : attention
                ? "Needs your attention"
                : "Next step"}
          </div>
          <strong>{action[1]}</strong>
        </div>
        <Go href={action[2]}>{action[0]}</Go>
      </div>
      <div className="columns">
        <div>
          <Box
            title={
              student
                ? "Assigned projects"
                : faculty
                  ? "Department collaborations"
                  : "My projects"
            }
            action={<More href={faculty ? "/assignments" : "/mine"} />}
          >
            {active.map((p) => {
              const team = teamFor(d, p);
              return (
                <div key={p.id}>
                  <Work p={p} />
                  {student && team && (
                    <div className="fine mb-3">
                      Supervisor · <Ref id={team.supervisor} />
                      <div>
                        Teammates ·{" "}
                        {team.students.length === 1
                          ? "Individual assignment"
                          : ""}
                        {team.students
                          .filter((id) => id !== me.id)
                          .map((id) => (
                            <span key={id}>
                              <Ref id={id} />{" "}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}
                  {faculty && p.award && (
                    <Link className="ref" href={"/assignments/" + p.id}>
                      {team ? "Modify team" : "Assign team"} ↗
                    </Link>
                  )}
                </div>
              );
            })}
            {!active.length && (
              <Empty>
                {student
                  ? "No team assignment yet. Send a project to your supervisor for review."
                  : "No active projects yet."}{" "}
                <More href="/projects">Browse opportunities</More>
              </Empty>
            )}
          </Box>
          {!student && (
            <Box title="Requests" action={<More href="/requests" />}>
              <p className="fine mt-4">
                {pending.filter((r) => incoming(d, r)).length} incoming ·{" "}
                {pending.filter((r) => !incoming(d, r)).length} outgoing pending
              </p>
              <h3 className="mt-4">Needs action</h3>
              {act.map((r) => (
                <RequestLink key={r.id} r={r} />
              ))}
              {!act.length && <Empty>You’re up to date.</Empty>}
            </Box>
          )}
          {!student && (
            <Box
              title="Commercial interest"
              action={<More href="/commercial" />}
            >
              {inquiries.slice(0, 3).map((i) => (
                <InquiryRow key={i.id} i={i} />
              ))}
              {!inquiries.length && (
                <Empty>Research inquiries appear here.</Empty>
              )}
            </Box>
          )}
          {industry && first && (
            <Box
              title="Recommended departments"
              action={<More href={projectPath(first) + "#recommendations"} />}
            >
              <p className="fine mt-3">{first.title}</p>
              {d.profiles
                .filter((x) => x.kind === "departments")
                .map((x) => ({ x, score: match(d, first, x).score }))
                .sort((a, b) => b.score - a.score)
                .slice(0, 3)
                .map(({ x, score }) => (
                  <Person
                    x={x}
                    key={x.id}
                    sub={affiliation(d, x) + " · " + score + "% match"}
                  />
                ))}
            </Box>
          )}
          {!industry && (
            <Box
              title={
                faculty ? "Recommended projects" : "Relevant opportunities"
              }
              action={<More href="/projects" />}
            >
              {ranking.slice(0, 4).map(({ p, score }) => (
                <Work
                  p={p}
                  key={p.id}
                  status={faculty ? score + "% match" : p.status}
                />
              ))}
            </Box>
          )}
        </div>
        <div>
          <Box
            title={
              industry
                ? "Company profile"
                : faculty
                  ? "My department"
                  : "Student profile"
            }
          >
            <Person x={org} />
            <p className="prose-text">{org.about}</p>
            <Tags tags={org.skills.slice(0, 4)} />
            <div className="tools mt-4">
              <More href={urlFor(org)}>
                {faculty ? "View department" : "View profile"}
              </More>
              <Go href={urlFor(org) + "/edit"} outline>
                <Pencil size={16} />{" "}
                {faculty ? "Edit department" : "Edit profile"}
              </Go>
            </div>
            {faculty && (
              <Row
                title="Registered students"
                href="/students"
                status={String(
                  d.profiles.filter(
                    (s) => s.kind === "students" && s.department === org.id,
                  ).length,
                )}
              />
            )}
          </Box>
          {industry ? (
            <Box
              title="Awarded projects & teams"
              action={<More href="/assignments" />}
            >
              {awarded.map((p) => (
                <Work
                  p={p}
                  key={p.id}
                  sub={
                    member(d, p.award).name +
                    " · " +
                    (teamFor(d, p)?.students.length || 0) +
                    " assigned"
                  }
                />
              ))}
              {!awarded.length && <Empty />}
            </Box>
          ) : (
            <>
              <Box title="Student interest" action={<More href="/interests" />}>
                {interestsList.slice(0, 3).map((i) => (
                  <Row
                    key={i.id}
                    href="/interests"
                    title={d.projects.find((p) => p.id === i.project)!.title}
                    status={i.status}
                    sub={
                      faculty
                        ? member(d, i.student).name
                        : member(d, i.faculty).name
                    }
                  />
                ))}
                {!interestsList.length && <Empty />}
              </Box>
              <Box
                title={student ? "My portfolio" : "Department experiences"}
                action={<More href="/experiences" />}
              >
                {d.experiences
                  .filter((e) => e.owner === org.id)
                  .slice(0, 3)
                  .map((e) => (
                    <Row
                      key={e.id}
                      title={e.title}
                      sub={e.start}
                      href="/experiences"
                    />
                  ))}
              </Box>
            </>
          )}
          <Box
            title="Recent notifications"
            action={<More href="/notifications" />}
          >
            <Messages short />
          </Box>
        </div>
      </div>
    </>
  );
}
