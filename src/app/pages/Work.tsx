import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Github } from "../components/BrandIcons";
import { Link } from "react-router-dom";
import { caseStudies, profile } from "../data/portfolio";
import { Eyebrow, PageMeta } from "../components/UI";
import CaseStudyCard from "../components/CaseStudyCard";
import StandaloneProjects from "../components/StandaloneProjects";
import MobileAppCards from "../components/MobileAppCards";
import "../mobile-apps.css";

const filters = [
  "All work",
  ...new Set(caseStudies.map((study) => study.category)),
];

export default function Work() {
  const [filter, setFilter] = useState("All work");
  const selected = caseStudies.filter(
    (study) => filter === "All work" || study.category === filter,
  );
  return (
    <>
      <PageMeta
        title="Projects & case studies"
        description="Production case studies, live engineering demos and architecture walkthroughs by Simon Stirling."
      />
      <section className="page-intro shell">
        <Eyebrow>Portfolio</Eyebrow>
        <h1>
          Projects & <span>case studies</span>
        </h1>
        <div className="page-intro-bottom">
          <p>
            Explore the decisions behind my customer work, or{" "}
            <a className="inline-link" href="#demos">
              skip to the live demos
            </a>{" "}
            to try the software and see how it works.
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
        <div className="collection-toolbar">
          <div className="filter-buttons" aria-label="Filter case studies">
            {filters.map((item) => (
              <button
                key={item}
                className={filter === item ? "selected" : ""}
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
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
        <section
          className="mobile-apps-section"
          aria-labelledby="mobile-apps-heading"
        >
          <div className="delivery-heading">
            <div className="section-kicker">MOBILE APPS</div>
            <h2 id="mobile-apps-heading">Math For Maya</h2>
            <p>
              A maths practice app for children with offline addition and
              subtraction exercises.
            </p>
          </div>
          <MobileAppCards />
        </section>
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
