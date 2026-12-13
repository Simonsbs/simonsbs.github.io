import { useEffect } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CodeXml,
  Tickets,
  Download,
  GraduationCap,
  Layers,
  MapPin,
  Users,
  Network,
  Timer,
  Workflow,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Github, Linkedin } from "../components/BrandIcons";
import {
  articlePath,
  articles,
  experience,
  expertise,
  featuredCases,
  caseArtwork,
  platformStudy,
  profile,
} from "../data/portfolio";
import { PageMeta } from "../components/UI";
import Contact from "../components/Contact";
import CaseStudyCard from "../components/CaseStudyCard";
import { sampleCodeUrl } from "../components/DotNetLinks";
import DemoExplorer from "../components/DemoExplorer";

const expertiseIcons = {
  architecture: Layers,
  integration: Network,
  engineering: CodeXml,
  delivery: Workflow,
};
const anchorIds: Record<string, string> = {
  "/about": "about",
  "/services": "expertise",
  "/resume": "experience",
  "/contact": "contact",
  "/blogpreview": "journal",
  "/work": "work",
};

function Introduction() {
  return (
    <section className="intro" aria-labelledby="hero-title">
      <div className="shell intro-inner">
        <picture className="intro-art">
          <source
            media="(max-width: 760px)"
            srcSet="/images/simon-stirling-small.webp"
          />
          <img
            src={profile.portrait}
            alt="Simon Stirling"
            width="1536"
            height="1024"
            fetchPriority="high"
          />
        </picture>
        <div className="intro-copy">
          <Link to="/contact/" className="availability">
            Open to full-time UK roles
          </Link>
          <h1 id="hero-title">
            Lead Solution <br />
            <span>Architect</span>
          </h1>
          <p>
            I design .NET systems on Azure and AWS. My latest data platform
            helps teams compare five inspection sites using dashboards and AI.
          </p>
          <div className="intro-actions">
            <Link to="/work/" className="button button-primary">
              View my work <ArrowDown size={18} />
            </Link>
            <a href={profile.cv} download className="button button-secondary">
              Download CV <Download size={17} />
            </a>
          </div>
          <div className="intro-details">
            <MapPin size={16} />
            <span>
              UK citizen <b>·</b> Four weeks’ notice
            </span>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Simon on LinkedIn"
            >
              <Linkedin size={20} />
            </a>
            <a
              className="sample-source"
              href={sampleCodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="C# sample from Integration Lab on GitHub (opens in a new tab)"
            >
              <Github size={18} /> C# sample
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

const highlights = [
  {
    icon: BriefcaseBusiness,
    value: "25+",
    label: "Years in software",
    to: "/resume/",
  },
  {
    icon: Users,
    value: "~25",
    label: "Direct reports",
    to: "/resume/",
  },
  {
    icon: Tickets,
    value: "~25,000",
    label: "Support tickets migrated",
    to: "/case-studies/service-desk-migration/",
  },
  {
    icon: Timer,
    value: "22%",
    label: "Lower average handling time",
    to: "/case-studies/support-assistant/",
  },
];

export default function Home() {
  const { pathname, key } = useLocation();
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = anchorIds[pathname.replace(/\/+$/, "")];
      if (target) {
        const section = document.getElementById(target);
        section?.focus({ preventScroll: true });
        section?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        });
      } else window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, key]);

  return (
    <>
      <PageMeta title={profile.headline} description={profile.description} />
      <Introduction />
      <div className="highlights">
        <div className="shell highlight-row">
          {highlights.map(({ icon: Icon, value, label, to }) => (
            <Link key={label} to={to}>
              <Icon size={32} strokeWidth={1.5} />
              <span>
                <strong>{value}</strong>
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div id="analytics-slot" />
      <section
        id="experience"
        tabIndex={-1}
        className="shell portfolio-section career"
      >
        <div id="about" tabIndex={-1}>
          <div className="overline">Career</div>
          <h2>Experience</h2>
          <p>
            After helping build a software company, I want to join a UK team
            full-time, guide its technical decisions and write code alongside
            the engineers I mentor.
          </p>
        </div>
        <div className="roles">
          {experience
            .slice(0, 2)
            .map(({ period, company, role, description, detail }) => (
              <article key={company}>
                <span>{period}</span>
                <h3>{role}</h3>
                <strong>{company}</strong>
                <p>{description}</p>
                {detail && <p>{detail}</p>}
              </article>
            ))}
          <details className="earlier-roles">
            <summary>Teaching & earlier roles</summary>
            {experience
              .slice(2)
              .map(({ period, company, role, description }) => (
                <article key={company}>
                  <span>{period}</span>
                  <h3>{role}</h3>
                  <strong>{company}</strong>
                  <p>{description}</p>
                </article>
              ))}
          </details>
        </div>
        <div className="career-details">
          <div className="career-availability">
            <strong>UK availability</strong>
            <p>
              {profile.workRights} {profile.relocation}
            </p>
          </div>
          <div className="career-cloud">
            <h3>Cloud delivery</h3>
            <p>
              I’ve built and supported applications on{" "}
              <strong>Azure since 2019</strong> and{" "}
              <strong>AWS since 2022</strong>.
            </p>
            <Link to="/case-studies/inspection-ai/" className="more-link">
              How the AWS data platform works <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="degree">
            <GraduationCap size={23} />
            <span>
              BSc Computer Science<small>University of the People, 2026</small>
            </span>
          </div>
          <Link to="/certificates/" className="more-link">
            Courses & certificates <ArrowUpRight size={16} />
          </Link>
          <a className="button button-secondary" href={profile.cv} download>
            Download CV <Download size={17} />
          </a>
        </div>
      </section>

      <section className="shell portfolio-section" id="work" tabIndex={-1}>
        <div className="section-top">
          <div>
            <div className="overline">Case studies</div>
            <h2>Production systems</h2>
          </div>
          <Link className="more-link" to="/projects/">
            All projects <ArrowRight size={18} />
          </Link>
        </div>
        <p className="work-context">
          I’ve anonymised these projects and redrawn the architecture to protect
          customer details.
        </p>
        <Link
          className="platform-feature"
          to={`/case-studies/${platformStudy.id}/`}
        >
          <div className="platform-feature-copy">
            <div className="overline">
              Featured project · AWS · {platformStudy.period}
            </div>
            <h3>{platformStudy.title}</h3>
            <p>
              I designed and built the platform end to end, from SQL Server
              ingestion to reporting and monitoring. Staff can compare sites in
              dashboards or ask questions in English and Hebrew.
            </p>
            <span className="more-link">
              Explore the architecture <ArrowRight size={18} />
            </span>
          </div>
          <img
            src={caseArtwork(platformStudy)}
            width="960"
            height="540"
            loading="lazy"
            alt=""
          />
        </Link>
        <div className="case-gallery">
          {featuredCases.map((study) => (
            <CaseStudyCard key={study.id} study={study} />
          ))}
        </div>
      </section>

      <section className="band" id="expertise" tabIndex={-1}>
        <div className="shell portfolio-section">
          <div className="section-top">
            <div>
              <div className="overline">Expertise</div>
              <h2>Architecture & engineering</h2>
            </div>
          </div>
          <div className="disciplines">
            {expertise.map((item) => {
              const Icon = expertiseIcons[item.icon];
              return (
                <article key={item.title}>
                  <Icon strokeWidth={1.5} size={30} />
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <Link to={item.path}>
                    {item.example}
                    <ArrowUpRight size={16} />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <DemoExplorer />

      <section className="shell portfolio-section" id="journal" tabIndex={-1}>
        <div className="section-top">
          <div>
            <div className="overline">Writing</div>
            <h2>Selected writing</h2>
          </div>
          <Link className="more-link" to="/blog/">
            All articles <ArrowRight size={18} />
          </Link>
        </div>
        <div className="articles-list">
          {articles
            .filter((article) => [39, 37, 32].includes(article.id))
            .map((article) => (
              <Link key={article.id} to={articlePath(article)}>
                <span>{article.category}</span>
                <h3>{article.title}</h3>
                <span>{article.readingMinutes} min read</span>
                <ArrowUpRight size={21} />
              </Link>
            ))}
        </div>
      </section>
      <section id="contact" className="contact-section" tabIndex={-1}>
        <div className="shell">
          <Contact />
        </div>
      </section>
    </>
  );
}
