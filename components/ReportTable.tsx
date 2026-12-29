"use client";

import * as React from "react";
import {
  filterPointsByQuery,
  formatDirection,
  formatTimestamp,
  getLatestTimestamp
} from "@/lib/chainControls";
import type { ChainControlPoint } from "@/lib/types";
import {
  type VehicleMode,
  type Severity,
  getPointCode,
  getPointSeverity,
  getPointStatusLabel,
  getSeverityLabel,
  isTruckOnly,
  sortPointsForMode
} from "@/lib/effectiveStatus";
import { cn } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";

const STATUS_BADGE_CLASSES: Record<Severity, string> = {
  GREEN: "border-emerald-200 bg-emerald-100 text-emerald-900",
  YELLOW: "border-yellow-200 bg-yellow-100 text-yellow-900",
  ORANGE: "border-orange-200 bg-orange-100 text-orange-900",
  RED: "border-red-200 bg-red-100 text-red-900"
};

export function ReportTable({
  routePoints,
  vehicleMode,
  target
}: {
  routePoints: ChainControlPoint[];
  vehicleMode: VehicleMode;
  target: string | null;
}) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [limit, setLimit] = React.useState(24);
  const sorted = React.useMemo(
    () =>
      sortPointsForMode(
        routePoints.filter((point) => vehicleMode === "truck" || !isTruckOnly(getPointCode(point))),
        vehicleMode
      ),
    [routePoints, vehicleMode]
  );
  const results = filterPointsByQuery(sorted, searchQuery);
  const visiblePoints = results.slice(
    0,
    Math.max(limit, results.findIndex((p) => p.index === target) + 1)
  );
  const latestRecord = getLatestTimestamp(routePoints, "recordTimestamp");
  const latestStatus = getLatestTimestamp(routePoints, "statusTimestamp");
  React.useEffect(() => {
    if (target) {
      const prefix = window.matchMedia("(min-width: 640px)").matches ? "row" : "card";
      document.getElementById(prefix + "-" + target)?.scrollIntoView({ block: "center" });
    }
  }, [target]);
  return (
    <>
      <Card className="border-border/60 bg-white/70">
        <CardContent className="space-y-3 pt-6">
          <div className="flex flex-col gap-2 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <p>
                <span className="font-medium text-foreground">Last status update:</span>{" "}
                {formatTimestamp(latestStatus)}
              </p>
              <p>
                <span className="font-medium text-foreground">Last record update:</span>{" "}
                {formatTimestamp(latestRecord)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card id="chain-control-table" className="animate-in fade-in-0">
        <CardHeader className="space-y-2">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Checkpoint reports</CardTitle>
              <CardDescription>
                {`${visiblePoints.length} of ${results.length} reports`}
              </CardDescription>
            </div>
            <div className="w-full md:w-72">
              <Input
                placeholder="Search location, route, county"
                value={searchQuery}
                aria-label="Search chain control points"
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setLimit(24);
                }}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {visiblePoints.length === 0 ? (
            <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
              {searchQuery.trim()
                ? "No alerts match that search."
                : "No matching reports available."}
            </div>
          ) : (
            <>
              <div className="space-y-3 sm:hidden">
                {visiblePoints.map((point) => (
                  <MobilePointCard
                    key={`card-${point.index}`}
                    point={point}
                    vehicleMode={vehicleMode}
                  />
                ))}
              </div>
              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Nearby</TableHead>
                      <TableHead>Direction</TableHead>
                      <TableHead>Elevation</TableHead>
                      <TableHead>County</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visiblePoints.map((point) => {
                      const severity = getPointSeverity(point, vehicleMode);
                      const statusLabel = getSeverityLabel(severity);
                      const statusCode = getPointCode(point);
                      const updated = point.statusTimestamp ?? point.recordTimestamp;
                      return (
                        <TableRow key={point.index} id={`row-${point.index}`}>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <Badge
                                variant="outline"
                                className={cn("text-xs", STATUS_BADGE_CLASSES[severity])}
                              >
                                {statusLabel}
                              </Badge>
                              <span className="text-xs text-muted-foreground">{statusCode}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{point.route}</TableCell>
                          <TableCell>{point.locationName}</TableCell>
                          <TableCell>{point.nearbyPlace}</TableCell>
                          <TableCell>{point.direction}</TableCell>
                          <TableCell>
                            {point.elevation !== null
                              ? `${point.elevation.toLocaleString()} ft`
                              : "-"}
                          </TableCell>
                          <TableCell>{point.county}</TableCell>
                          <TableCell className="whitespace-nowrap">
                            {formatTimestamp(updated)}
                          </TableCell>
                          <TableCell className="max-w-sm text-xs text-muted-foreground">
                            {point.statusDescription ||
                              getPointStatusLabel(point) ||
                              "No additional notes."}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              {visiblePoints.length < results.length && (
                <Button
                  className="mt-4"
                  variant="outline"
                  onClick={() => setLimit(visiblePoints.length + 24)}
                >
                  Show more reports
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Important checklist</CardTitle>
          <CardDescription>Quick reminders before you head up.</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="chains">
              <AccordionTrigger>Carry chains even if AWD</AccordionTrigger>
              <AccordionContent>
                Caltrans checks for chains even for AWD/4WD vehicles. Keep them accessible.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="slow">
              <AccordionTrigger>Expect slow speeds when chains required</AccordionTrigger>
              <AccordionContent>
                Chain controls reduce speeds significantly. Plan extra time and keep following
                distance.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="supplies">
              <AccordionTrigger>Bring water/blanket/charger</AccordionTrigger>
              <AccordionContent>
                Weather and holds can extend travel time. Pack the basics so you can wait safely.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </>
  );
}

function MobilePointCard({
  point,
  vehicleMode
}: {
  point: ChainControlPoint;
  vehicleMode: VehicleMode;
}) {
  const severity = getPointSeverity(point, vehicleMode);
  const statusLabel = getSeverityLabel(severity);
  const statusCode = getPointCode(point);
  const statusText = getPointStatusLabel(point);
  const updated = point.statusTimestamp ?? point.recordTimestamp;
  const directionLabel = formatDirection(point.direction);
  const routeLabel = directionLabel ? `${point.route} ${directionLabel}` : point.route;

  return (
    <Card id={`card-${point.index}`}>
      <CardContent className="space-y-3 pt-4">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="outline" className={cn("text-xs", STATUS_BADGE_CLASSES[severity])}>
            {statusLabel}
          </Badge>
          <span className="text-xs text-muted-foreground">{formatTimestamp(updated)}</span>
        </div>
        <p className="text-xs text-muted-foreground">Code: {statusCode}</p>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">{routeLabel}</p>
          <p className="text-sm text-foreground">{point.locationName}</p>
          <p className="text-xs text-muted-foreground">{statusText}</p>
          {point.nearbyPlace ? (
            <p className="text-xs text-muted-foreground">{point.nearbyPlace}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>County: {point.county || "-"}</span>
          <span>
            Elevation: {point.elevation !== null ? `${point.elevation.toLocaleString()} ft` : "-"}
          </span>
        </div>
        <Separator />
        <p className="text-xs text-muted-foreground">
          {point.statusDescription || "No additional notes."}
        </p>
      </CardContent>
    </Card>
  );
}
