import { ROUTE_FILTERS, type RouteFilter } from "@/lib/chainControls";
import type { VehicleMode } from "@/lib/effectiveStatus";
import { getPathForState } from "@/lib/routePaths";
import { routes, routeHeading } from "@/lib/routes";
import { getSiteUrl } from "@/lib/site";
import { routeMetadata } from "@/lib/seo";

export function RouteGuide({ route, mode }: { route: RouteFilter; mode: VehicleMode }) {
  const truck = mode === "truck";
  const url = new URL(getPathForState(route, mode), getSiteUrl()).href;
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: routeHeading(route, mode),
    description: routeMetadata(route, mode).description,
    url,
    isPartOf: { "@type": "WebSite", name: "Tahoe Chain Control", url: getSiteUrl() },
    about: { "@type": "Place", name: routes[route].name },
    inLanguage: "en-US",
    citation: "https://dot.ca.gov/travel/winter-driving-tips/chain-controls"
  };

  return (
    <section className="grid gap-6 border-t pt-6 text-sm leading-relaxed text-slate-700 md:grid-cols-[1.6fr_1fr]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">{routes[route].name} route guide</h2>
        <p>{routes[route].guide}</p>
        {truck ? (
          <p>
            Truck mode includes passenger restrictions, truck screening and turnarounds. MIN and MAX
            refer to truck chain configurations. Check the{" "}
            <a
              className="underline"
              href="https://dot.ca.gov/travel/winter-driving-tips/chain-requirements"
            >
              Caltrans truck chain guide
            </a>{" "}
            for your axle and trailer setup.
          </p>
        ) : (
          <p>
            R-1 and R-2 have different equipment exceptions. For R-2, the exception requires
            four-wheel or all-wheel drive with snow-tread tires on all four wheels. Carry chains
            even if exempt. At R-3, all vehicles need traction devices.
          </p>
        )}
        <p>
          This independent map uses Caltrans District 3 and 10 reports. Confirm conditions on{" "}
          <a className="underline" href="https://quickmap.dot.ca.gov/">
            Caltrans QuickMap
          </a>{" "}
          and review the{" "}
          <a
            className="underline"
            href="https://dot.ca.gov/travel/winter-driving-tips/chain-controls"
          >
            official chain requirements
          </a>
          . Follow signs and checkpoint instructions.
        </p>
      </div>
      <nav aria-label="All chain control reports" className="space-y-4">
        {(["car", "truck"] as const).map((vehicle) => (
          <div key={vehicle}>
            <h2 className="mb-1 font-semibold text-foreground">
              {vehicle === "truck" ? "Truck chain controls" : "Car and SUV chain controls"}
            </h2>
            <div className="grid grid-cols-2 gap-x-2">
              {ROUTE_FILTERS.map((filter) => (
                <a
                  className="py-1 text-sky-800 underline underline-offset-2"
                  key={filter}
                  aria-current={vehicle === mode && route === filter ? "page" : undefined}
                  href={getPathForState(filter, vehicle)}
                >
                  {filter === "All" ? "All routes" : routes[filter].name}
                </a>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </section>
  );
}
