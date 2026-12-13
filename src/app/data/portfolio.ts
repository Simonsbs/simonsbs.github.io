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
    "I interview online from Israel and will move to the UK once I have a contract. I’ll cover the move myself and can work on site full-time anywhere in the UK.",
  headline: "Lead Solution Architect, Integration & .NET",
  description:
    "Simon Stirling, Lead Solution Architect with 25+ years in software. C# and .NET, systems integration, Azure and AWS. UK citizen, four weeks’ notice.",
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
export const caseStudies = caseStudyData;
export const caseArtwork = (study: CaseStudy) =>
  study.image ?? `/images/${study.id}.webp`;
export const featuredCases = caseStudies.slice(0, 3);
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

export const expertise = [
  {
    icon: "architecture",
    title: "Technical leadership",
    description:
      "I chair design reviews and can approve, reject or request changes to a solution. I check how a change will affect existing users, data and integrations.",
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
      "I write C# and review the code that goes live. In ASP.NET Core I’ve built signed webhooks, handled retries and traced duplicate or late events.",
    path: "/case-studies/production-webhooks/",
    example: "Production webhooks",
  },
  {
    icon: "delivery",
    title: "Cloud & applied AI",
    description:
      "I took a .NET service from initial design to production on AWS Lambda. It checks the query that Bedrock proposes before reading approved data.",
    path: "/case-studies/inspection-ai/",
    example: "Bilingual inspection queries",
  },
] as const;

export const experience = [
  {
    period: "2005 to present",
    company: "Flame-Ware Solutions Ltd",
    role: "Lead Solution Architect, CTO & co-owner",
    description:
      "Flame-Ware builds enterprise software and provides technical services. I chair architecture reviews, approve designs and set integration standards. I’ve managed around 25 people directly across development, architecture, QA, infrastructure and support.",
    detail:
      "As the team grew, I coached senior engineers into lead roles and gave them responsibility for component design. I also manage project budgets, supplier costs and delivery capacity against contracted revenue.",
  },
  {
    period: "2017 to present · Concurrent role",
    company: "Brama Technological Lab",
    role: "Lead IT Architect",
    description:
      "I design infrastructure and managed IT services, lead technical sales and support, and evaluate suppliers. I grew recurring revenue on an existing account by negotiating an expansion into cloud backup, Microsoft 365, endpoint security and ongoing support.",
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
