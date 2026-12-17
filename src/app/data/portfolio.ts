import publicCV from "./public-cv.json";
import projectData from "./projects.json";
import certificateData from "./certificates.json";
import articleData from "./articles.json";
import caseStudyData from "./case-studies.json";
import developmentData from "./professional-development.json";

export const profile = {
  name: "Simon B. Stirling",
  shortName: "Simon Stirling",
  email: "simonsbs@gmail.com",
  phone: "+972545841058",
  location: "Hadera, Israel",
  portrait: "/images/simon-stirling.webp",
  cv: publicCV.pdf,
  workRights:
    "I’m a UK citizen with four weeks’ notice. I don’t need sponsorship.",
  relocation:
    "I’m based in Israel and interview online. Once I have a contract, I’ll relocate at my own expense. I can work on site full-time anywhere in the UK.",
  headline: "Lead Solution Architect, Integration & .NET",
  description:
    "Simon Stirling, Lead Solution Architect with 25+ years in software. Enterprise data platforms, generative AI, .NET and integration on AWS and Azure. UK citizen.",
  github: "https://github.com/Simonsbs/",
  linkedin: "https://www.linkedin.com/in/simon-stirling/",
};

export type Project = (typeof projectData)[number];
export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  category: string;
  type: string;
  date: string | null;
  skills: string[];
  url: string | null;
  file: string | null;
  order: number;
};
export type Article = (typeof articleData)[number];
export type CaseStudy = (typeof caseStudyData)[number];

export const projects = projectData.filter((project) => project.featured);
export const platformStudy = caseStudyData.find(
  (study) => study.id === "inspection-ai",
)!;
const remainingCases = caseStudyData.filter((study) => study !== platformStudy);
export const caseStudies = [platformStudy, ...remainingCases];
export const caseArtwork = (study: CaseStudy) =>
  study.image ?? `/images/${study.id}.webp`;
export const featuredCases = remainingCases.slice(0, 3);
export const certificates: Certificate[] = [
  ...developmentData,
  ...certificateData.map((item): Certificate => ({
    id: `certificate-${item.id}`,
    title: item.id === 4 ? "G Suite Administrator Fundamentals" : item.title,
    issuer:
      item.id === 2 ? "University of Michigan / Coursera" : "Google / Coursera",
    category:
      item.id === 2
        ? "Technology"
        : item.id === 4
          ? "Workspace"
          : "Project management",
    type: item.id === 1 ? "Coursera specialisation" : "Course certificate",
    date: item.date,
    skills: item.skills,
    url: item.Url,
    file: item.FileUrl.replace("./", "/"),
    order: item.id === 1 ? 4 : 20 + item.id,
  })),
].sort((a, b) => a.order - b.order);
export const articles = [...articleData].sort(
  (a, b) => Date.parse(b.date) - Date.parse(a.date) || b.id - a.id,
);
export const journalPageSize = 6;
export function journalPath(page: number) {
  return page <= 1 ? "/blog/" : `/blog/page/${page}/`;
}

export const expertise = [
  {
    icon: "architecture",
    title: "Technical leadership",
    description:
      "I agree service ownership with engineering and operations leads. In design reviews, I check what a change means for users, data and existing integrations.",
    path: "/case-studies/inspection-platform/",
    example: "Two systems, one platform",
  },
  {
    icon: "integration",
    title: "Systems integration",
    description:
      "I use SignalR when people need live updates, and batch transfers for reporting. I keep API contracts compatible with existing clients.",
    path: "/case-studies/azure-inspection/",
    example: "Azure synchronisation",
  },
  {
    icon: "engineering",
    title: ".NET architecture",
    description:
      "I’ve built signed webhooks in ASP.NET Core and automated .NET builds, tests and deployments in Azure Pipelines, with approval gates for production.",
    path: "/case-studies/production-webhooks/",
    example: "Production webhooks",
  },
  {
    icon: "delivery",
    title: "Data platforms & AI",
    description:
      "I built an AWS data platform for reporting and AI. My .NET service checks the fields and joins in Amazon Bedrock’s query plans before reading data through Athena.",
    path: "/case-studies/inspection-ai/",
    example: "Explore the AWS platform",
  },
] as const;

export const experience = [
  {
    period: "January 2005 to present",
    company: "Flame-Ware Solutions Ltd",
    role: "Lead Solution Architect, CTO & co-owner",
    description:
      "I helped grow the founding technical team into a group of around 25 people. I hired engineers, introduced code reviews and coached senior developers into lead roles so we could deliver and support several enterprise projects at once.",
    detail:
      "I chair architecture reviews and approve technical designs. I coordinated four teams to launch a regulatory platform, resolving dependencies between developers, integration specialists, QA and operations. I also manage delivery budgets and balance staffing and supplier costs against contracted revenue.",
  },
  {
    period: "February 2017 to present · Concurrent role",
    company: "Brama Technological Lab",
    role: "Lead IT Architect",
    description:
      "I design managed IT services and lead technical sales and support. I negotiated an expansion into Microsoft 365, cloud backup, endpoint security and infrastructure support. Monthly recurring revenue from that account grew by about 60%.",
  },
  {
    period: "2010 to present · Alongside industry roles",
    company: "Training providers including HackerU, and independent teaching",
    role: "Lecturer & technical trainer",
    description:
      "I teach developers C#, .NET, SQL and API design through practical exercises.",
  },
  {
    period: "2004 to 2005",
    company: "CoolVision",
    role: "Head of R&D",
    description:
      "I led developers and database specialists building a social network with live video streaming.",
  },
  {
    period: "2000 to 2004",
    company: "Public sector, medical services",
    role: "Head of Development & Systems Analysis",
    description:
      "I led the delivery of internal personnel applications and trained managers and end users.",
  },
];

export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));

export const articlePath = (article: Article) =>
  `/blog/${article.id}/${article.slug}/`;
