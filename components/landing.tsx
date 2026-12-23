"use client";
import { useDemo } from "./demo-state";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Factory,
  Landmark,
  Menu,
  FilePenLine,
  Network,
  Handshake,
  GraduationCap,
  ClipboardCheck,
  Users,
  BookOpen,
  School,
  UserRoundCheck,
  MapPin,
  ChevronRight,
  ScanSearch,
  Blocks,
  FlaskConical,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";
import { Brand } from "./brand";
import { Button } from "./ui/button";
import { Modal, Tags } from "./modal";
import { Mark } from "./common";
import { ProjectVideos } from "./project-videos";
import { type Entry, demoNotice, uni } from "@/lib/data";

const links = [
  ["How it works", "#how-it-works"],
  ["Projects", "/projects"],
  ["Industries", "/industries"],
  ["Departments", "/departments"],
  ["Research & patents", "/patents"],
];
const workflows = [
  {
    name: "Industry",
    role: "industry",
    steps: [
      [
        FilePenLine,
        "Post a challenge",
        "Describe an engineering problem, your constraints and the outcome you need.",
      ],
      [
        Network,
        "Find a department",
        "Compare recommended departments by skills, past work, facilities and availability.",
      ],
      [
        Handshake,
        "Agree on scope",
        "Confirm deliverables, confidentiality and IP terms with your chosen department.",
      ],
      [
        GraduationCap,
        "Meet your team",
        "Award the project and meet the student team assigned by the faculty supervisor.",
      ],
    ],
  },
  {
    name: "Academia",
    role: "faculty",
    steps: [
      [
        Landmark,
        "Show your expertise",
        "Highlight your department’s labs, faculty interests and student availability.",
      ],
      [
        ScanSearch,
        "Discover challenges",
        "Find industrial problems suited to your final year project (FYP) program.",
      ],
      [
        ClipboardCheck,
        "Define the project",
        "Agree on a realistic academic scope and intellectual property terms with industry.",
      ],
      [
        Users,
        "Assign students",
        "Once the project is awarded, select a faculty supervisor and student team.",
      ],
    ],
  },
  {
    name: "Students",
    role: "student",
    steps: [
      [
        School,
        "Meet your department",
        "Explore your department’s labs, research and potential supervisors.",
      ],
      [
        Blocks,
        "Highlight your work",
        "Show your technical skills through past designs, prototypes and reports.",
      ],
      [
        BookOpen,
        "Explore projects",
        "Look for real industry problems to discuss with your faculty supervisor.",
      ],
      [
        UserRoundCheck,
        "View your assignment",
        "See your assigned project, teammates and faculty supervisor in one place.",
      ],
    ],
  },
] as const;
type ViewProps = { projects: Entry[]; departments: Entry[] };
type Inspect = (e: Entry) => void;
function Header() {
  const { account } = useDemo();
  const [menu, setMenu] = useState(false);
  const navigation = links.map(([name, href]) => (
    <a key={href} href={href} onClick={() => setMenu(false)}>
      {name}
    </a>
  ));
  return (
    <header className="sitehead synapse-header">
      <div className="wrap flex h-full items-center justify-between">
        <Brand />
        <nav className="hidden lg:flex gap-6">{navigation}</nav>
        <div className="flex gap-3 items-center">
          <Button asChild className="demo-link synapse-primary">
            <Link href={account ? "/dashboard" : "/login"}>
              {account ? "Dashboard" : "Sign in"} <ArrowUpRight />
            </Link>
          </Button>
          <button
            className="lg:hidden p-1"
            aria-label="Open navigation"
            onClick={() => setMenu(true)}
          >
            <Menu />
          </button>
        </div>
      </div>
      {menu && (
        <Modal title="Navigation" close={() => setMenu(false)}>
          <nav className="grid gap-5 mt-6">{navigation}</nav>
        </Modal>
      )}
    </header>
  );
}
function Drawing({
  projects,
  inspect,
}: {
  projects: Entry[];
  inspect: Inspect;
}) {
  const [slide, set] = useState(0);
  const index = slide % Math.max(projects.length, 1);
  const item = projects[index];
  if (!item) return null;
  return (
    <figure
      className="drawing synapse-drawing"
      aria-label="Featured engineering projects"
      aria-roledescription="carousel"
    >
      <div className="art">
        <span className="cross tl" />
        <span className="cross tr" />
        <span className="cross bl" />
        <span className="cross br" />
        <Image
          key={item.id}
          src={"/" + item.image + ".webp"}
          alt={item.figure || ""}
          width={1536}
          height={1024}
          unoptimized
          priority={index === 0}
        />
        {item.image === "gearbox" && (
          <svg className="leaders" viewBox="0 0 600 400" aria-hidden="true">
            <path
              d="M-38 381L645 6M20 400L648 54"
              strokeDasharray="8 5"
              opacity=".5"
            />
            <path d="M-18 325L600 -14M208 421L646 179" opacity=".3" />
            <path d="M291 135L203 47H100M397 231L467 301H568" />
            <circle cx="291" cy="135" r="5" />
            <circle cx="397" cy="231" r="5" />
            <text x="100" y="37">
              Planet gear
            </text>
            <text x="466" y="291">
              Ring gear
            </text>
          </svg>
        )}
      </div>
      <figcaption>
        <div className="flex items-center gap-2">
          <button
            aria-label="Previous illustration"
            className="round"
            onClick={() => set((slide + projects.length - 1) % projects.length)}
          >
            <ArrowLeft />
          </button>
          <button
            className="round"
            aria-label="Next illustration"
            onClick={() => set((slide + 1) % projects.length)}
          >
            <ArrowRight />
          </button>
        </div>
        <button
          className="figlink"
          aria-live="polite"
          onClick={() => inspect(item)}
        >
          <span>Example {index + 1}</span>
          <i />
          {item.figure}
          <ArrowUpRight size={15} />
        </button>
      </figcaption>
    </figure>
  );
}
const audiences = [
  {
    title: "Solve an industrial problem",
    description:
      "Find engineering departments with the right skills, equipment and faculty to work on your challenge.",
    action: "Try as an industry representative",
    role: "industry",
    icon: Factory,
    points: [
      "Post a project in plain language",
      "Compare relevant departments",
      "Award a project to a supervised team",
    ],
  },
  {
    title: "Bring industry into your department",
    description:
      "Find practical engineering challenges for final year projects and showcase your department’s expertise.",
    action: "Try as a faculty member",
    role: "faculty",
    icon: Landmark,
    points: [
      "Discover industry-sponsored projects",
      "Manage department collaboration requests",
      "Assign a supervisor and students",
    ],
  },
  {
    title: "Build experience beyond the classroom",
    description:
      "Explore engineering challenges and show your faculty which projects match your interests.",
    action: "Try as a student",
    role: "student",
    icon: GraduationCap,
    points: [
      "Build a technical portfolio",
      "Send project interest to your faculty",
      "See your assigned project and team",
    ],
  },
] as const;
function Process() {
  const [which, set] = useState(0);
  const { account } = useDemo();
  const a = audiences[which];
  const Icon = a.icon;
  return (
    <section
      id="how-it-works"
      className="block-section process synapse-process"
    >
      <div className="wrap">
        <div className="sectionhead">
          <div>
            <h2>One platform. Three perspectives.</h2>
            <p className="fine mt-3">
              Choose your role to see exactly how SYNAPSE works for you.
            </p>
          </div>
          <div role="group" aria-label="Show workflow for" className="tabs">
            {workflows.map(({ name }, i) => (
              <button
                key={name}
                onClick={() => set(i)}
                aria-pressed={i === which}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className="audience-panel" id="get-started">
          <div>
            <div className="audience-icon">
              <Icon size={32} />
            </div>
            <h3>{a.title}</h3>
            <p>{a.description}</p>
            <Button asChild className="synapse-primary">
              <Link href={account ? "/dashboard" : "/login?role=" + a.role}>
                {account ? "Open your dashboard" : a.action} <ArrowRight />
              </Link>
            </Button>
          </div>
          <ul>
            {a.points.map((point) => (
              <li key={point}>
                <CheckCircle2 size={21} />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <h3 className="workflow-title">
          How it works for {workflows[which].name.toLowerCase()}
        </h3>
        <div className="steps" aria-live="polite" key={which}>
          {workflows[which].steps.map(([Icon, title, desc], i) => (
            <article key={title}>
              <div className="step-icon">
                <Icon size={26} />
              </div>
              <small>Step {i + 1}</small>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
function Showcase({
  projects,
  departments,
  inspect,
}: ViewProps & { inspect: Inspect }) {
  return (
    <>
      <section className="block-section" id="projects">
        <div className="wrap">
          <div className="sectionhead">
            <h2>Featured industrial projects</h2>
            <Link href="/projects" className="textlink">
              All projects <ArrowRight />
            </Link>
          </div>
          <div className="cards">
            {projects.map((p) => (
              <button className="feature" key={p.id} onClick={() => inspect(p)}>
                <div className="featured-img">
                  <Image
                    src={"/" + p.image + ".webp"}
                    width={300}
                    height={200}
                    alt=""
                  />
                </div>
                <div className="p-6">
                  <div className="fine flex justify-between gap-2">
                    {p.org}
                    <ArrowUpRight size={17} />
                  </div>
                  <h3>{p.title}</h3>
                  <p className="featured-summary">{p.summary}</p>
                  <Tags tags={p.tags} />
                  <span className="feature-cta">
                    View project <ArrowRight size={16} />
                  </span>
                </div>
              </button>
            ))}
          </div>
          <p className="fine mt-5">{demoNotice}</p>
        </div>
      </section>
      <section id="departments" className="block-section bg-white">
        <div className="wrap">
          <div className="sectionhead">
            <h2>Featured departments</h2>
            <Link href="/departments" className="textlink">
              Department directory <ArrowRight />
            </Link>
          </div>
          <div className="dept-list">
            {departments.map((d, i) => {
              const Icon = [Landmark, FlaskConical, School][i];
              return (
                <button key={d.id} onClick={() => inspect(d)}>
                  <span className="step-icon">
                    <Icon />
                  </span>
                  <span>
                    <b>{d.title}</b>
                    <span className="fine flex items-center gap-1 mt-1">
                      {d.org} · <MapPin size={13} />
                      {d.city}
                    </span>
                  </span>
                  <Tags tags={d.tags.slice(0, 2)} />
                  <ChevronRight size={20} />
                </button>
              );
            })}
          </div>
          <p className="fine mt-5">
            University names are illustrative. These sample profiles do not
            imply partnerships.
          </p>
        </div>
      </section>
    </>
  );
}
export default function Landing({ projects, departments }: ViewProps) {
  const router = useRouter();
  const { d, account } = useDemo();
  const inspect = (e: Entry) =>
    router.push((projects.includes(e) ? "/projects/" : "/departments/") + e.id);
  return (
    <>
      <Header />
      <main id="main">
        <section className="hero synapse-hero">
          <div className="wrap hero-inner">
            <div className="copy">
              <div className="eyebrow">
                Engineering collaboration in Pakistan
              </div>
              <h1>
                Connecting academia
                <br className="hero-break" /> with <em>industry.</em>
              </h1>
              <p>
                Real industrial challenges. University engineering expertise.
                Faculty-supervised student teams. Turn ideas into real-world
                solutions, together.
              </p>
              <div className="actions">
                <Button asChild size="lg" className="hero-primary">
                  <a href="#how-it-works">
                    Get started <ArrowRight />
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="hero-secondary"
                >
                  <Link href="/projects">
                    Explore projects <ArrowUpRight />
                  </Link>
                </Button>
              </div>
              <Link
                className="hero-demo"
                href={account ? "/dashboard" : "/login"}
              >
                {account
                  ? "Return to your dashboard"
                  : "Already know your role? Try the interactive demo"}{" "}
                <ArrowRight size={15} />
              </Link>
            </div>
            <div className="hero-visual">
              <div className="hero-photo-label">
                <Network size={18} /> From industrial challenge to engineering
                solution
              </div>
              <Drawing projects={projects} inspect={inspect} />
              <div className="hero-connection">
                <span>
                  <Factory size={20} /> Industry
                </span>
                <ArrowRight size={15} />
                <span>
                  <Landmark size={20} /> Department
                </span>
                <ArrowRight size={15} />
                <span>
                  <GraduationCap size={21} /> Student team
                </span>
              </div>
            </div>
          </div>
        </section>
        <section
          className="hero-stats"
          aria-label="Example opportunities in this prototype"
        >
          <div className="wrap hero-stat-inner">
            <span className="stat-caption">Explore the demo ecosystem</span>
            <Link href="/projects">
              <strong>
                {d.projects.filter((p) => p.status !== "Draft").length}
              </strong>
              <span>Published projects</span>
              <ArrowUpRight size={16} />
            </Link>
            <Link href="/departments">
              <strong>
                {d.profiles.filter((p) => p.kind === "departments").length}
              </strong>
              <span>Engineering departments</span>
              <ArrowUpRight size={16} />
            </Link>
            <Link href="/industries">
              <strong>
                {d.profiles.filter((p) => p.kind === "industries").length}
              </strong>
              <span>Companies</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>
        <Process />
        <ProjectVideos />
        <Showcase
          projects={projects}
          departments={departments}
          inspect={inspect}
        />
        <section className="block-section faculty-strip">
          <div className="wrap">
            <div className="sectionhead">
              <h2>Meet the supervisors</h2>
              <Link className="textlink" href="/faculty">
                Explore faculty <ArrowRight />
              </Link>
            </div>
            <div className="cards">
              {d.profiles
                .filter(
                  (x) =>
                    x.kind === "faculty" &&
                    x.fields.availability === "Available",
                )
                .filter((_, i) => i % 2 === 0)
                .slice(0, 3)
                .map((x) => (
                  <Link key={x.id} className="panel" href={"/faculty/" + x.id}>
                    <Mark x={x} />
                    <h3>{x.name}</h3>
                    <p className="fine mb-4">
                      {uni(d, x)} · {x.fields.research}
                    </p>
                    <Tags tags={x.skills} />
                  </Link>
                ))}
            </div>
          </div>
        </section>
        <section id="patents" className="block-section">
          <div className="wrap patents">
            <div>
              <div className="eyebrow">Patent marketplace</div>
              <h2>From university labs to industry</h2>
              <p>
                Explore patents and prototypes, then tell a research team how
                you would use their work on your production line.
              </p>
              <Button asChild>
                <Link href="/patents">
                  Explore listings <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="inventions">
              {d.patents.slice(0, 2).map((p) => (
                <Link key={p.id} href={"/patents/" + p.id}>
                  <Image
                    src={"/" + p.image + ".webp"}
                    alt=""
                    width={175}
                    height={110}
                  />
                  <small>{p.status}</small>
                  <strong>{p.title} ↗</strong>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section className="block-section synapse-faq">
          <div className="wrap faq-layout">
            <div>
              <h2>Questions before you start?</h2>
              <p className="fine mt-4">
                Learn how collaboration works, or follow our step-by-step guide.
              </p>
              <Link className="textlink mt-6" href="/guide">
                Read the demo guide <ArrowRight />
              </Link>
            </div>
            <div>
              {[
                [
                  "Who is SYNAPSE for?",
                  "Manufacturing companies, engineering departments and faculty, and university students interested in supervised industrial projects.",
                ],
                [
                  "Do I need engineering expertise to post a project?",
                  "No. Industry representatives can describe a problem in plain language, use an engineering template or answer five guided questions to create a draft.",
                ],
                [
                  "Can students apply directly to a company?",
                  "Students send an expression of interest to a faculty member in their own department. The department represents them in industry discussions.",
                ],
                [
                  "How are departments matched?",
                  "Recommendations consider skills, previous experience, laboratory facilities, timing and location. Companies choose which departments to contact.",
                ],
                [
                  "What happens after a project is awarded?",
                  "The department selects a faculty supervisor and student team. This prototype demonstrates the workflow up to team assignment.",
                ],
                [
                  "Is this a live commercial platform?",
                  "This is a working demonstration using fictional records and browser-local data. It does not yet support cross-device collaboration or production authentication.",
                ],
              ].map(([question, answer]) => (
                <details key={question}>
                  <summary>
                    {question}
                    <ChevronDown size={19} />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className="synapse-closing">
          <div className="wrap">
            <h2>
              Great engineering begins
              <br /> with collaboration.
            </h2>
            <p>Connect. Collaborate. Create.</p>
            <Button asChild size="lg" className="hero-primary">
              <a href="#how-it-works">
                Get started <ArrowRight />
              </a>
            </Button>
          </div>
        </section>
      </main>
      <footer className="synapse-footer">
        <div className="wrap">
          <div className="flex items-center gap-8 justify-between flex-wrap">
            <Brand />
            <nav className="flex flex-wrap gap-6">
              {links.map(([name, href]) => (
                <a href={href} key={href}>
                  {name}
                </a>
              ))}
              <Link href="/guide">Help &amp; guide</Link>
              <Link href="/login">Sign in ↗</Link>
            </nav>
          </div>
          <div className="footline">
            <span>© 2026 SYNAPSE</span>
            <span>{demoNotice}</span>
          </div>
        </div>
      </footer>
    </>
  );
}
