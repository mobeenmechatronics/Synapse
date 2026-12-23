"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Factory,
  GraduationCap,
  Landmark,
  X,
} from "lucide-react";
import { type Account, linked, inbox, interests, urlFor } from "@/lib/data";
import { useDemo } from "./demo-state";
import { Modal } from "./modal";
import { Button } from "./ui/button";

type Role = Exclude<Account["role"], "admin">;
type Step = {
  title: string;
  description: string;
  href: string;
  action: string;
};
type Guide = { intro: string; steps: Step[] };
const guides: Record<Role, Guide> = {
  industry: {
    intro:
      "Turn an engineering problem into a university collaboration. Start by describing what needs to improve — no engineering specification is required to begin.",
    steps: [
      {
        title: "Create a project",
        description:
          "Use a template, answer guided questions or write your own brief. Save a draft and publish when ready.",
        href: "/create",
        action: "Post a new project",
      },
      {
        title: "Find a suitable department",
        description:
          "Open one of your published projects and compare the recommended departments by skills, experience and facilities.",
        href: "/mine",
        action: "Open my projects",
      },
      {
        title: "Establish a collaboration",
        description:
          "Send an invitation or review a department’s request. Agree on deliverables and acknowledge the demo NDA/IP terms.",
        href: "/requests",
        action: "Review collaboration requests",
      },
      {
        title: "Award and meet your team",
        description:
          "Award the project after both sides confirm. The winning department assigns the supervisor and students.",
        href: "/assignments",
        action: "View project teams",
      },
      {
        title: "Discover university research",
        description:
          "Browse patents and prototypes, then express interest in a technology you could use in your business.",
        href: "/patents",
        action: "Explore research & patents",
      },
    ],
  },
  faculty: {
    intro:
      "Discover industrial projects for your department and manage collaboration on behalf of the academic team. Requests are shared with other faculty members in your department.",
    steps: [
      {
        title: "Explore industrial projects",
        description:
          "Browse open engineering challenges and choose one suited to your department's expertise.",
        href: "/projects",
        action: "Explore projects",
      },
      {
        title: "Manage collaboration requests",
        description:
          "Accept or send a department-level request, agree the scope and acknowledge demo NDA/IP terms.",
        href: "/requests",
        action: "Review collaboration requests",
      },
      {
        title: "Review student interest",
        description:
          "Students ask your department to review an opportunity. Read their profile before deciding whether to approach the company.",
        href: "/interests",
        action: "Review student interests",
      },
      {
        title: "Assign a student team",
        description:
          "After the industry awards a project, choose a faculty supervisor and registered students from your department.",
        href: "/assignments",
        action: "Manage team assignments",
      },
      {
        title: "Showcase your capabilities",
        description:
          "Update your department's expertise, laboratories, student availability and research so industries can discover you.",
        href: "/department",
        action: "Manage my department",
      },
    ],
  },
  student: {
    intro:
      "Explore real-world engineering challenges and build your portfolio. You express interest through a faculty member; your department arranges collaboration with companies.",
    steps: [
      {
        title: "Complete your profile",
        description:
          "Add a professional introduction, relevant skills, education and your own engineering projects.",
        href: "/profile",
        action: "Open my profile",
      },
      {
        title: "Explore project opportunities",
        description:
          "Search the marketplace for open projects matching your technical skills and interests.",
        href: "/projects",
        action: "Explore projects",
      },
      {
        title: "Ask faculty to review a project",
        description:
          "Open an eligible project, choose a faculty member and explain your interest. You do not apply directly to companies.",
        href: "/interests",
        action: "View my requests",
      },
      {
        title: "View your assignment",
        description:
          "When your department assigns you to a project, find the company, supervisor, teammates and scope here.",
        href: "/mine",
        action: "View my projects",
      },
    ],
  },
};
function storageKey(id: string) {
  return "synapse.get-started.v1." + id;
}
function dismissed(id: string) {
  try {
    return localStorage.getItem(storageKey(id)) === "yes";
  } catch {
    return false;
  }
}
function GuideTour({ guide, close }: { guide: Guide; close: () => void }) {
  const [step, S] = useState(0);
  const item = guide.steps[step];
  return (
    <Modal title="Your quick tour" close={close}>
      <div className="guide-tour mt-5">
        <p className="fine">
          Step {step + 1} of {guide.steps.length}
        </p>
        <div className="tour-progress" aria-hidden="true">
          {guide.steps.map((_, i) => (
            <span key={i} className={i <= step ? "active" : ""} />
          ))}
        </div>
        <h3>{item.title}</h3>
        <p className="prose-text">{item.description}</p>
        <Link className="ref" href={item.href} onClick={close}>
          {item.action} <span aria-hidden="true">↗</span>
        </Link>
        <div className="tour-controls">
          <Button variant="ghost" onClick={close}>
            Skip tour
          </Button>
          <Button
            variant="outline"
            disabled={step === 0}
            onClick={() => S(step - 1)}
          >
            Back
          </Button>
          <Button
            onClick={() =>
              step + 1 === guide.steps.length ? close() : S(step + 1)
            }
          >
            {step + 1 === guide.steps.length ? "Finish" : "Next"} <ArrowRight />
          </Button>
        </div>
      </div>
    </Modal>
  );
}
export function GettingStarted() {
  const { account, me } = useDemo();
  if (!account || !me || account.role === "admin") return null;
  return <AccountStart key={account.id} role={account.role} id={account.id} />;
}
function AccountStart({ role, id }: { role: Role; id: string }) {
  const { d, me } = useDemo();
  const [hide, H] = useState(() => dismissed(id));
  const [tour, T] = useState(false);
  if (!me) return null;
  const guide = guides[role];
  const profileComplete = !!(
    me.about.trim() &&
    me.skills.length &&
    me.fields.headline?.trim()
  );
  const projects = linked(d, me);
  const department = d.profiles.find((p) => p.id === me.department);
  const checklist =
    role === "industry"
      ? [
          {
            title: "Add your company details",
            done: !!(me.about.trim() && me.fields.sector?.trim()),
            href: urlFor(me),
          },
          {
            title: "Publish an engineering project",
            done: projects.some((p) => p.status !== "Draft"),
            href: "/create",
          },
          {
            title: "Start a collaboration",
            done: inbox(d).length > 0,
            href: "/requests",
          },
        ]
      : role === "faculty"
        ? [
            {
              title: "Showcase department expertise",
              done: !!(department?.about.trim() && department.skills.length),
              href: "/department",
            },
            {
              title: "Review collaboration requests",
              done: inbox(d).some((r) => r.status !== "Pending"),
              href: "/requests",
            },
            {
              title: "Review student interests",
              done: interests(d).some((r) => r.status !== "Pending"),
              href: "/interests",
            },
          ]
        : [
            {
              title: "Complete your profile",
              done: profileComplete,
              href: urlFor(me),
            },
            {
              title: "Express interest in a project",
              done: interests(d).length > 0,
              href: "/projects",
            },
            {
              title: "Receive a team assignment",
              done: projects.length > 0,
              href: "/mine",
            },
          ];
  const Icon =
    role === "industry"
      ? Factory
      : role === "faculty"
        ? Landmark
        : GraduationCap;
  return (
    <>
      {!hide && (
        <section className="onboard-card" aria-label="Getting started">
          <div className="onboard-main">
            <span className="onboard-icon">
              <Icon size={25} />
            </span>
            <div>
              <h2>Welcome to SYNAPSE</h2>
              <p>{guide.intro}</p>
              <div className="onboard-actions">
                <Button onClick={() => T(true)}>
                  <Compass /> Take the quick tour
                </Button>
                <Link href="/help" className="ref">
                  View quick guide
                </Link>
              </div>
            </div>
            <button
              className="onboard-dismiss"
              aria-label="Dismiss getting started"
              onClick={() => {
                H(true);
                try {
                  localStorage.setItem(storageKey(id), "yes");
                } catch {
                  /* optional preference */
                }
              }}
            >
              <X size={19} />
            </button>
          </div>
          <div className="onboard-checklist">
            <strong>
              Getting started · {checklist.filter((c) => c.done).length}/
              {checklist.length}
            </strong>
            {checklist.map((c) => (
              <Link key={c.title} href={c.href}>
                {c.done ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                <span>{c.title}</span>
                <ArrowRight size={15} />
              </Link>
            ))}
          </div>
        </section>
      )}
      <section className="quick-actions" aria-label="Quick actions">
        {guide.steps.slice(0, 4).map((s, i) => (
          <Link key={s.href} href={s.href}>
            <span>
              {i === 0 ? <Compass size={18} /> : <BookOpen size={18} />}
            </span>
            <strong>{s.action}</strong>
            <ArrowRight size={16} />
          </Link>
        ))}
      </section>
      {tour && <GuideTour guide={guide} close={() => T(false)} />}
    </>
  );
}
export function HelpCenter() {
  const { account } = useDemo();
  const [role, R] = useState<Role>(
    account && account.role !== "admin" ? account.role : "industry",
  );
  const [tour, T] = useState(false);
  const guide = guides[role];
  const canFollow = account?.role === role;
  return (
    <div className="help-center">
      <h1>Help &amp; getting started</h1>
      <p className="prose-text">
        Choose a perspective to learn how SYNAPSE works. You can return to this
        guide at any time.
      </p>
      <div className="tabs my-5" aria-label="Guide perspective">
        {(["industry", "faculty", "student"] as const).map((r) => (
          <button key={r} aria-pressed={r === role} onClick={() => R(r)}>
            {r === "industry"
              ? "Industry"
              : r === "faculty"
                ? "Faculty"
                : "Student"}
          </button>
        ))}
      </div>
      <section className="panel">
        <h2 className="text-2xl">Your collaboration journey</h2>
        <p className="prose-text">{guide.intro}</p>
        {canFollow && (
          <Button onClick={() => T(true)}>
            <Compass /> Restart product tour
          </Button>
        )}
        <ol className="guide-steps">
          {guide.steps.map((s, i) => (
            <li key={s.title}>
              <span>{i + 1}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                {canFollow && (
                  <Link href={s.href} className="ref">
                    {s.action} ↗
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>
        {!canFollow && !account && (
          <Button asChild>
            <Link href={"/login?role=" + role}>
              Try this demo account <ArrowRight />
            </Link>
          </Button>
        )}
      </section>
      <section className="panel mt-5">
        <h2 className="text-xl">About this prototype</h2>
        <p className="prose-text">
          SYNAPSE uses fictional records and browser-based demo accounts.
          Changes remain in this browser. Recommendations are advisory and demo
          NDA/IP acknowledgements are not legal contracts.
        </p>
        <Link href="/guide" className="ref">
          Presentation and demo guide ↗
        </Link>
      </section>
      {tour && <GuideTour guide={guide} close={() => T(false)} />}
    </div>
  );
}
