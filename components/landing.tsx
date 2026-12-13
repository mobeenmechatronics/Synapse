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
} from "lucide-react";
import { Brand } from "./brand";
import { Button } from "./ui/button";
import { Modal, Tags } from "./modal";
import { Mark } from "./common";
import { type Entry, demoNotice, uni } from "@/lib/data";

const links = [
  ["How it works", "#how-it-works"],
  ["Projects", "/projects"],
  ["Industries", "/industries"],
  ["Departments", "/departments"],
  ["Patents", "/patents"],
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
    role: "academic",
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
    <header className="sitehead">
      <div className="wrap flex h-full items-center justify-between">
        <Brand />
        <nav className="hidden lg:flex gap-10">{navigation}</nav>
        <div className="flex gap-3 items-center">
          <Button asChild className="demo-link">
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
  const item = projects[slide];
  return (
    <figure
      className="drawing"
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
          priority={slide === 0}
        />
        {slide === 0 && (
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
          <span>Fig. 0{slide + 1}</span>
          <i />
          {item.figure}
          <ArrowUpRight size={15} />
        </button>
      </figcaption>
    </figure>
  );
}
function Process() {
  const [which, set] = useState(0);
  return (
    <section id="how-it-works" className="block-section process">
      <div className="wrap">
        <div className="sectionhead">
          <h2>How it works</h2>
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
        <div className="steps" aria-live="polite" key={which}>
          {workflows[which].steps.map(([Icon, title, desc], i) => (
            <article key={title}>
              <div className="step-icon">
                <Icon size={26} />
              </div>
              <small>0{i + 1}</small>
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
                  <Tags tags={p.tags} />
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
  const { d } = useDemo();
  const inspect = (e: Entry) =>
    router.push((projects.includes(e) ? "/projects/" : "/departments/") + e.id);
  return (
    <>
      <Header />
      <main id="main">
        <section className="hero">
          <div className="wrap hero-inner">
            <div className="copy">
              <div className="eyebrow">
                Pakistan’s engineering network · Demo
              </div>
              <h1>
                Industry challenges.
                <br />
                <em>University expertise.</em>
              </h1>
              <p>
                Turn a factory problem into a final year project. Find a
                university lab in Pakistan, agree on a brief and work with a
                faculty-led student team.
              </p>
              <div className="actions">
                <Button asChild size="lg">
                  <Link href="/projects">
                    <Factory />
                    Explore projects
                    <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/departments">
                    <Landmark />
                    Find departments
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>
            <Drawing projects={projects} inspect={inspect} />
          </div>
        </section>
        <section className="bridge">
          <div className="wrap">
            <h2>Why work together?</h2>
            <p>
              Small manufacturers often lack an in-house R&amp;D team.
              Engineering students need access to equipment, samples and real
              design constraints. SYNAPSE brings both sides to the same project
              brief.
            </p>
          </div>
        </section>
        <Process />
        <section className="benefits">
          <div className="wrap">
            <h2>What each partner gains</h2>
            <div className="cards">
              {(
                [
                  [
                    Factory,
                    "Industry",
                    "Explore a design problem with a university lab before committing a limited R&D budget to production.",
                  ],
                  [
                    Landmark,
                    "Academic departments",
                    "Bring manufacturing challenges into final year projects and build lasting relationships with local firms.",
                  ],
                  [
                    GraduationCap,
                    "Students",
                    "Apply your coursework to a real design brief and build a portfolio under faculty supervision.",
                  ],
                ] as const
              ).map(([Icon, title, desc], i) => (
                <article key={i}>
                  <Icon size={28} />
                  <h3>{title}</h3>
                  <p>{desc}</p>
                  <Link href="/login" className="textlink">
                    Sign in as {["industry", "faculty", "a student"][i]}
                    <ArrowRight />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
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
      </main>
      <footer>
        <div className="wrap">
          <div className="flex items-center gap-8 justify-between flex-wrap">
            <Brand />
            <nav className="flex flex-wrap gap-6">
              {links.map(([name, href]) => (
                <a href={href} key={href}>
                  {name}
                </a>
              ))}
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
