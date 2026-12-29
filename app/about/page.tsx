import { ReferenceGuide } from "@/components/ReferenceGuide";
import { textLink } from "@/components/PageContext";
import { sources } from "@/lib/guides";
import { guideMetadata } from "@/lib/seo";

export const metadata = guideMetadata("about");

export default function Page() {
  return (
    <ReferenceGuide guide="about">
      <p>
        Tahoe Chain Control is an independent map of California highway chain restrictions built by{" "}
        <a className={textLink} href="https://www.design-prism.com">
          Prism
        </a>
        . It uses public checkpoint reports from Caltrans{" "}
        <a className={textLink} href={sources.district3}>
          District 3
        </a>{" "}
        and{" "}
        <a className={textLink} href={sources.district10}>
          District 10
        </a>
        . Caltrans and CHP staff direct traffic at checkpoints.
      </p>
      <section id="coverage">
        <h2>Which roads does the map cover?</h2>
        <p>
          The map shows I-80 over Donner Summit, US-50 over Echo Summit, SR-88 over Carson Pass and
          reports on SR-89, SR-267 and SR-28. Coverage is limited to those district feeds. Check{" "}
          <a className={textLink} href={sources.quickMap}>
            Caltrans QuickMap
          </a>{" "}
          for incidents, cameras and lane closures.
        </p>
      </section>
      <section id="updates">
        <h2>How often do reports update?</h2>
        <p>
          The map checks every minute while the tab is visible. Automatic checks can reuse a report
          for up to 45 seconds. Refresh requests a new check with both districts. Caltrans sets its
          own reporting schedule.
        </p>
        <p className="mt-3">
          The map’s check time shows when the server fetched the data. A checkpoint’s status time
          shows when that restriction changed. A closure can stay in place for hours after its
          status time.
        </p>
      </section>
      <section id="missing">
        <h2>Does an empty map mean the highway is open?</h2>
        <p>
          No. The map omits R-0 pins and reports without coordinates. R-0 means the checkpoint
          reported no chain controls. A missing report leaves conditions unknown. Check the report
          list and confirm with Caltrans.
        </p>
        <p className="mt-3">
          The map warns when a district is missing or when its latest record has no usable time or
          is more than 15 minutes old. That cutoff is a precaution this site uses. If a refresh
          fails, earlier reports may still appear with a warning.
        </p>
      </section>
      <section id="colors">
        <h2>Why can the same road show different colors?</h2>
        <p>
          Each route shows the most serious applicable report. A westbound hold can affect the
          overall route color even if you’re going east. On a phone, select a direction and open a
          numbered marker to see each nearby report.
        </p>
        <p className="mt-3">
          Truck mode includes truck-only restrictions. A red marker can mean a hold, escort or
          turnaround. RC means a road closure. Check the{" "}
          <a className={textLink} href={sources.codes}>
            official status codes
          </a>{" "}
          and the original checkpoint notes for your vehicle.
        </p>
      </section>
    </ReferenceGuide>
  );
}
