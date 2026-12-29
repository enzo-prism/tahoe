import ChainControlPage from "@/components/ChainControlPage";
import { REPORT_URL } from "@/lib/report";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* WebKit can fetch a preload twice. Hand hydration the actual in-flight response. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
        if (!document.hidden && !window.tahoeFirstReport) {
          const controller = new AbortController();
          window.tahoeFirstReport = {
            started: Date.now(),
            controller,
            response: fetch(${JSON.stringify(REPORT_URL)}, { signal: controller.signal }).catch(() => null)
          };
        }
      `
        }}
      />
      <link rel="preconnect" href="https://api.maptiler.com" />
      <ChainControlPage>{children}</ChainControlPage>
    </>
  );
}
