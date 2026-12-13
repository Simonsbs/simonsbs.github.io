import { useEffect } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CodeXml,
  Download,
  GraduationCap,
  Layers,
  MapPin,
  MessagesSquare,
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
  formatDate,
  profile,
} from "../data/portfolio";
import { PageMeta } from "../components/UI";
import Contact from "../components/Contact";
import CaseStudyCard from "../components/CaseStudyCard";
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
            Open to full-time roles
          </Link>
          <h1 id="hero-title">
            Lead Solution{" "}
            <br />
            <span>Architect</span>
          </h1>
          <p>
            I modernise .NET applications, integrate enterprise systems and lead
            engineering teams from design to production.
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
              UK citizen <b>·</b> Open to relocation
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
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Simon on GitHub"
            >
              <Github size={20} />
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
    icon: MessagesSquare,
    value: "~25k",
    label: "Support tickets migrated",
    to: "/case-studies/service-desk-migration/",
  },
  {
    icon: Timer,
    value: "22%",
    label: "Lower average handling time",
    to: "/case-studies/support-assistant/",
  },
  {
    icon: CodeXml,
    value: "5",
    label: "Live engineering demos",
    to: "/projects/#demos",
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

      <section className="shell portfolio-section" id="work" tabIndex={-1}>
        <div className="section-top">
          <div>
            <div className="overline">Case studies</div>
            <h2>Selected work</h2>
          </div>
          <Link className="more-link" to="/projects/">
            All projects <ArrowRight size={18} />
          </Link>
        </div>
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

      <section className="band" id="experience" tabIndex={-1}>
        <div className="shell portfolio-section career">
          <div id="about" tabIndex={-1}>
            <div className="overline">About me</div>
            <h2>Experience</h2>
            <p>
              I’m Simon Stirling. I lead architecture and delivery, write C# and
              review code with my teams. I also teach developers how to design
              APIs and work with databases.
            </p>
            <p>
              {profile.workRights} {profile.relocation}
            </p>
            <div className="degree">
              <GraduationCap size={23} />
              <span>
                BSc Computer Science<small>University of the People</small>
              </span>
            </div>
            <Link to="/certificates/" className="more-link">
              Courses & certificates <ArrowUpRight size={16} />
            </Link>
            <a className="button button-secondary" href={profile.cv} download>
              Download CV <Download size={17} />
            </a>
          </div>
          <div className="roles">
            {experience.map(({ period, company, role, description }) => (
              <article key={company}>
                <span>{period}</span>
                <h3>{role}</h3>
                <strong>{company}</strong>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="shell portfolio-section" id="journal" tabIndex={-1}>
        <div className="section-top">
          <div>
            <div className="overline">Writing</div>
            <h2>Latest articles</h2>
          </div>
          <Link className="more-link" to="/blog/">
            All articles <ArrowRight size={18} />
          </Link>
        </div>
        <div className="articles-list">
          {articles.slice(0, 3).map((article) => (
            <Link key={article.id} to={articlePath(article)}>
              <time dateTime={article.date}>{formatDate(article.date)}</time>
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
