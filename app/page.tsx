"use client";
import Landing from "@/components/landing";
import { useDemo } from "@/components/demo-state";
import { member, uni } from "@/lib/data";
export default function Home() {
  const { d } = useDemo();
  return (
    <Landing
      projects={d.projects
        .filter((x) => x.figure && x.status !== "Draft")
        .slice(0, 3)
        .map((p) => ({
          ...p,
          org: member(d, p.company).name,
          tags: p.skills.slice(0, 2),
        }))}
      departments={d.profiles
        .filter((x) => x.kind === "departments")
        .slice(0, 3)
        .map((x) => ({
          ...x,
          title: x.name,
          summary: x.about,
          tags: x.skills,
          org: uni(d, x),
        }))}
    />
  );
}
