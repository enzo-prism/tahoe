import ChainControlPage from "@/components/ChainControlPage";
import { REPORT_URL } from "@/lib/report";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="preload" as="fetch" href={REPORT_URL} crossOrigin="anonymous" />
      <link rel="preconnect" href="https://api.maptiler.com" />
      <ChainControlPage>{children}</ChainControlPage>
    </>
  );
}
