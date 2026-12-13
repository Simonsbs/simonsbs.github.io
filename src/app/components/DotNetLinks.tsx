import { ArrowUpRight, FileCheck2 } from "lucide-react";
import { Github } from "./BrandIcons";

const repository = "https://github.com/Simonsbs/integration-reliability-lab";
export const sampleCodeUrl =
  repository + "/tree/main/server/IntegrationLab.Api";

export default function DotNetLinks() {
  return (
    <aside
      className="dotnet-source"
      aria-label="Independent ASP.NET Core reference implementation"
    >
      <h3>Inspect the .NET implementation</h3>
      <p>
        I built a separate ASP.NET Core 10 reference API with SQLite for
        Integration Lab. It passed all 25 HTTP contract tests using synthetic
        data. The public demo runs the same contract on Cloudflare Workers and
        D1.
      </p>
      <div>
        <a
          className="more-link"
          href={sampleCodeUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github size={17} /> C# source <ArrowUpRight size={15} />
        </a>
        <a
          className="more-link"
          href={repository + "/blob/main/VALIDATION.md"}
          target="_blank"
          rel="noopener noreferrer"
        >
          <FileCheck2 size={17} /> Test results <ArrowUpRight size={15} />
        </a>
      </div>
    </aside>
  );
}
