import type { RouteFilter } from "./chainControls";
import type { VehicleMode } from "./effectiveStatus";

export const sources = {
  levels: "https://dot.ca.gov/travel/winter-driving-tips/chain-controls",
  trucks: "https://dot.ca.gov/travel/winter-driving-tips/chain-requirements",
  codes: "https://cwwp2.dot.ca.gov/documentation/cc/cc-chart.html",
  quickMap: "https://quickmap.dot.ca.gov/",
  district3: "https://cwwp2.dot.ca.gov/data/d3/cc/ccStatusD03.json",
  district10: "https://cwwp2.dot.ca.gov/data/d10/cc/ccStatusD10.json"
};

export function roadReport(route: RouteFilter) {
  return route === "All"
    ? "https://roads.dot.ca.gov/"
    : "https://roads.dot.ca.gov/roadscell.php?roadnumber=" + route.split("-")[1];
}

export const guides = {
  requirements: {
    path: "/chain-requirements",
    label: "California chain requirements",
    title: "California Chain Requirements | R-1, R-2, R-3 & AWD",
    description:
      "Compare California chain controls for cars, AWD, 4WD, trailers and trucks. Learn when to carry or install chains and how to check Tahoe passes.",
    citations: [sources.levels, sources.trucks, sources.codes]
  },
  about: {
    path: "/about",
    label: "How the Tahoe map works",
    title: "Tahoe Chain Control Map | Caltrans Data, Coverage & Updates",
    description:
      "Learn which Tahoe roads the map covers, how often it checks Caltrans, what the timestamps mean and how to verify a missing or delayed report.",
    citations: [sources.district3, sources.district10, sources.codes, sources.quickMap]
  }
};

export type Guide = keyof typeof guides;

// Keep long-form copy on the server. The interactive dashboard only needs route names.
type Answer = { description: string; question: string; answer: string };
export const answers: Record<VehicleMode, Record<RouteFilter, Answer>> = {
  car: {
    All: {
      description:
        "Check Lake Tahoe chain controls on I-80, US-50, SR-88 and connecting roads. Compare Caltrans reports by pass, direction and checkpoint for cars and SUVs.",
      question: "Which roads should I check for a trip to Lake Tahoe?",
      answer:
        "For Truckee and North Lake Tahoe, check I-80 over Donner Summit and your connecting road, SR-267 or SR-89. For South Lake Tahoe, check US-50 over Echo Summit. For Kirkwood, check SR-88. This map also includes California reports on SR-28 along the north shore."
    },
    "I-80": {
      description:
        "Check I-80 chain controls over Donner Summit between Auburn and Truckee. Find eastbound and westbound reports near Colfax, Kingvale and Donner Lake.",
      question: "Where should I check for chains on I-80 over Donner Pass?",
      answer:
        "From Sacramento toward Truckee, check eastbound I-80 reports at Colfax, Kingvale and Donner Lake. From Reno toward Sacramento, check westbound reports starting near the state line. For North Lake Tahoe, check SR-267 to Kings Beach or SR-89 to Tahoe City separately."
    },
    "US-50": {
      description:
        "Check Highway 50 chain controls from Placerville to South Lake Tahoe. Compare Caltrans reports near Pollock Pines, Twin Bridges, Echo Summit and Meyers.",
      question: "Which Highway 50 reports cover South Lake Tahoe?",
      answer:
        "From Placerville, follow eastbound US-50 reports through Pollock Pines and Twin Bridges to Echo Summit and Meyers. Leaving South Lake Tahoe for Sacramento, check westbound reports from Meyers. A hold at the summit can affect just one direction."
    },
    "SR-88": {
      description:
        "Check Highway 88 chain controls for Kirkwood, Carson Spur and Carson Pass. Compare Caltrans checkpoints from Jackson to the SR-89 junction.",
      question: "Are Carson Spur and Carson Pass the same checkpoint?",
      answer:
        "Carson Spur is west of Kirkwood on Highway 88. Carson Pass is farther east, beyond Caples Lake. From Jackson to Kirkwood, check eastbound reports approaching the Spur. If continuing to South Lake Tahoe via Luther Pass, check SR-89 separately."
    }
  },
  truck: {
    All: {
      description:
        "Compare Tahoe truck chain controls on I-80, US-50 and SR-88. Check screening, equipment requirements, holds and truck-trailer turnarounds by direction.",
      question: "What changes when I choose Truck on the Tahoe map?",
      answer:
        "Truck mode adds screening, chain configurations and trailer restrictions to general traffic reports. A red truck route can mean a turnaround for specific rigs. Open the checkpoint to see which axle and trailer combinations the order covers."
    },
    "I-80": {
      description:
        "Check I-80 truck chain screening and turnarounds over Donner Summit. Look up Truckee and Kingvale reports and decode MIN, MAX and TTSD restrictions.",
      question: "What do MIN, MAX and TTSD mean on I-80 over Donner Summit?",
      answer:
        "MIN and MAX specify minimum and maximum truck chain configurations. TTSD means single-drive-axle trucks hauling doubles are being turned back. Check the direction and location, including the Overland Trail truck screening point in Truckee, before crossing Donner Summit."
    },
    "US-50": {
      description:
        "Check US-50 truck chain requirements and traffic holds between Placerville and South Lake Tahoe. Find the affected direction at Echo Summit and Meyers.",
      question: "Does a hold at Echo Summit apply to trucks?",
      answer:
        "HT means Caltrans is holding all traffic at the reported checkpoint, including trucks. Compare the direction at Echo Summit with reports at Twin Bridges on the west side and Meyers on the east side. A hold and a chain installation order can apply at different locations."
    },
    "SR-88": {
      description:
        "Find SR-88 truck chain controls near Jackson, Kirkwood, Carson Spur and Carson Pass. Check direction, trailer requirements and nearby SR-89 reports.",
      question: "Which Highway 88 checkpoints matter for trucks near Kirkwood?",
      answer:
        "Check Carson Spur west of Kirkwood and Carson Pass east of Caples Lake separately. For a truck approaching from Jackson, read the eastbound reports. For a westbound trip from Pickett’s Junction, check Red Lake Creek and Carson Pass before Kirkwood. Confirm truck access for your specific rig with Caltrans."
    }
  }
};
