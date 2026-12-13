import Image from "next/image";
import Link from "next/link";
import { Brand } from "@/components/brand";
const shots = [
  ["home", "Home"],
  ["marketplace", "Project marketplace"],
  ["project", "Project brief"],
  ["industry", "Industry profile"],
  ["department", "Department profile"],
  ["faculty", "Faculty profile"],
  ["student", "Student profile"],
  ["create", "Project templates"],
  ["matching", "Department matching"],
  ["comparison", "Side-by-side comparison"],
  ["collaboration", "Collaboration progress"],
  ["team", "Team selection"],
  ["assignment", "Assignment summary"],
  ["patents", "Patent marketplace"],
  ["inquiry", "Commercial inquiry"],
  ["mobile-home", "Mobile home"],
  ["mobile-student", "Mobile profile"],
  ["mobile-tracker", "Mobile tracker"],
];
export default function Gallery() {
  return (
    <main id="main" className="wrap py-10" style={{ maxWidth: 1180 }}>
      <div className="tools">
        <Brand />
        <Link className="ref" href="/guide">
          Presentation guide
        </Link>
        <Link className="ref" href="/login">
          Open the demo ↗
        </Link>
      </div>
      <h1 style={{ whiteSpace: "normal", fontSize: "clamp(30px,4vw,48px)" }}>
        SYNAPSE screenshots
      </h1>
      <p className="fine">
        Fictional examples captured in Chromium. Select a screen to open the
        full-resolution PNG.
      </p>
      <nav className="quick-filters">
        {shots.map(([id, name]) => (
          <a key={id} href={"#" + id} className="tag">
            {name}
          </a>
        ))}
      </nav>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {shots.map(([id, name], i) => (
          <section id={id} key={id} className="panel">
            <div className="flex flex-wrap items-center justify-between mb-4 gap-2">
              <h2 style={{ fontSize: 20 }}>
                {i + 1}. {name}
              </h2>
              <a className="ref" href={"/screenshots/" + id + ".png"} download>
                Save PNG
              </a>
            </div>
            <a href={"/screenshots/" + id + ".png"}>
              <Image
                className="border border-line rounded-lg w-full h-auto mx-auto"
                style={{ maxWidth: id.startsWith("mobile") ? 280 : undefined }}
                unoptimized
                width={id.startsWith("mobile") ? 390 : 1440}
                height={1000}
                src={"/screenshots/" + id + ".png"}
                alt={name + " in SYNAPSE"}
              />
            </a>
          </section>
        ))}
      </div>
    </main>
  );
}
