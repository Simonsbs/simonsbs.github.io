import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Github } from "../components/BrandIcons";
import { Link } from "react-router-dom";
import { caseStudies, profile } from "../data/portfolio";
import {
  Eyebrow,
  FilterButtons,
  PageMeta,
  useInteractive,
} from "../components/UI";
import CaseStudyCard from "../components/CaseStudyCard";
import StandaloneProjects from "../components/StandaloneProjects";

const filters = [
  "All work",
  ...new Set(
    caseStudies.flatMap((study) => [study.category, ...(study.topics ?? [])]),
  ),
];

export default function Work() {
  const ready = useInteractive();
  const [filter, setFilter] = useState("All work");
  const selected = caseStudies.filter(
    (study) =>
      filter === "All work" ||
      study.category === filter ||
      study.topics?.includes(filter),
  );
  return (
    <>
      <PageMeta
        title="Projects & case studies"
        description="Explore Simon Stirling’s production work in data platforms, generative AI, .NET and systems integration, plus five live engineering demos."
      />
      <section className="page-intro shell">
        <Eyebrow>Portfolio</Eyebrow>
        <h1>
          Projects & <span>case studies</span>
        </h1>
        <div className="page-intro-bottom">
          <p>
            These anonymised examples cover production work and a retrieval
            prototype. You can also{" "}
            <a className="inline-link" href="#demos">
              skip to the live demos
            </a>{" "}
            built with synthetic data.
          </p>
          <a
            className="text-link"
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github size={17} />
            Public code on GitHub
            <ArrowUpRight size={17} />
          </a>
        </div>
      </section>
      <section
        className="shell collection-section"
        aria-label="Delivery case studies"
      >
        <div className="collection-toolbar case-toolbar">
          <select
            aria-label="Filter case studies"
            value={filter}
            disabled={!ready}
            onChange={(event) => setFilter(event.target.value)}
          >
            {filters.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <FilterButtons
            label="Filter case studies"
            options={filters}
            value={filter}
            onChange={setFilter}
          />
          <span className="result-count" role="status">
            {selected.length}{" "}
            {selected.length === 1 ? "case study" : "case studies"}
          </span>
        </div>
        <div className="case-gallery">
          {selected.map((study) => (
            <CaseStudyCard key={study.id} study={study} />
          ))}
        </div>
        <StandaloneProjects />
        <section aria-label="Open-source tools" className="keylore-link">
          <div className="overline">Open source</div>
          <h2>KeyLore</h2>
          <p>
            KeyLore lets AI coding tools request access to credentials without
            putting the secret values in a prompt. Read the{" "}
            <a className="inline-link" href="https://keylore.bestdev.co.il/">
              project overview
            </a>{" "}
            or follow the{" "}
            <a
              className="inline-link"
              href="https://keylore.bestdev.co.il/docs/install.html"
            >
              installation guide
            </a>
            .
          </p>
        </section>
        <div className="personal-link">
          <Link to="/apps/" className="more-link">
            Personal projects <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="collection-footer">
          <p>Hiring for an architecture role?</p>
          <Link to="/contact" className="button button-primary">
            Discuss a role
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
