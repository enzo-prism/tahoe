import type { RouteFilter } from "@/lib/chainControls";
import type { VehicleMode } from "@/lib/effectiveStatus";
import { answers, guides, roadReport, sources } from "@/lib/guides";
import { getPathForState } from "@/lib/routePaths";
import { routes, routeHeading } from "@/lib/routes";
import { Directory, PageContext, textLink } from "./PageContext";

export function RouteGuide({ route, mode }: { route: RouteFilter; mode: VehicleMode }) {
  const truck = mode === "truck";
  const path = getPathForState(route, mode);
  const { question, answer, description } = answers[mode][route];
  const road = roadReport(route);
  const rules = truck ? sources.trucks : sources.levels;
  return (
    <section className="grid items-start gap-6 border-t pt-6 leading-relaxed text-slate-700 md:grid-cols-[1.6fr_1fr] md:gap-10">
      <div className="max-w-prose space-y-5">
        <PageContext
          path={path}
          label={truck && route === "All" ? "Trucks" : routes[route].name}
          name={routeHeading(route, mode)}
          description={description}
          place={routes[route].name}
          citations={[road, rules, ...(truck ? [sources.codes] : [])]}
        />
        <div id="route-guide" className="scroll-mt-24">
          <h2 className="mb-2 text-balance text-xl font-semibold leading-tight text-foreground">
            {question}
          </h2>
          <p>{answer}</p>
        </div>
        <div id="chain-check" className="scroll-mt-24">
          <h2 className="mb-1 font-semibold text-foreground">
            {truck
              ? "What should I check before a truck screening?"
              : route === "All"
                ? "Do I need chains to drive to Tahoe?"
                : `Do I need chains on ${route} today?`}
          </h2>
          {truck ? (
            <p>
              Have the required chains on board for inspection. Match the checkpoint notice to your
              rig using the{" "}
              <a className={textLink} href={sources.trucks}>
                Caltrans truck chain chart
              </a>
              . The{" "}
              <a className={textLink} href={sources.codes}>
                Caltrans code list
              </a>{" "}
              distinguishes screening, holds and turnarounds.{" "}
              <a className={textLink} href={guides.requirements.path + "#trucks"}>
                Read the truck requirements
              </a>
              .
            </p>
          ) : (
            <p>
              Check the latest report for your direction. Carry chains in a chain control area, even
              with all-wheel drive. Compare the posted level and your tires with the{" "}
              <a className={textLink} href={guides.requirements.path}>
                R-1, R-2 and R-3 rules
              </a>
              . Follow{" "}
              <a className={textLink} href={rules}>
                Caltrans guidance
              </a>{" "}
              and instructions at the checkpoint.
            </p>
          )}
        </div>
        <p className="border-l-2 border-sky-600 pl-3 text-sm">
          This independent map checks Caltrans Districts 3 and 10 every minute while visible.
          Confirm your direction and vehicle in the{" "}
          <a className={textLink} href={road}>
            Caltrans {route === "All" ? "road report" : route + " road report"}
          </a>{" "}
          or call{" "}
          <a className={textLink} href="tel:+18004277623">
            800-427-7623
          </a>
          . Signs and checkpoint instructions take priority.
        </p>
      </div>
      <Directory current={path} />
    </section>
  );
}
