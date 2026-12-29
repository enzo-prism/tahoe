import { RouteGuide } from "@/components/RouteGuide";
import { routeMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { CORRIDOR_SEGMENTS, getRouteFilterFromSegment } from "@/lib/routePaths";

export const dynamicParams = false;
export function generateStaticParams() {
  return CORRIDOR_SEGMENTS.map((corridor) => ({ corridor }));
}

type Props = { params: Promise<{ corridor: string }> };

async function getRoute({ params }: Props) {
  return getRouteFilterFromSegment((await params).corridor) ?? notFound();
}

export async function generateMetadata(props: Props) {
  return routeMetadata(await getRoute(props), "truck");
}

export default async function Page(props: Props) {
  return <RouteGuide mode="truck" route={await getRoute(props)} />;
}
