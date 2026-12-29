import { RouteGuide } from "@/components/RouteGuide";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata("All", "truck");

export default function Page() {
  return <RouteGuide mode="truck" route="All" />;
}
