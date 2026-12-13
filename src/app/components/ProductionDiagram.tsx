import {
  Activity,
  ArrowLeftRight,
  BookOpenCheck,
  Boxes,
  BrainCircuit,
  Braces,
  Building2,
  ChevronDown,
  ClipboardCheck,
  Cloud,
  Database,
  FileScan,
  Files,
  GitMerge,
  Image,
  Layers,
  LayoutDashboard,
  ListChecks,
  Radio,
  Server,
  ShieldCheck,
  Ticket,
  TicketCheck,
  Webhook,
  Workflow,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import "../production-diagram.css";

type Stage = {
  icon: LucideIcon;
  title: string;
  label: string;
};

type Diagram = {
  title: string;
  caption: string;
  stages: (Stage | [Stage, Stage])[];
  exchange?: boolean;
  services?: Stage[];
};

const diagrams: Record<string, Diagram> = {
  "inspection-platform": {
    title: "Before and after the migration",
    caption:
      "Each system had its own business rules, interfaces and SQL Server database. I defined the common records and API contracts before we moved workflows across.",
    stages: [
      [
        { icon: Database, title: "System A", label: "SQL Server" },
        { icon: Database, title: "System B", label: "SQL Server" },
      ],
      {
        icon: GitMerge,
        title: "Phased migration",
        label: "Move records and workflows in stages",
      },
      {
        icon: Layers,
        title: "One platform",
        label: "Shared services, APIs and data model",
      },
    ],
  },
  "production-webhooks": {
    title: "From notification to record update",
    caption:
      "When a provider retried a delivery, my code checked whether the event had already taken effect. Structured logs helped me trace failures and out-of-order notifications.",
    stages: [
      {
        icon: Webhook,
        title: "External provider",
        label: "Sends a REST callback",
      },
      {
        icon: ShieldCheck,
        title: "ASP.NET Core",
        label: "Checks the signature and reads the JSON",
      },
      {
        icon: Workflow,
        title: ".NET services",
        label: "Handle events asynchronously and check for duplicates",
      },
      { icon: Database, title: "SQL Server", label: "Stores updated records" },
    ],
  },
  "azure-inspection": {
    title: "How inspection sites share records",
    caption:
      "I used SignalR for live updates and batch processing for inspection records. The central services supported reporting, licensing and document processing.",
    exchange: true,
    stages: [
      {
        icon: Building2,
        title: "Inspection centres",
        label: "Workstations and testing equipment",
      },
      {
        icon: ArrowLeftRight,
        title: "Synchronisation",
        label: "REST APIs, SignalR and SQL Server",
      },
      {
        icon: Cloud,
        title: "Central services",
        label: "Inspection results, certificates and reports",
      },
    ],
    services: [
      {
        icon: Server,
        title: "Azure App Service",
        label: "Central reporting API",
      },
      {
        icon: Database,
        title: "Azure SQL Database",
        label: "Operations, CRM and reporting",
      },
      {
        icon: Radio,
        title: "Azure SignalR Service",
        label: "Live communications",
      },
      {
        icon: Image,
        title: "Azure Storage",
        label: "Scanned documents and images",
      },
      {
        icon: FileScan,
        title: "Azure OCR",
        label: "Text extraction from documents",
      },
      {
        icon: Activity,
        title: "Application Insights",
        label: "Monitoring and diagnostics",
      },
    ],
  },
  "inspection-ai": {
    title: "From a question to a read-only query",
    caption:
      "The language model plans the query. The service checks that plan before running a read-only query against approved inspection data.",
    stages: [
      {
        icon: Braces,
        title: ".NET MCP service",
        label: "Receives a question on AWS Lambda",
      },
      {
        icon: BrainCircuit,
        title: "Amazon Bedrock",
        label: "Nova 2 Lite proposes a query",
      },
      {
        icon: ListChecks,
        title: "Validation",
        label: "Checks the query for read-only access",
      },
      {
        icon: Database,
        title: "Approved data",
        label: "Read-only inspection records",
      },
    ],
  },
  "service-desk-migration": {
    title: "How we moved the tickets",
    caption:
      "We rehearsed the transfer with support staff, then briefly paused changes to move the final updates. Original references let agents trace a ticket back to its history.",
    stages: [
      {
        icon: Ticket,
        title: "Zendesk",
        label: "Around 25,000 historical tickets",
      },
      {
        icon: Braces,
        title: "REST APIs",
        label: "Map fields between the two systems",
      },
      {
        icon: ClipboardCheck,
        title: "Test migration",
        label: "Check records, attachments and ownership",
      },
      {
        icon: TicketCheck,
        title: "Jira Service Management",
        label: "All open requests accounted for",
      },
    ],
  },
  "cloud-discovery-to-delivery": {
    title: "One view of stock",
    caption:
      "I used a working prototype to show how staff could check inventory without piecing together records by hand.",
    stages: [
      [
        { icon: Boxes, title: "Inventory", label: "Stock records" },
        { icon: Workflow, title: "Operations", label: "Separate records" },
      ],
      {
        icon: Cloud,
        title: "Cloud platform",
        label: "Connect existing systems in phases",
      },
      {
        icon: LayoutDashboard,
        title: "Stock overview",
        label: "Staff see the information together",
      },
    ],
  },
  "enterprise-document-ai": {
    title: "Where human review fits",
    caption:
      "A summary can follow the expected format and still misread a document. We added human review for sensitive results.",
    stages: [
      {
        icon: Files,
        title: "Documents",
        label: "Structured records and free text",
      },
      {
        icon: FileScan,
        title: "Extraction",
        label: "Identify the information staff need",
      },
      {
        icon: BrainCircuit,
        title: ".NET and the LLM",
        label: "Generate summaries and structured responses",
      },
      {
        icon: ClipboardCheck,
        title: "Review",
        label: "Validate outputs and review sensitive results by hand",
      },
    ],
  },
  "enterprise-service-support": {
    title: "Finding the cause of repeat faults",
    caption:
      "I reviewed incident histories alongside performance data to decide which underlying faults the team should tackle first.",
    stages: [
      [
        { icon: Ticket, title: "Incidents", label: "Repeat faults" },
        { icon: Activity, title: "Monitoring", label: "Performance" },
      ],
      {
        icon: ListChecks,
        title: "Investigation",
        label: "Trace the fault across affected services",
      },
      {
        icon: Braces,
        title: "Targeted fixes",
        label: "Improve queries, error handling and integrations",
      },
    ],
  },
  "manufacturing-quality-data": {
    title: "Tracing a deviation back to its records",
    caption:
      "A report showed the trend. The audit trail let quality staff trace changes to the records behind it.",
    stages: [
      {
        icon: Activity,
        title: "Process data",
        label: "Collect manufacturing records automatically",
      },
      {
        icon: Database,
        title: "SQL Server",
        label: "Validate records and keep an audit trail",
      },
      {
        icon: LayoutDashboard,
        title: "Quality reports",
        label: "Identify trends and deviations",
      },
      {
        icon: ClipboardCheck,
        title: "Investigation",
        label: "Check the history of the affected records",
      },
    ],
  },
  "document-rag-prototype": {
    title: "Inside the document retrieval prototype",
    caption:
      "This proof of concept let testers check whether the system found the right passages and whether the model interpreted them correctly.",
    stages: [
      {
        icon: Files,
        title: "Python",
        label: "Import documents and create embeddings",
      },
      {
        icon: Database,
        title: "LangChain and ChromaDB",
        label: "Find passages relevant to the question",
      },
      {
        icon: BrainCircuit,
        title: "Ollama",
        label: "Generate an answer with a local model",
      },
      {
        icon: BookOpenCheck,
        title: "Streamlit",
        label: "Compare the answer with its sources",
      },
    ],
  },
};

function NodeLabel({ stage }: { stage: Stage }) {
  const Icon = stage.icon;
  return (
    <>
      <Icon size={28} strokeWidth={1.65} aria-hidden="true" />
      <span>
        <strong>{stage.title}</strong>
        {stage.label}
      </span>
    </>
  );
}

function Connector({ merge }: { merge: boolean }) {
  return (
    <span className="production-arrow" aria-hidden="true">
      {merge && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          fill="none"
          stroke="currentColor"
        >
          <path d="M0 25H18C49 25 29 50 58 50H100 M0 75H18C49 75 29 50 58 50" />
          <path d="M25 0V18C25 49 50 29 50 58V100 M75 0V18C75 49 50 29 50 58" />
        </svg>
      )}
    </span>
  );
}

function HandlingTime() {
  return (
    <figure className="production-diagram">
      <figcaption>
        <h2>Average handling time per interaction</h2>
        <p>
          I compared similar enquiries over four weeks before and four weeks
          after launch, with around 1,200 interactions in each period. The
          measure included talk time, time on hold and work after the call.
        </p>
      </figcaption>
      <div className="production-plot">
        {[
          { label: "Before launch", seconds: 500, time: "8 min 20 sec" },
          { label: "After launch", seconds: 390, time: "6 min 30 sec" },
        ].map(({ label, seconds, time }) => (
          <div key={label}>
            {label}
            <strong>{time}</strong>
            <span
              aria-hidden="true"
              style={{ width: (seconds / 500) * 100 + "%" }}
            />
          </div>
        ))}
      </div>
    </figure>
  );
}

export default function ProductionDiagram({ id }: { id: string }) {
  if (id === "support-assistant") return <HandlingTime />;
  if (!Object.hasOwn(diagrams, id)) return null;
  const { title, caption, stages, exchange, services } = diagrams[id];
  return (
    <figure className="production-diagram">
      <figcaption>
        <h2>{title}</h2>
        <p>{caption}</p>
      </figcaption>
      <ol className="production-flow" role="list" data-exchange={exchange}>
        {stages.map((step, index) => {
          const pair = Array.isArray(step);
          return (
            <li key={index}>
              <div className={pair ? "production-pair" : "production-stage"}>
                {pair ? (
                  step.map((stage) => (
                    <div className="production-stage" key={stage.title}>
                      <NodeLabel stage={stage} />
                    </div>
                  ))
                ) : (
                  <NodeLabel stage={step} />
                )}
              </div>
              {index < stages.length - 1 && <Connector merge={pair} />}
            </li>
          );
        })}
      </ol>
      {services && (
        <details className="production-services">
          <summary>
            Services in the wider Azure environment
            <ChevronDown size={19} aria-hidden="true" />
          </summary>
          <ul role="list">
            {services.map((stage) => (
              <li key={stage.title}>
                <NodeLabel stage={stage} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </figure>
  );
}
