"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
  MapPin,
  Clock3,
  Factory,
} from "lucide-react";
import { useDemo } from "./demo-state";
import { demoNotice, imageNames, member, projectPath } from "@/lib/data";
import { Cover, Mark, Status } from "./common";
import { Tags } from "./modal";

const interval = 5000;
const motionQuery = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (callback: () => void) => {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};

export function ProjectSlider() {
  const { d } = useDemo();
  const projects = d.projects.filter((p) => p.status !== "Draft");
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState<boolean | undefined>(undefined);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const count = projects.length;
  const active = position % Math.max(count, 1);
  const project = projects[active];
  const autoplay = playing ?? !reducedMotion;
  const rotating = autoplay && !hovered && !focused && count > 1;

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(
      () => setPosition((i) => (i + 1) % count),
      interval,
    );
    return () => window.clearTimeout(timer);
  }, [position, rotating, count]);

  if (!project) return null;
  const company = member(d, project.company);
  const image = Object.prototype.hasOwnProperty.call(imageNames, project.image)
    ? project.image
    : "";
  const move = (delta: number) =>
    setPosition((i) => (i + delta + count) % count);

  return (
    <section
      id="project-slider"
      className="block-section project-slider-section"
      aria-label="Featured industrial projects"
    >
      <div className="wrap" id="projects">
        <div className="sectionhead slider-section-title">
          <div>
            <h2>Featured industrial projects</h2>
            <p className="mt-3">
              Discover engineering challenges and university–industry
              collaborations.
            </p>
          </div>
          <Link href="/projects" className="slider-market-link">
            Explore all projects <ArrowUpRight size={18} />
          </Link>
        </div>
        <div
          className="project-slider"
          aria-roledescription="carousel"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
          }}
        >
          <div
            key={project.id}
            className="project-slide"
            aria-live={rotating ? "off" : "polite"}
          >
            <div className="slider-visual">
              {image ? (
                <Image
                  src={"/" + image + ".webp"}
                  width={1536}
                  height={1024}
                  alt={project.figure || "Engineering illustration"}
                  unoptimized
                />
              ) : (
                <div className="slider-company-visual">
                  <Cover n={company.cover} image={company.fields.coverImage} />
                  <div className="slider-company-mark">
                    <Mark x={company} />
                    <strong>{company.name}</strong>
                    <span>
                      <Factory size={16} /> Industry profile
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="slide-copy">
              <div className="slide-topline">
                <Status s={project.status} />
                <span>{project.domains[0] || "Engineering"}</span>
              </div>
              <h3>{project.title}</h3>
              <div className="slide-company">
                <Mark x={company} />
                <strong>{company.name}</strong>
              </div>
              <p className="slide-summary">{project.summary}</p>
              <div className="slide-meta">
                <span>
                  <MapPin size={16} />
                  {project.city}
                </span>
                <span>
                  <Clock3 size={16} />
                  {project.duration} months
                </span>
              </div>
              <Tags tags={project.skills.slice(0, 3)} />
              <Link href={projectPath(project)} className="slide-project-link">
                View project <ArrowRight size={17} />
              </Link>
            </div>
          </div>
          {count > 1 && (
            <div className="slider-controls">
              <div className="slider-navigation">
                <button
                  type="button"
                  className="slider-round"
                  aria-label="Previous project"
                  onClick={() => move(-1)}
                >
                  <ArrowLeft size={20} />
                </button>
                <span className="slider-count">
                  {active + 1} / {count}
                </span>
                <button
                  type="button"
                  className="slider-round"
                  aria-label="Next project"
                  onClick={() => move(1)}
                >
                  <ArrowRight size={20} />
                </button>
              </div>
              <div
                className="slider-dots"
                role="group"
                aria-label="Select a project"
              >
                {projects.map((p, i) => (
                  <button
                    type="button"
                    key={p.id}
                    aria-label={"Show " + p.title}
                    aria-pressed={active === i}
                    onClick={() => setPosition(i)}
                  >
                    <span />
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="slider-pause"
                aria-label={
                  autoplay
                    ? "Pause automatic slideshow"
                    : "Play automatic slideshow"
                }
                onClick={() => setPlaying(!autoplay)}
              >
                {autoplay ? <Pause size={17} /> : <Play size={17} />}
                <span>{autoplay ? "Pause" : "Play"}</span>
              </button>
            </div>
          )}
        </div>
        <p className="slider-disclaimer">{demoNotice}</p>
      </div>
    </section>
  );
}
