"use client";
import { validProfileImage } from "@/lib/profile-media";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  Cog,
  Cpu,
  Package,
  Layers,
  Hexagon,
  Droplet,
  Sun,
  ScanLine,
  CircuitBoard,
  ArrowRight,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import {
  type Profile,
  type Project,
  member,
  uni,
  affiliation,
  projectPath,
  urlFor,
  split,
  unique,
  safeLink,
} from "@/lib/data";
import { useDemo } from "./demo-state";
import { Button } from "./ui/button";
import { Modal } from "./modal";
export function Go({
  href,
  children,
  outline = false,
}: {
  href: string;
  children: ReactNode;
  outline?: boolean;
}) {
  return (
    <Button variant={outline ? "outline" : "default"} asChild>
      <Link href={href}>{children}</Link>
    </Button>
  );
}
export function Heading({
  title,
  sub,
  children,
  kicker,
}: {
  title: string;
  sub?: ReactNode;
  children?: ReactNode;
  kicker?: string;
}) {
  return (
    <div className="page-title">
      <div>
        {kicker && <div className="kicker">{kicker}</div>}
        <h1>{title}</h1>
        {sub && <div className="fine">{sub}</div>}
      </div>
      {children}
    </div>
  );
}
export function Box({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-title">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
export function More({
  href,
  children = "View all",
}: {
  href: string;
  children?: ReactNode;
}) {
  return (
    <Link className="textlink" href={href}>
      {children}
      <ArrowRight />
    </Link>
  );
}
export function Empty({
  children = "No records yet.",
}: {
  children?: ReactNode;
}) {
  return <p className="empty">{children}</p>;
}
export function Status({ s }: { s: string }) {
  return (
    <span className="status" data-status={s}>
      {s}
    </span>
  );
}
export function initials(x: Profile) {
  return x.name
    .trim()
    .split(/\s+/)
    .filter((w) => w !== "&")
    .slice(0, x.kind === "industries" ? 3 : 2)
    .map((w) => w[0])
    .join("");
}
export function Mark({ x }: { x: Profile }) {
  const pos = x.photo;
  if (x.fields.avatar && validProfileImage(x.fields.avatar))
    return (
      <span
        aria-hidden
        className={"mark custom-profile-avatar " + x.kind}
        style={{ backgroundImage: `url("${x.fields.avatar}")` }}
      />
    );
  const color = [
    "#215b60",
    "#394e7a",
    "#914c2b",
    "#2a5364",
    "#516345",
    "#704959",
  ][(x.id.charCodeAt(x.id.length - 1) + x.cover) % 6];
  const Logo = [
    Cog,
    Cpu,
    Package,
    Layers,
    Hexagon,
    Droplet,
    Sun,
    ScanLine,
    CircuitBoard,
  ][Number(x.id.slice(1))];
  if (pos >= 0)
    return (
      <span
        aria-hidden
        className="portrait"
        style={{
          backgroundPosition:
            (pos % 6) * 20 + "% " + Math.floor(pos / 6) * 20 + "%",
        }}
      />
    );
  return (
    <span
      aria-hidden
      className={"mark " + x.kind}
      style={{ backgroundColor: color }}
    >
      {x.kind === "industries" && Logo ? (
        <Logo size="63%" strokeWidth={1.8} />
      ) : (
        initials(x)
      )}
    </span>
  );
}
export function Cover({ n, image }: { n: number; image?: string }) {
  if (image && validProfileImage(image))
    return (
      <div
        className="cover custom-profile-cover"
        style={{ backgroundImage: `url("${image}")` }}
      />
    );
  return (
    <div className="cover">
      <div
        style={{
          backgroundImage: n >= 6 ? "url(/industrial.webp)" : undefined,
          backgroundPosition: "center " + 20 * (n % 6) + "%",
        }}
      />
    </div>
  );
}
export function Row({
  href,
  title,
  sub,
  left,
  status,
}: {
  href: string;
  title: string;
  sub?: ReactNode;
  left?: ReactNode;
  status?: string;
}) {
  return (
    <Link className="line-item" href={href}>
      {left}
      <span className="flex-1">
        <strong>{title}</strong>
        {sub && <small>{sub}</small>}
      </span>
      {status && <Status s={status} />}
      <ChevronRight size={16} />
    </Link>
  );
}
export function Person({ x, sub }: { x: Profile; sub?: string }) {
  const { d } = useDemo();
  return (
    <Row
      left={<Mark x={x} />}
      title={x.name}
      sub={
        sub ||
        (x.kind === "faculty"
          ? x.fields.designation + " · " + x.fields.specialization
          : x.kind === "students"
            ? x.fields.headline
            : affiliation(d, x) + " · " + x.city)
      }
      href={urlFor(x)}
    />
  );
}
export function Work({
  p,
  sub,
  status,
}: {
  p: Project;
  sub?: ReactNode;
  status?: string;
}) {
  const { d } = useDemo(),
    c = member(d, p.company);
  return (
    <Row
      left={<Mark x={c} />}
      title={p.title}
      sub={sub || c.name + " · " + p.city}
      status={status || p.status}
      href={projectPath(p)}
    />
  );
}
export function Ref({ id }: { id: string }) {
  const { d } = useDemo(),
    x = member(d, id);
  return (
    <Link className="ref" href={urlFor(x)}>
      {x.name}
      {x.kind === "departments" ? " · " + uni(d, x) : ""}
    </Link>
  );
}
export function External({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return safeLink(href) ? (
    <a target="_blank" rel="noopener noreferrer" href={href} className="ref">
      {children} ↗
    </a>
  ) : null;
}
export function Fact({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return children ? (
    <div className="fact">
      <b>{name}</b>
      <div>{children}</div>
    </div>
  ) : null;
}
export function Query({
  value,
  set,
  placeholder = "Search",
}: {
  value: string;
  set: (s: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="query">
      <Search size={17} />
      <input
        type="search"
        className="field"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </div>
  );
}
export function Field({
  label,
  v,
  set,
  type = "text",
  required = false,
  options,
  placeholder,
  wide = false,
  min,
  max,
}: {
  label: string;
  v: string;
  set: (s: string) => void;
  type?: string;
  required?: boolean;
  options?: string[];
  placeholder?: string;
  wide?: boolean;
  min?: number;
  max?: number;
}) {
  const props = {
    className: "field",
    value: v,
    required,
    placeholder,
    onChange: (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) => set(e.target.value),
  };
  return (
    <label className={"control " + (wide || type === "area" ? "wide" : "")}>
      {label}
      {required ? " *" : ""}
      {options ? (
        <select {...props}>
          {!options.includes("") && <option value="">Choose…</option>}
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : type === "area" ? (
        <textarea rows={3} {...props} />
      ) : (
        <input {...props} type={type} min={min} max={max} maxLength={400} />
      )}
    </label>
  );
}
export function Chips({
  label,
  values,
  set,
  choices = [],
}: {
  label: string;
  values: string[];
  set: (v: string[]) => void;
  choices?: string[];
}) {
  const [q, change] = useState("");
  function add() {
    if (!q.trim()) return;
    set(unique([...values, ...split(q)]));
    change("");
  }
  return (
    <div className="wide control">
      <label>
        {label}
        <input
          className="field"
          placeholder="Type or select, then press Enter"
          list={label.replaceAll(" ", "-")}
          value={q}
          onChange={(e) => change(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => {
            if (["Enter", ","].includes(e.key)) {
              e.preventDefault();
              add();
            }
          }}
        />
      </label>
      <datalist id={label.replaceAll(" ", "-")}>
        {choices.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </datalist>
      <div className="flex flex-wrap gap-1 mt-2">
        {values.map((x) => (
          <button
            className="tag gap-2"
            key={x}
            type="button"
            aria-label={"Remove " + x}
            onClick={() => set(values.filter((v) => v !== x))}
          >
            {x}
            <X size={14} />
          </button>
        ))}
      </div>
    </div>
  );
}
export function Confirm({
  label,
  children,
  run,
  disabled = false,
  outline = false,
}: {
  label: string;
  children: ReactNode;
  run: () => void;
  disabled?: boolean;
  outline?: boolean;
}) {
  const [show, toggle] = useState(false);
  return (
    <>
      <Button
        type="button"
        variant={outline ? "outline" : "default"}
        data-danger={/withdraw|decline|reset|remove|delete/i.test(label)}
        disabled={disabled}
        onClick={() => toggle(true)}
      >
        {label}
      </Button>
      {show && (
        <Modal title={label} close={() => toggle(false)}>
          <div className="my-5 text-muted">{children}</div>
          <div className="tools">
            <Button
              data-danger={/withdraw|decline|reset|remove|delete/i.test(label)}
              onClick={() => {
                toggle(false);
                run();
              }}
            >
              Confirm
            </Button>
            <Button variant="outline" onClick={() => toggle(false)}>
              Cancel
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function Unavailable() {
  return (
    <>
      <Heading
        title="Page unavailable"
        sub="This record is private or does not exist."
      />
      <Go href="/projects">Browse projects</Go>
    </>
  );
}
