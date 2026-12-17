import {
  ArrowLeft,
  ArrowRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  articlePath,
  articles,
  journalPageSize as pageSize,
  journalPath,
} from "../data/portfolio";
import { ArticleCard, EmptyState, Eyebrow, PageMeta } from "../components/UI";

const topics = [...new Set(articles.map((article) => article.category))].sort();
const archiveSections = [
  {
    heading: "Architecture and delivery",
    categories: [
      "Integration",
      "Solution design",
      "Implementation",
      "Pre-sales",
      "Data quality",
      "Applied AI",
      "Innovation",
    ],
  },
  {
    heading: "Leading teams",
    categories: [
      "Leadership",
      "Management",
      "Project Management",
      "Organizational Development",
    ],
  },
  {
    heading: "JavaScript and TypeScript",
    categories: ["JavaScript Development", "Tutorial"],
  },
  {
    heading: "Software fundamentals",
    categories: ["Technology", "Programming", "Development"],
  },
];

function JournalIndex() {
  return (
    <section className="journal-index" aria-labelledby="journal-index-heading">
      <h2 id="journal-index-heading">Browse all articles by subject</h2>
      {archiveSections.map(({ heading, categories }) => {
        const group = articles.filter((item) =>
          categories.includes(item.category),
        );
        return (
          <details key={heading}>
            <summary>
              {heading} <span>({group.length})</span>
            </summary>
            <ul>
              {group.map((item) => (
                <li key={item.id}>
                  <Link to={articlePath(item)}>{item.title}</Link>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </section>
  );
}

export default function Journal() {
  const [params] = useSearchParams();
  const { pageNumber } = useParams();
  const navigate = useNavigate();
  const query = params.get("q") || "";
  const topic = params.get("topic") || "All topics";
  const sort = params.get("sort") || "newest";
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = articles.filter((article) => {
    if (topic !== "All topics" && article.category !== topic) return false;
    const text = [
      article.title,
      article.category,
      article.excerpt,
      article.slug,
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  if (sort === "oldest") matches.reverse();
  const totalPages = Math.ceil(matches.length / pageSize);
  const pageValue = Number(pageNumber || 1);
  const currentPage =
    Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const page = matches.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function updateFilter(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (!value || value === "All topics" || value === "newest")
      next.delete(name);
    else next.set(name, value);
    navigate(
      { pathname: "/blog/", search: next.toString() ? `?${next}` : "" },
      { replace: true },
    );
  }
  function pageHref(value: number) {
    const page = Math.max(1, Math.min(totalPages, value));
    return journalPath(page) + (params.toString() ? `?${params}` : "");
  }

  return (
    <>
      <PageMeta
        title={
          currentPage > 1 ? `The journal, page ${currentPage}` : "The journal"
        }
        description={
          currentPage > 1 && page.length
            ? `Page ${currentPage} of Simon Stirling’s engineering journal. Read “${page[0].title}” and other articles from the archive.`
            : "Articles by Simon Stirling on pre-sales, solution architecture, applied AI, data quality and implementation support."
        }
        noindex={currentPage > Math.max(1, totalPages)}
      />
      <section className="page-intro shell">
        <Eyebrow>Writing</Eyebrow>
        <h1>
          Engineering <span>journal</span>
          {currentPage > 1 && ` · Page ${currentPage}`}
        </h1>
        <p>
          I write about design decisions, integration failures and what I would
          change next time. The archive also includes my earlier programming and
          leadership articles.
        </p>
      </section>
      <section
        className="shell collection-section"
        aria-label="Journal articles"
      >
        <div className="journal-toolbar">
          <div className="search-field">
            <Search size={18} />
            <input
              type="search"
              aria-label="Search journal articles"
              placeholder="Search articles"
              value={query}
              onChange={(event) => updateFilter("q", event.target.value)}
            />
            {query && (
              <button
                onClick={() => updateFilter("q", "")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <div className="journal-selects">
            <label>
              <SlidersHorizontal size={16} />
              <span className="sr-only">Filter by topic</span>
              <select
                value={topic}
                onChange={(event) => updateFilter("topic", event.target.value)}
              >
                <option>All topics</option>
                {topics.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Sort articles</span>
              <select
                value={sort}
                onChange={(event) => updateFilter("sort", event.target.value)}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </label>
          </div>
        </div>
        <div className="journal-results" role="status">
          <span>
            {matches.length} {matches.length === 1 ? "article" : "articles"}
            {query && <> matching “{query}”</>}
          </span>
          {totalPages > 0 && (
            <span>
              Page {currentPage} of {totalPages}
            </span>
          )}
        </div>
        {page.length ? (
          <div className="articles-grid">
            {page.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={matches.length ? "Page not found" : "No matching articles"}
            onReset={() => navigate("/blog/", { replace: true })}
          >
            Try a different search or explore all the articles.
          </EmptyState>
        )}
        {totalPages > 1 && (
          <nav className="pagination" aria-label="Journal pages">
            <Link
              to={pageHref(currentPage - 1)}
              aria-disabled={currentPage <= 1}
            >
              <ArrowLeft size={16} />
              <span>Previous</span>
            </Link>
            <div>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <Link
                    key={number}
                    className={number === currentPage ? "selected" : ""}
                    aria-current={number === currentPage ? "page" : undefined}
                    aria-label={`Page ${number}`}
                    to={pageHref(number)}
                  >
                    {number}
                  </Link>
                ),
              )}
            </div>
            <Link
              to={pageHref(currentPage + 1)}
              aria-disabled={currentPage >= totalPages}
            >
              <span>Next</span>
              <ArrowRight size={16} />
            </Link>
          </nav>
        )}
        {currentPage === 1 && !query && topic === "All topics" && (
          <JournalIndex />
        )}
      </section>
    </>
  );
}
