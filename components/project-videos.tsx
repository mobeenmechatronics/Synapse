"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { useDemo } from "./demo-state";
import { member } from "@/lib/data";

const clips = [
  {
    id: "drive",
    image: "gearbox",
    subject: "Mechanical design",
    title: "Planetary gearbox",
    detail:
      "Explore a compact gear assembly and the challenge of reproducing it locally.",
  },
  {
    id: "motor",
    image: "pcb",
    subject: "Electronics",
    title: "Motor controller PCB",
    detail:
      "Explore the electronics behind an industrial motor control replacement.",
  },
  {
    id: "robot",
    image: "arm",
    subject: "Industrial automation",
    title: "Robotic sorting",
    detail: "Explore how robotic handling can improve a packaging line.",
  },
];

export function ProjectVideos() {
  const { d } = useDemo();
  const [slide, setSlide] = useState(0);
  const clip = clips[slide];
  const project = d.projects.find(
    (p) => p.id === clip.id && p.status !== "Draft",
  );
  const move = (delta: number) =>
    setSlide((i) => (i + delta + clips.length) % clips.length);
  return (
    <section
      id="project-videos"
      className="block-section project-video-section"
      aria-label="Project video carousel"
    >
      <div className="wrap">
        <div className="sectionhead video-section-title">
          <div>
            <h2>Engineering projects in focus</h2>
            <p className="mt-3">
              Explore project ideas through short visual previews.
            </p>
          </div>
          <Link href="/projects" className="video-market-link">
            Explore all projects <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="video-carousel" aria-roledescription="carousel">
          <div className="video-screen">
            <video
              key={clip.id}
              controls
              playsInline
              preload="metadata"
              muted
              poster={"/" + clip.image + ".webp"}
              src={"/project-videos/" + clip.image + ".mp4"}
              aria-label={clip.title + " illustrated video preview"}
            />
          </div>
          <div className="video-description">
            <div className="video-copy" aria-live="polite">
              <div className="video-domain">{clip.subject}</div>
              <h3>{project?.title || clip.title}</h3>
              {project && (
                <p className="video-company">
                  {member(d, project.company).name}
                </p>
              )}
              <p>{clip.detail}</p>
              {project && (
                <Link
                  className="video-project-link"
                  href={"/projects/" + project.id}
                >
                  View project <ArrowRight size={17} />
                </Link>
              )}
            </div>
            <div className="video-nav">
              <button
                type="button"
                className="video-arrow"
                aria-label="Previous project video"
                onClick={() => move(-1)}
              >
                <ArrowLeft size={20} />
              </button>
              <span aria-live="polite">
                {slide + 1} / {clips.length}
              </span>
              <button
                type="button"
                className="video-arrow"
                aria-label="Next project video"
                onClick={() => move(1)}
              >
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </div>
        <div
          className="video-thumbnails"
          role="group"
          aria-label="Choose project video"
        >
          {clips.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={slide === index}
              onClick={() => setSlide(index)}
            >
              <span className="video-thumb-image">
                <Image
                  src={"/" + item.image + ".webp"}
                  width={96}
                  height={64}
                  alt=""
                />
                <span>
                  <Play size={16} fill="currentColor" />
                </span>
              </span>
              <span>
                <strong>{item.title}</strong>
                <small>{item.subject}</small>
              </span>
            </button>
          ))}
        </div>
        <p className="video-disclaimer">
          Illustrated demo previews, not recordings of completed projects.
        </p>
      </div>
    </section>
  );
}
