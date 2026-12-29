import Link from "next/link";
import { ReferenceGuide } from "@/components/ReferenceGuide";
import { textLink } from "@/components/PageContext";
import { sources } from "@/lib/guides";
import { guideMetadata } from "@/lib/seo";

export const metadata = guideMetadata("requirements");

const levels = [
  [
    "R-1",
    "Install chains unless you drive a passenger vehicle or light truck under 6,000 pounds gross weight with snow tires on at least two drive wheels. Carry chains even if exempt. See towing rules below."
  ],
  [
    "R-2",
    "Install chains or traction devices unless you have four-wheel or all-wheel drive with snow-tread tires on all four wheels. Carry traction devices even if exempt. Towing and heavy trucks have additional requirements."
  ],
  [
    "R-3",
    "Every vehicle must use chains or traction devices, including AWD and 4WD vehicles with snow tires."
  ]
];

export default function Page() {
  return (
    <ReferenceGuide guide="requirements">
      <p>
        Carry chains when entering a California chain control area. Whether you need to install them
        depends on the posted level, your vehicle, your tires and what you tow. Follow signs and
        Caltrans or CHP instructions at the checkpoint.
      </p>
      <nav aria-label="On this page" className="flex flex-wrap gap-x-5 text-sm font-medium">
        {[
          ["awd", "AWD & 4WD"],
          ["towing", "Towing"],
          ["trucks", "Trucks"],
          ["current", "Live reports"]
        ].map(([id, label]) => (
          <a key={id} href={"#" + id} className={textLink + " flex min-h-11 items-center"}>
            {label}
          </a>
        ))}
      </nav>
      <section id="levels">
        <h2>What do R-1, R-2 and R-3 mean?</h2>
        <dl className="my-4 divide-y rounded-xl border bg-white">
          {levels.map(([code, text]) => (
            <div id={code.toLowerCase()} className="flex items-baseline gap-3 p-4" key={code}>
              <dt className="shrink-0 rounded bg-sky-100 px-2 py-1 font-semibold text-sky-950">
                {code}
              </dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm">
          Checked against{" "}
          <a className={textLink} href={sources.levels}>
            Caltrans chain control guidance
          </a>{" "}
          on <time dateTime="2026-12-29">December 29, 2026</time>.
        </p>
      </section>
      <section id="awd">
        <h2>Do I need chains with AWD or 4WD?</h2>
        <p>
          Yes, you must carry them in a chain control area. At R-2, check all four tires for snow
          markings such as M+S or M/S and at least 6/32 inch of tread. A two-wheel-drive car with
          snow tires still needs traction devices installed under R-2 controls.
        </p>
      </section>
      <section id="towing">
        <h2>What if I’m towing a trailer?</h2>
        <p>
          Under chain controls, chain one drive axle of the towing vehicle, including a 4WD tow
          vehicle. If the trailer has brakes, chain at least one trailer axle too.
        </p>
      </section>
      <section id="trucks">
        <h2>How do truck chain requirements differ?</h2>
        <p>
          Heavy-duty commercial vehicles over 6,500 pounds gross weight must install chains under
          posted chain controls even with snow tires. For placement by axle, use the{" "}
          <a href={sources.trucks} className={textLink}>
            Caltrans truck diagrams and tire FAQ
          </a>
          .
        </p>
        <p className="mt-3">
          On the{" "}
          <Link prefetch={false} className={textLink} href="/truck">
            truck map
          </Link>
          , TS indicates screening for chains. MIN and MAX describe chain configurations. TH is a
          hold for truck-trailer combinations. TTA turns back all truck-trailer combinations, TTS
          covers single-drive-axle trucks towing a trailer, and TTSD specifies doubles. Check the{" "}
          <a href={sources.codes} className={textLink}>
            Caltrans status chart
          </a>{" "}
          for details.
        </p>
      </section>
      <section id="current">
        <h2>Are chains required in Tahoe today?</h2>
        <p>
          Requirements change by checkpoint and direction. Check the live reports for{" "}
          <Link prefetch={false} className={textLink} href="/i-80">
            I-80 at Donner Summit
          </Link>
          ,{" "}
          <Link prefetch={false} className={textLink} href="/us-50">
            US-50 at Echo Summit
          </Link>{" "}
          or{" "}
          <Link prefetch={false} className={textLink} href="/sr-88">
            SR-88 at Carson Pass
          </Link>
          . Confirm with{" "}
          <a className={textLink} href={sources.quickMap}>
            Caltrans QuickMap
          </a>{" "}
          before leaving.
        </p>
      </section>
    </ReferenceGuide>
  );
}
