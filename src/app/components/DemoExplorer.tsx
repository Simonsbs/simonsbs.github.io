import DotNetLinks from "./DotNetLinks";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { projectPath, standaloneProjects } from "../data/standalone";
import { Github } from "./BrandIcons";
import { useInteractive } from "./UI";

const order = [
  "integration-lab",
  "knowledge-lab",
  "traceability-lab",
  "workflow-lab",
  "presales-workbench",
];
const demos = order.map((id) =>
  standaloneProjects.find((project) => project.id === id)!,
);

export default function DemoExplorer() {
  const ready = useInteractive();
  const [current, setCurrent] = useState(demos[0]);
  return (
    <section
      className="shell portfolio-section demos"
      aria-labelledby="demo-title"
    >
      <div>
        <div className="overline">Independent projects</div>
        <h2 id="demo-title">Live demos</h2>
        <p>
          Try the software, inspect the architecture or read the code. All five
          demos use synthetic data.
        </p>
        <div className="demo-options" role="group" aria-label="Choose a demo">
          {demos.map((project) => (
            <button
              key={project.id}
              type="button"
              aria-controls="demo-preview"
              disabled={!ready}
              aria-pressed={current.id === project.id}
              onClick={() => setCurrent(project)}
            >
              {project.name} <ChevronRight size={17} />
            </button>
          ))}
        </div>
      </div>
      <article id="demo-preview" aria-live="polite" aria-atomic="true">
        <Link
          className="demo-image"
          to={projectPath(current.id)}
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            key={current.id}
            src={current.screenshot.src}
            alt=""
            width="1200"
            height="800"
            loading="lazy"
          />
        </Link>
        <div className="demo-copy">
          <h3>{current.name}</h3>
          <p>{current.summary}</p>
          {current.id === "integration-lab" && <DotNetLinks />}
          <div className="demo-links">
            <a href={current.live} target="_blank" rel="noopener noreferrer">
              Live demo <ArrowUpRight size={16} />
            </a>
            <Link to={projectPath(current.id)}>
              Architecture <ArrowRight size={16} />
            </Link>
            <a
              href={current.repository}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github size={16} /> Source
            </a>
          </div>
        </div>
      </article>
    </section>
  );
}
