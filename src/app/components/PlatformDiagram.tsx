import { Fragment, useId, useState } from "react";
import {
  Archive,
  ArrowDown,
  ArrowRight,
  BrainCircuit,
  ChevronDown,
  Database,
  Languages,
  Layers,
  Search,
  ShieldCheck,
  TableProperties,
} from "lucide-react";
import { useInteractive } from "./UI";
import "../platform-diagram.css";

const flows = [
  {
    name: "Data pipeline",
    stages: [
      {
        id: "sources",
        icon: Database,
        title: "Source systems",
        label: "Read-only collection",
        detail:
          "Site services read operational SQL Server databases without modifying them. Separate checkpoints let inspection and sales uploads resume independently after an interruption.",
      },
      {
        id: "bronze",
        icon: Archive,
        title: "Bronze",
        label: "Raw files in Amazon S3",
        detail:
          "Each export lands in restricted storage. Keeping source versions makes it possible to replay a failed import without asking a live site to send all its data again.",
      },
      {
        id: "silver",
        icon: Layers,
        title: "Silver",
        label: "Apache Iceberg history",
        detail:
          "Processing turns the files into typed records and retains their history. Stable keys connect records across sources. Reconciliation checks which versions have reached this layer.",
      },
      {
        id: "gold",
        icon: TableProperties,
        title: "Gold",
        label: "Approved reporting data",
        detail:
          "The publisher selects approved fields and relationships for analysis. AWS Glue catalogues the tables. Reporting and AI use this published data while the source history remains restricted.",
      },
    ],
  },
  {
    name: "Bilingual query service",
    stages: [
      {
        id: "question",
        icon: Languages,
        title: ".NET on Lambda",
        label: "English or Hebrew",
        detail:
          "The MCP service receives a question and looks up the current catalogue. A follow-up can reuse the date or location from the previous question.",
      },
      {
        id: "plan",
        icon: BrainCircuit,
        title: "Amazon Bedrock",
        label: "Structured query plan",
        detail:
          "The model uses a bilingual glossary and the published definitions to propose a plan. For example, a question about completed inspections needs a count, a time range and a site selection.",
      },
      {
        id: "validate",
        icon: ShieldCheck,
        title: "Validation",
        label: "Fields, filters and joins",
        detail:
          "The service checks each part of the plan against the approved catalogue. An invalid plan can be corrected and checked again. An unclear site prompts a clarification.",
      },
      {
        id: "athena",
        icon: Search,
        title: "Amazon Athena",
        label: "Read-only Gold query",
        detail:
          "The query runs against the approved publication. Results include coverage information so staff can see which sites, dates and sources contributed to a total.",
      },
    ],
  },
];

export default function PlatformDiagram() {
  const ready = useInteractive();
  const [expanded, setExpanded] = useState<string | null>("gold");
  const prefix = useId();
  return (
    <figure className="production-diagram platform-diagram">
      <figcaption>
        <h2>From site records to a verified answer</h2>
        <p>
          Both dashboards and the query service read the Gold tables. Select a
          stage to see how it works.
        </p>
      </figcaption>
      <div className="platform-canvas">
        {flows.map(({ name, stages }) => (
          <Fragment key={name}>
            <h3>{name}</h3>
            {stages.map(({ id, title, icon: Icon, label, detail }, index) => {
              const active = expanded === id;
              const panelId = prefix + "-" + id;
              return (
                <Fragment key={id}>
                  <div className="platform-stop">
                    <button
                      type="button"
                      className="platform-node"
                      data-stage={id}
                      disabled={!ready}
                      aria-expanded={active}
                      aria-controls={panelId}
                      onClick={() => setExpanded(active ? null : id)}
                    >
                      <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
                      <span>
                        <strong>{title}</strong>
                        {label}
                      </span>
                      <ChevronDown
                        className="node-toggle"
                        size={15}
                        aria-hidden="true"
                      />
                    </button>
                    {index < stages.length - 1 && (
                      <ArrowRight
                        className="stage-arrow"
                        size={24}
                        aria-hidden="true"
                      />
                    )}
                    {id === "gold" && (
                      <ArrowDown
                        className="gold-feed"
                        size={24}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div
                    id={panelId}
                    className="node-explanation"
                    hidden={!active}
                  >
                    <strong>{title}</strong>
                    <p>{detail}</p>
                  </div>
                </Fragment>
              );
            })}
          </Fragment>
        ))}
      </div>
    </figure>
  );
}
