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
  cv: "/media/Simon_Stirling_Solutions_Engineering_Architecture_CV.pdf",
  workRights: "I’m a UK citizen and don’t need sponsorship.",
  relocation: "I’m based in Israel and planning a move to the UK.",
  headline: "Lead Solution Architect, Integration & .NET",
  description:
    "Simon Stirling, Lead Solution Architect specialising in integration, .NET software architecture and application modernisation. Explore production case studies and live demos.",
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
export const caseArtwork = (id: string) => `/images/${id}.webp`;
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
    title: "Solution architecture",
    description:
      "I map dependencies with customers, compare options and plan how to replace live systems in stages.",
    path: "/case-studies/inspection-platform/",
    example: "Platform modernisation",
  },
  {
    icon: "integration",
    title: "Systems integration",
    description:
      "I design API contracts and data models, then test the migration with the people who use the system.",
    path: "/case-studies/service-desk-migration/",
    example: "Service desk migration",
  },
  {
    icon: "engineering",
    title: ".NET software architecture",
    description:
      "I build C# services, REST APIs and SQL Server data models. My teams use Azure DevOps to test and release changes.",
    path: "/case-studies/enterprise-document-ai/",
    example: "Document processing",
  },
  {
    icon: "delivery",
    title: "Cloud delivery",
    description:
      "I connect Azure and AWS environments with on-site systems and take prototypes through customer approval into production.",
    path: "/case-studies/cloud-discovery-to-delivery/",
    example: "Cloud inventory platform",
  },
] as const;

export const experience = [
  {
    period: "2005 to present",
    company: "Flame-Ware Solutions Ltd",
    role: "Lead Solution Architect",
    description:
      "I lead customer discovery, solution design, development and production support. As CTO and co-owner, I helped grow the technical team to around 25 people across engineering, QA, infrastructure and support.",
  },
  {
    period: "2017 to present",
    company: "Brama Technological Lab",
    role: "Lead IT Architect",
    description:
      "Alongside my work at Flame-Ware, I lead technical sales and support, assess infrastructure and run customer demonstrations. I also evaluate suppliers and build prototypes.",
  },
  {
    period: "2010 to present",
    company: "HackerU, other training providers and independent teaching",
    role: "Lecturer & technical trainer",
    description:
      "I teach C#, .NET, database design and APIs through practical exercises for developers and enterprise teams.",
  },
  {
    period: "2004 to 2005",
    company: "CoolVision",
    role: "Head of R&D",
    description:
      "I led developers and database specialists building a social networking platform with live video streaming.",
  },
  {
    period: "2000 to 2004",
    company: "Public sector, medical services",
    role: "Head of Development & Systems Analysis",
    description:
      "I led delivery of secure internal applications for personnel management and trained the teams who used them.",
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
