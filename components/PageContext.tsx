import { absoluteUrl, routePages, siteName } from "@/lib/seo";
import { routes } from "@/lib/routes";
import { guides } from "@/lib/guides";

export const textLink =
  "text-sky-800 underline decoration-sky-300 underline-offset-4 hover:decoration-current";
const home = { path: "/", label: "Tahoe map" };

type Context = {
  path: string;
  label: string;
  description: string;
  citations: string[];
  name?: string;
  place?: string;
};

export function PageContext({ path, label, description, citations, name = label, place }: Context) {
  const trail = [home];
  if (path.startsWith("/truck/")) trail.push({ path: "/truck", label: "Trucks" });
  if (path !== "/") trail.push({ path, label });
  const url = absoluteUrl(path);
  const schema = {
    "@context": "https://schema.org",
    "@type": path === guides.about.path ? "AboutPage" : "WebPage",
    "@id": url + "#page",
    name,
    url,
    description,
    inLanguage: "en-US",
    isPartOf: {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      name: siteName,
      url: absoluteUrl("/")
    },
    about: place ? { "@type": "Place", name: place } : undefined,
    citation: citations,
    breadcrumb:
      trail.length > 1
        ? {
            "@type": "BreadcrumbList",
            itemListElement: trail.map((step, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: step.label,
              item: absoluteUrl(step.path)
            }))
          }
        : undefined
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      {trail.length > 1 && (
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-slate-600">
            {trail.map((step) => (
              <li key={step.path}>
                {step.path === path ? (
                  <span aria-current="page">{step.label}</span>
                ) : (
                  <>
                    <a className={textLink} href={step.path}>
                      {step.label}
                    </a>
                    <span aria-hidden className="ml-2">
                      /
                    </span>
                  </>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
    </>
  );
}

export function Directory({ current }: { current: string }) {
  return (
    <nav
      aria-label="Tahoe maps and guides"
      className="space-y-5 rounded-xl border bg-white p-4 text-sm sm:p-5"
    >
      {(["car", "truck"] as const).map((vehicle) => (
        <div key={vehicle}>
          <h2 className="font-semibold text-foreground">
            {vehicle === "truck" ? "Truck chain controls" : "Car and SUV chain controls"}
          </h2>
          <div className="grid grid-cols-2 gap-x-3">
            {routePages
              .filter((p) => p.mode === vehicle)
              .map(({ path, route }) => (
                <a
                  key={path}
                  href={path}
                  aria-current={path === current ? "page" : undefined}
                  className={
                    textLink + " flex min-h-11 items-center py-1 aria-[current=page]:font-semibold"
                  }
                >
                  {route === "All" ? "All Tahoe routes" : routes[route].name}
                  <span className="sr-only">
                    {vehicle === "truck" ? " truck reports" : " car reports"}
                  </span>
                </a>
              ))}
          </div>
        </div>
      ))}
      <div className="border-t pt-2">
        {Object.values(guides).map(({ label, path }) => (
          <a
            key={path}
            href={path}
            aria-current={path === current ? "page" : undefined}
            className={textLink + " flex min-h-11 items-center font-medium"}
          >
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
