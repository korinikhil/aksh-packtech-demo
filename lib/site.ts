// Everything a new client needs changed lives in this one file.
// This is a demo for an invented company. Replace every value before showing it as a real business.

export const company = {
  name: "Aksh Packtech",
  city: "Ahmedabad",
  address: "Plot 214, Phase 2, GIDC Vatva, Ahmedabad 382445, Gujarat",
  phoneDisplay: "+91 75678 35879",
  whatsapp: "917567835879", // country code + number, no plus sign
  email: "sales@akshpacktech.example",
  since: 2009,
};

export type ArtKind = "vffs" | "weigher" | "rotary" | "liquid" | "cartoner" | "checkweigher";

export type Machine = {
  slug: string;
  art: ArtKind;
  name: string;
  model: string;
  line: string; // one plain sentence: what it does
  speed: string;
  range: string;
  power: string;
  footprint: string;
  packs: string[];
  specs: [string, string][];
  options: string[];
};

export const machines: Machine[] = [
  {
    slug: "vertical-form-fill-seal",
    art: "vffs",
    name: "Vertical form fill seal machine",
    model: "AP-V240",
    line: "Turns a flat roll of film into filled, sealed pillow pouches in one pass.",
    speed: "Up to 120 pouches a minute",
    range: "10 g to 2 kg",
    power: "4.5 kW",
    footprint: "1.4 × 1.1 m",
    packs: ["Namkeen and chips", "Spices and masala", "Sugar, rice and pulses", "Tea and coffee"],
    specs: [
      ["Pouch width", "50 to 240 mm"],
      ["Pouch length", "60 to 340 mm"],
      ["Film roll width", "Up to 500 mm"],
      ["Seal type", "Centre seal, 3-side, gusset"],
      ["Air needed", "6 bar, 0.3 m³ a minute"],
      ["Contact parts", "Stainless steel 304 or 316"],
      ["Control", "PLC with 7 inch touch screen"],
      ["Machine weight", "620 kg"],
    ],
    options: ["Nitrogen flushing", "Date and batch printer", "Zip or euro-slot punch", "Pouch counter with batch stop"],
  },
  {
    slug: "multihead-weigher",
    art: "weigher",
    name: "Multihead weigher",
    model: "AP-W14",
    line: "Weighs each pack from 14 buckets at once, so every pouch lands within a gram.",
    speed: "Up to 110 weighments a minute",
    range: "10 g to 1.5 kg",
    power: "2.2 kW",
    footprint: "1.2 × 1.2 m",
    packs: ["Chips and extruded snacks", "Dry fruits and nuts", "Frozen vegetables", "Namkeen mixes"],
    specs: [
      ["Weigh heads", "10 or 14"],
      ["Accuracy", "± 0.5 to 1.5 g"],
      ["Bucket volume", "1.6 or 2.5 litre"],
      ["Recipes stored", "99"],
      ["Contact parts", "Stainless steel 304, dimpled plate optional"],
      ["Protection", "IP65 wash-down"],
      ["Control", "10 inch touch screen"],
      ["Machine weight", "450 kg"],
    ],
    options: ["Dimpled buckets for sticky product", "Timing hopper", "Z-bucket infeed elevator", "Working platform with ladder"],
  },
  {
    slug: "rotary-pouch-packing",
    art: "rotary",
    name: "Rotary premade pouch machine",
    model: "AP-R8",
    line: "Opens, fills and seals ready-made stand-up and zipper pouches on eight stations.",
    speed: "Up to 50 pouches a minute",
    range: "50 g to 2 kg",
    power: "3.8 kW",
    footprint: "1.7 × 1.5 m",
    packs: ["Premium tea and coffee", "Detergent powder", "Pet food", "Ready-to-cook mixes"],
    specs: [
      ["Stations", "8"],
      ["Pouch width", "100 to 250 mm"],
      ["Pouch length", "120 to 380 mm"],
      ["Pouch types", "Stand-up, zipper, spout, flat"],
      ["Air needed", "6 bar, 0.5 m³ a minute"],
      ["Contact parts", "Stainless steel 304 or 316"],
      ["Control", "PLC with 10 inch touch screen"],
      ["Machine weight", "1,150 kg"],
    ],
    options: ["Zipper opening device", "Dust extraction hood", "Liquid or paste filler", "Empty pouch detection"],
  },
  {
    slug: "liquid-filling",
    art: "liquid",
    name: "Liquid filling machine",
    model: "AP-L6",
    line: "Fills six bottles at a time with oil, juice or chemicals, with no drip between cycles.",
    speed: "Up to 60 bottles a minute",
    range: "100 ml to 5 litre",
    power: "2.0 kW",
    footprint: "2.4 × 0.9 m",
    packs: ["Edible oil and ghee", "Juice and sharbat", "Phenyl and floor cleaner", "Pharma syrups"],
    specs: [
      ["Filling heads", "4, 6 or 8"],
      ["Filling method", "Servo piston or flow meter"],
      ["Accuracy", "± 0.5 %"],
      ["Bottle diameter", "30 to 160 mm"],
      ["Bottle height", "80 to 320 mm"],
      ["Contact parts", "Stainless steel 316, food-grade hose"],
      ["Control", "PLC with 7 inch touch screen"],
      ["Machine weight", "540 kg"],
    ],
    options: ["Capping machine in line", "Induction sealer", "Jacketed tank for ghee", "Flameproof build for solvents"],
  },
  {
    slug: "case-packer",
    art: "cartoner",
    name: "Carton and case packer",
    model: "AP-C12",
    line: "Erects the box, counts the pouches in, and tapes it shut for dispatch.",
    speed: "Up to 12 cases a minute",
    range: "Cases up to 25 kg",
    power: "3.0 kW",
    footprint: "2.8 × 1.6 m",
    packs: ["Pouches into shipper cases", "Bottles with partitions", "Jars and tins", "Mono-cartons"],
    specs: [
      ["Case length", "250 to 550 mm"],
      ["Case width", "180 to 400 mm"],
      ["Case height", "120 to 400 mm"],
      ["Closing", "Tape or hot-melt glue"],
      ["Changeover", "Under 15 minutes, no tools"],
      ["Air needed", "6 bar, 0.4 m³ a minute"],
      ["Control", "PLC with 7 inch touch screen"],
      ["Machine weight", "980 kg"],
    ],
    options: ["Robotic pick and place", "Case label printer", "Strapping unit", "Pallet stacker"],
  },
  {
    slug: "checkweigher",
    art: "checkweigher",
    name: "Checkweigher with rejector",
    model: "AP-K300",
    line: "Weighs every pack on the moving belt and pushes the light ones off the line.",
    speed: "Up to 150 packs a minute",
    range: "5 g to 3 kg",
    power: "0.4 kW",
    footprint: "1.5 × 0.7 m",
    packs: ["Any pouch after sealing", "Bottles and jars", "Cartons", "Blister packs"],
    specs: [
      ["Accuracy", "± 0.3 g"],
      ["Belt width", "220 or 300 mm"],
      ["Belt height", "750 ± 50 mm"],
      ["Reject method", "Air jet, pusher or drop flap"],
      ["Data out", "USB and Ethernet reports"],
      ["Protection", "IP54, IP65 optional"],
      ["Control", "7 inch touch screen"],
      ["Machine weight", "140 kg"],
    ],
    options: ["Metal detector on the same frame", "Reject bin with lock", "Feedback to the filler", "Label printer"],
  },
];

export const industries: { name: string; pack: string; machine: string }[] = [
  { name: "Namkeen and snacks", pack: "20 g to 1 kg pillow pouch", machine: "vertical-form-fill-seal" },
  { name: "Spices and masala", pack: "50 g to 500 g pouch", machine: "vertical-form-fill-seal" },
  { name: "Tea and coffee", pack: "100 g to 1 kg stand-up pouch", machine: "rotary-pouch-packing" },
  { name: "Edible oil and ghee", pack: "200 ml to 5 litre bottle", machine: "liquid-filling" },
  { name: "Detergent and chemicals", pack: "500 g to 5 kg pouch", machine: "rotary-pouch-packing" },
  { name: "Dry fruits and seeds", pack: "100 g to 1 kg zipper pouch", machine: "multihead-weigher" },
];

export const stations = [
  {
    art: "weigher" as ArtKind,
    title: "Weigh",
    text: "Product drops into 14 buckets. The weigher picks the combination closest to your pack weight, usually within a gram.",
    fact: "± 1 g",
  },
  {
    art: "vffs" as ArtKind,
    title: "Form, fill and seal",
    text: "Film is pulled over a forming tube, sealed into a pouch, filled from above and cut. One operator runs the whole station.",
    fact: "120 a minute",
  },
  {
    art: "checkweigher" as ArtKind,
    title: "Check",
    text: "Every pouch is weighed again on the belt. Anything light or heavy is blown off before it reaches a box.",
    fact: "100 % checked",
  },
  {
    art: "cartoner" as ArtKind,
    title: "Box",
    text: "Cases are erected, loaded by count and taped. They leave the line ready for the truck.",
    fact: "12 cases a minute",
  },
];

export const faqs: [string, string][] = [
  [
    "How do I know which machine fits my product?",
    "Send us 2 kg of your product and one sample pack. We run it on our floor and send you a video with the actual speed and weight accuracy before you pay anything.",
  ],
  [
    "How long from order to running in my plant?",
    "Standard machines leave our factory in 4 to 6 weeks. Installation and operator training at your site take 2 to 3 days.",
  ],
  [
    "What happens when the machine stops?",
    "Call the service number. An engineer answers on a video call within the hour, and common spares are sent the same day from Ahmedabad.",
  ],
  [
    "Can one machine run different pack sizes?",
    "Yes. Changing the forming tube and recipe takes about 20 minutes. Tell us every size you plan to pack so we build for the full range.",
  ],
];

export const render = (art: string) => `/renders/${art}.webp`;

export const waLink = (text: string) => `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;