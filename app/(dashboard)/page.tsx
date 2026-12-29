import { RouteGuide } from "@/components/RouteGuide";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata("All", "car");

export default function Page() {
  return <RouteGuide mode="car" route="All" />;
}
