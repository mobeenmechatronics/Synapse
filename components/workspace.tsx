"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import * as Menu from "@radix-ui/react-dropdown-menu";
import {
  Bookmark,
  MessagesSquare,
  Bell,
  BookOpen,
  ChevronDown,
  ClipboardList,
  Factory,
  FilePlus2,
  FolderOpen,
  GraduationCap,
  Handshake,
  Landmark,
  LayoutDashboard,
  Lightbulb,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Users,
  ArrowLeft,
  Eye,
  EyeOff,
  ArrowRight,
  Mail,
  LogOut,
  UserRound,
  Building2,
  CircleHelp,
} from "lucide-react";
import {
  type Account,
  type DB,
  loginRoles,
  password,
  member,
  visible,
  canView,
  canManage,
  own,
  urlFor,
  personName,
  notices,
  inbox,
  incoming,
  demoNotice,
} from "@/lib/data";
import { login } from "@/lib/actions";
import { Brand } from "./brand";
import { Modal } from "./modal";
import { Button } from "./ui/button";
import { useDemo } from "./demo-state";
import {
  Go,
  Mark,
  initials,
  Query,
  Person,
  Work,
  Empty,
  Unavailable,
} from "./common";
import { Dashboard, Directory, Notifications } from "./dashboards";
import { ProfileView, Patents } from "./profiles";
import { Marketplace, ProjectView, Author } from "./projects";
import { Requests, Collaboration, Interests, Teams } from "./collaboration";

import { Saved, Commercial } from "./opportunities";
import { Row } from "./common";
import { HelpCenter } from "./get-started";
const pages = {
  help: ["Help & guide", CircleHelp],
  saved: ["Saved opportunities", Bookmark],
  commercial: ["Commercial interest", MessagesSquare],
  dashboard: ["Dashboard", LayoutDashboard],
  create: ["Create project", FilePlus2],
  mine: ["My projects", ClipboardList],
  requests: ["Requests", Handshake],
  interests: ["Student interest", Mail],
  students: ["Students", GraduationCap],
  assignments: ["Assignments", Users],
  projects: ["Project marketplace", FolderOpen],
  industries: ["Industries", Factory],
  departments: ["Departments", Landmark],
  faculty: ["Faculty", Users],
  patents: ["Patent marketplace", Lightbulb],
  notifications: ["Notifications", Bell],
  experiences: ["Experiences", BookOpen],
  profile: ["My profile", UserRound],
  department: ["My department", Building2],
} as const;
type Page = keyof typeof pages;
const explore: Page[] = [
  "projects",
  "industries",
  "departments",
  "faculty",
  "patents",
  "help",
];
const nav: Record<Account["role"], Page[]> = {
  industry: [
    "dashboard",
    "profile",
    "mine",
    "create",
    "requests",
    "assignments",
    "commercial",
  ],
  faculty: [
    "dashboard",
    "profile",
    "department",
    "requests",
    "interests",
    "students",
    "assignments",
    "commercial",
    "experiences",
  ],
  student: ["dashboard", "profile", "mine", "interests", "experiences"],
  admin: [
    "dashboard",
    "students",
    "requests",
    "interests",
    "assignments",
    "commercial",
  ],
};
function url(d: DB, k: Page) {
  return k === "profile"
    ? urlFor(own(d)!)
    : k === "department"
      ? "/departments/" + own(d)!.department
      : "/" + k;
}
function Login() {
  const { d, save } = useDemo();
  const role = useSearchParams().get("role");
  const initialAccount = d.accounts.find((a) => a.role === role);
  const [emailOverride, E] = useState<string | null>(null),
    [passwordOverride, P] = useState<string | null>(null),
    [show, S] = useState(false),
    [error, err] = useState("");
  // The role only fills the public demo credentials. The person must still
  // sign in through the existing login action.
  const email = emailOverride ?? initialAccount?.email ?? "";
  const pass = passwordOverride ?? (initialAccount ? password : "");
  return (
    <main id="main" className="auth synapse-auth">
      <div>
        <Brand />
        <h1>Sign in to SYNAPSE</h1>
        <p className="fine">
          Choose who you want to be in the demo, then sign in. No registration
          is needed.
        </p>
        <div className="kicker auth-role-heading">
          1. Choose your demo account
        </div>
        <div className="access">
          {d.accounts.map((a) => (
            <button
              key={a.id}
              aria-pressed={email === a.email}
              onClick={() => {
                E(a.email);
                P(password);
                err("");
              }}
            >
              {a.person ? (
                <Mark x={member(d, a.person)} />
              ) : (
                <span className="mark">BR</span>
              )}
              <span>
                {loginRoles[a.role]}
                <small>
                  {a.person ? personName(d, member(d, a.person)) : "Bilal Raza"}
                </small>
                <small className="role-task">
                  {
                    {
                      industry: "Post projects & find departments",
                      faculty: "Review requests & assign teams",
                      student: "Discover projects & build your portfolio",
                      admin: "Inspect demo records",
                    }[a.role]
                  }
                </small>
              </span>
            </button>
          ))}
        </div>
        <form
          className="stack auth-signin-form"
          onSubmit={(e) => {
            e.preventDefault();
            const route =
              new URLSearchParams(window.location.search).get("return") || "";
            const next = /^\/(projects|patents)\/[a-z0-9-]+$/i.test(route)
              ? route
              : "/dashboard";
            if (!save(login(email, pass), "Signed in", next))
              err("Check your email and password.");
          }}
        >
          <div className="kicker">2. Sign into your chosen account</div>
          <label className="control">
            Email address
            <input
              required
              className="field"
              autoComplete="username"
              type="email"
              value={email}
              onChange={(e) => E(e.target.value)}
            />
          </label>
          <label className="control">
            Password
            <span className="relative block">
              <input
                required
                className="field"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={pass}
                onChange={(e) => P(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-3 top-3"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => S(!show)}
              >
                {show ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </span>
          </label>
          {error && (
            <p role="alert" className="text-copper">
              {error}
            </p>
          )}
          <Button>
            Sign in <ArrowRight />
          </Button>
        </form>
        <p className="fine">
          Demo only. Accounts and data live in this browser. Please use
          fictional information.
        </p>
        <Link className="ref mt-5 inline-block" href="/">
          ← Back to website
        </Link>
      </div>
    </main>
  );
}
function Navigation({
  compact = false,
  close,
}: {
  compact?: boolean;
  close?: () => void;
}) {
  const { account, d } = useDemo();
  const pending = inbox(d).filter(
    (r) =>
      r.status === "Pending" && (account?.role === "admin" || incoming(d, r)),
  ).length;
  const list = (keys: Page[]) =>
    keys.map((k) => {
      const [baseLabel, Icon] = pages[k],
        label =
          k === "requests"
            ? "Collaboration requests"
            : k === "interests" && account?.role === "student"
              ? "My requests"
              : k === "assignments"
                ? "Project teams"
                : k === "create"
                  ? "Post a project"
                  : k === "patents"
                    ? "Research & patents"
                    : baseLabel,
        href = url(d, k);
      return (
        <Link
          key={k}
          title={label}
          aria-label={compact ? label : undefined}
          href={href}
          onClick={close}
          aria-current={window.location.pathname === href ? "page" : undefined}
        >
          <Icon />
          {!compact && label}
          {!compact && k === "requests" && pending > 0 && (
            <span className="count">{pending}</span>
          )}
        </Link>
      );
    });
  return (
    <nav className="side-nav" aria-label="Workspace">
      {account && <div>{list(nav[account.role])}</div>}
      <div>
        {!compact && <p className="kicker">Explore</p>}
        {list(explore)}
      </div>
      <div className="mt-auto">
        <Link href="/" aria-label="Back to homepage">
          <ArrowLeft />
          {!compact && "Back to homepage"}
        </Link>
      </div>
    </nav>
  );
}
function Finder({ close }: { close: () => void }) {
  const { d } = useDemo(),
    [q, Q] = useState("");
  const match = (s: string) => s.toLowerCase().includes(q.toLowerCase().trim());
  const people = d.profiles.filter(
    (x) =>
      visible(d, x) &&
      match(
        [
          x.name,
          x.city,
          ...x.domains,
          ...x.skills,
          x.fields.sector,
          x.fields.specialization,
        ].join(" "),
      ),
  );
  const projects = d.projects.filter(
    (p) =>
      canView(d, p) &&
      match(
        [
          p.title,
          member(d, p.company).name,
          p.city,
          ...p.domains,
          ...p.skills,
          p.summary,
        ].join(" "),
      ),
  );
  const patents = d.patents.filter((p) =>
    match(
      [p.title, p.domain, p.team, p.applications, member(d, p.owner).name].join(
        " ",
      ),
    ),
  );
  return (
    <Modal title="Search workspace" close={close}>
      <Query placeholder="Search by name, city or skill" value={q} set={Q} />
      <div className="results" onClick={close}>
        {!people.length && !projects.length && !patents.length && (
          <Empty>No results. Try CAD or Lahore.</Empty>
        )}
        {projects.map((p) => (
          <Work key={p.id} p={p} />
        ))}
        {patents.map((p) => (
          <Row
            key={p.id}
            title={p.title}
            href={"/patents/" + p.id}
            sub={p.status + " · " + p.domain}
          />
        ))}
        {people.map((x) => (
          <Person key={x.id} x={x} />
        ))}
      </div>
    </Modal>
  );
}
function Identity() {
  const { d, me, account, save } = useDemo();
  if (!account) return <Go href="/login">Sign in</Go>;
  const unread = notices(d).filter((n) => !n.read).length;
  return (
    <>
      <Link
        className="bell"
        href="/notifications"
        aria-label={"Notifications " + unread + " unread"}
      >
        <Bell size={20} />
        {unread > 0 && <span>{unread}</span>}
      </Link>
      <Menu.Root>
        <Menu.Trigger asChild>
          <button
            aria-label={"Profile menu · " + (me ? initials(me) : "BR")}
            className="identity"
          >
            {me ? (
              <Mark x={me} />
            ) : (
              <span aria-hidden className="mark">
                BR
              </span>
            )}
            <ChevronDown size={16} />
          </button>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content align="end" sideOffset={10} className="pop">
            <div>
              <b>{me ? personName(d, me) : "Bilal Raza"}</b>
              <p>{loginRoles[account.role]}</p>
              <p>{account.email}</p>
            </div>
            {me && (
              <Menu.Item asChild>
                <Link href={urlFor(me)}>My profile</Link>
              </Menu.Item>
            )}
            {me && (
              <Menu.Item asChild>
                <Link href={urlFor(me) + "/edit"}>Edit my profile</Link>
              </Menu.Item>
            )}
            {me?.kind === "faculty" && (
              <Menu.Item asChild>
                <Link href={"/departments/" + me.department + "/edit"}>
                  Edit my department
                </Link>
              </Menu.Item>
            )}
            {me && (
              <Menu.Item asChild>
                <Link href="/saved">Saved opportunities</Link>
              </Menu.Item>
            )}
            <Menu.Item asChild>
              <button
                className="logout"
                onClick={() =>
                  save(
                    (s) => {
                      s.session = "";
                    },
                    "Signed out",
                    "/login",
                  )
                }
              >
                <LogOut size={17} />
                Log out
              </button>
            </Menu.Item>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    </>
  );
}
function Content({ page, id, mode }: { page: Page; id: string; mode: string }) {
  const { d, account, me } = useDemo();
  if (
    ["departments", "faculty", "students", "industries"].includes(page) &&
    id
  ) {
    const x = d.profiles.find((v) => v.id === id && v.kind === page);
    return x && visible(d, x) && (mode !== "edit" || canManage(d, x.id)) ? (
      <ProfileView x={x} startEdit={mode === "edit"} />
    ) : (
      <Unavailable />
    );
  }
  if (
    !explore.includes(page) &&
    (!account ||
      (!nav[account.role].includes(page) &&
        page !== "notifications" &&
        !(page === "saved" && me)))
  )
    return <Unavailable />;
  if (page === "help") return <HelpCenter />;
  if (page === "commercial") return <Commercial id={id} />;
  if (page === "saved") return <Saved />;
  if (page === "dashboard") return <Dashboard />;
  if (page === "projects" && id) {
    const p = d.projects.find((v) => v.id === id);
    if (!p || !canView(d, p)) return <Unavailable />;
    if (mode === "edit")
      return me?.id === p.company &&
        ["Draft", "Open", "Under Discussion"].includes(p.status) ? (
        <Author initial={p} />
      ) : (
        <Unavailable />
      );
    return <ProjectView p={p} />;
  }
  if (page === "projects" || page === "mine")
    return <Marketplace mine={page === "mine"} />;
  if (page === "create") return <Author />;
  if (page === "requests") return id ? <Collaboration id={id} /> : <Requests />;
  if (page === "interests") return <Interests />;
  if (page === "assignments") return <Teams id={id} />;
  if (page === "notifications") return <Notifications />;
  if (page === "experiences" && me)
    return (
      <ProfileView
        x={me.kind === "faculty" ? member(d, me.department) : me}
        start="Experience"
      />
    );
  if (page === "patents") return <Patents id={id} />;
  if (page === "profile" && me) return <ProfileView x={me} />;
  if (page === "department" && me)
    return <ProfileView x={member(d, me.department)} />;
  if (["industries", "departments", "students", "faculty"].includes(page))
    return <Directory kind={page} />;
  return <Unavailable />;
}
export function Workspace({ path }: { path: string[] }) {
  const { account } = useDemo();
  const [compact, C] = useState(false),
    [panel, P] = useState("");
  const router = useRouter();
  const [section, id = "", mode = ""] = path,
    page = section as Page,
    Toggle = compact ? PanelLeftOpen : PanelLeftClose;
  if (
    !account &&
    (section === "login" ||
      (!explore.includes(page) && !(section === "students" && id)))
  )
    return <Login />;
  const active = section === "login" ? "dashboard" : page;
  return (
    <div className={"workspace" + (compact ? " compact" : "")}>
      <aside>
        <Brand compact={compact} />
        <Navigation compact={compact} />
      </aside>
      <div className="min-w-0">
        <header className="top">
          <Button
            className="desk"
            size="icon"
            variant="ghost"
            aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => C(!compact)}
          >
            <Toggle />
          </Button>
          <Button
            className="mobile"
            size="icon"
            variant="ghost"
            aria-label="Open sidebar"
            onClick={() => P("nav")}
          >
            <MenuIcon />
          </Button>
          <div className="crumb">
            <button onClick={() => router.push(account ? "/dashboard" : "/")}>
              {account ? loginRoles[account.role] : "SYNAPSE"}
            </button>
            <span>/</span>
            {pages[active]?.[0]}
          </div>
          <button
            className="search-btn"
            aria-label="Search workspace"
            onClick={() => P("search")}
          >
            <Search size={18} />
            <span>Search workspace</span>
          </button>
          <span className="demo-pill">Demo</span>
          <Identity />
        </header>
        <main id="main" className="workspace-main">
          <Content page={active} id={id} mode={mode} />
          <div className="demo-notice">{demoNotice}</div>
        </main>
      </div>
      {panel === "nav" && (
        <Modal drawer title="SYNAPSE" close={() => P("")}>
          <Navigation close={() => P("")} />
        </Modal>
      )}
      {panel === "search" && <Finder close={() => P("")} />}
    </div>
  );
}
