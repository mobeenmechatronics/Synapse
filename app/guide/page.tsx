import { readFileSync } from "node:fs";
import { Brand } from "@/components/brand";
import Link from "next/link";
export default function Guide() {
  const guide = readFileSync("DEMO_GUIDE.md", "utf8");
  return (
    <main className="wrap py-10" id="main" style={{ maxWidth: 890 }}>
      <nav className="tools mb-10">
        <Brand />
        <Link className="ref" href="/login">
          Demo login
        </Link>
        <Link className="ref" href="/screenshots">
          Screenshots
        </Link>
        <a className="ref" href="/DEMO_GUIDE.md" download>
          Download guide ↓
        </a>
      </nav>
      {guide
        .trim()
        .split("\n\n")
        .map((block, i) =>
          block.startsWith("# ") ? (
            <h1
              key={i}
              style={{ whiteSpace: "normal", fontSize: "clamp(32px,4vw,50px)" }}
            >
              {block.slice(2)}
            </h1>
          ) : block.startsWith("## ") ? (
            <h2 key={i} style={{ fontSize: 25, margin: "32px 0 14px" }}>
              {block.slice(3)}
            </h2>
          ) : block.startsWith("- ") ? (
            <ul key={i} className="panel space-y-3 leading-relaxed">
              {block.split("\n").map((line) => (
                <li key={line} className="border-l-2 border-teal pl-4">
                  {line.slice(2)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-4 leading-relaxed" key={i}>
              {block}
            </p>
          ),
        )}
    </main>
  );
}
