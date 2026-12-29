import Link from "next/link";

export function MapLegend() {
  return (
    <details className="rounded-lg border bg-white p-3 text-sm text-slate-700">
      <summary className="cursor-pointer font-semibold">Map legend and chain codes</summary>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {[
          [
            "bg-emerald-600",
            "Green · R-0",
            "No controls reported. Clear checkpoints are listed in Summary."
          ],
          [
            "bg-yellow-400",
            "Yellow · R-1 or MIN",
            "Some vehicles need chains. MIN specifies a truck chain configuration."
          ],
          [
            "bg-orange-500",
            "Orange · R-2 or MAX",
            "Chain requirements depend on equipment. MAX applies to trucks."
          ],
          [
            "bg-red-600",
            "Red · Major restriction",
            "Check the code. RC means closure, HT means traffic held and R-3 requires traction devices on all vehicles. Other alerts include escorts and truck turnarounds."
          ],
          [
            "bg-slate-400",
            "Gray",
            "Gray dots mark optional truck advisories. Gray lines indicate incomplete reports."
          ]
        ].map(([color, label, detail]) => (
          <div key={label}>
            <dt className="flex items-center gap-2 font-semibold">
              <span className={`h-3 w-3 rounded-full ${color}`} />
              {label}
            </dt>
            <dd className="ml-5">{detail}</dd>
          </div>
        ))}
      </dl>
      <Link
        prefetch={false}
        className="mt-3 inline-block text-sky-800 underline"
        href="/chain-requirements"
      >
        Compare R-1, R-2 and R-3 rules
      </Link>
    </details>
  );
}
