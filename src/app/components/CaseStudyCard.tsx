import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { caseArtwork, type CaseStudy } from "../data/portfolio";

export default function CaseStudyCard({ study }: { study: CaseStudy }) {
  return (
    <article className="study">
      <Link to={`/case-studies/${study.id}/`}>
        <div className="study-art">
          <img
            src={caseArtwork(study)}
            width="960"
            height="540"
            alt=""
            loading="lazy"
          />
        </div>
        <div className="study-copy">
          <div className="study-label">
            {study.category}
            <span>{study.status}</span>
          </div>
          <h3>{study.title}</h3>
          <p>{study.summary}</p>
          <div className="study-tools">
            {study.technologies.slice(0, 3).join(" · ")}
          </div>
          <span className="study-link">
            Read case study <ArrowUpRight size={16} />
          </span>
        </div>
      </Link>
    </article>
  );
}
