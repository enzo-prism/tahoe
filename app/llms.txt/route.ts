import { guides, sources } from "@/lib/guides";
import { routeHeading } from "@/lib/routes";
import { absoluteUrl, routePages, siteName } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const link = (label: string, path: string, description: string) =>
    `- [${label}](${absoluteUrl(path)}): ${description}`;
  const maps = routePages.map(({ route, mode, path, description }) =>
    link(routeHeading(route, mode), path, description)
  );
  const references = Object.values(guides).map(({ label, path, description }) =>
    link(label, path, description)
  );
  return new Response(
    `# ${siteName}

> Independent map of Caltrans District 3 and 10 chain reports for Lake Tahoe, California.

Live reports load in the browser. Static pages and cached snippets cannot establish current restrictions or whether a road is open. Check Caltrans for the latest direction, location and vehicle requirements. Posted signs and checkpoint staff take precedence.

## Guides

${references.join("\n")}

## Route maps

${maps.join("\n")}

## Official sources

- [Caltrans QuickMap](${sources.quickMap})
- [California chain controls](${sources.levels})
- [Truck chain requirements](${sources.trucks})
- [Caltrans status codes](${sources.codes})
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } }
  );
}
