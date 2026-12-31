// Words for the four long pages: /machines, /inside, /industries and /service.
// Like lib/site.ts this is sample content for an invented company. Replace it with the client's own facts.

/* ---------------------------------- /machines ---------------------------------- */
export const chooseGuide = [
  { title: "Start from next year's speed", text: "Count the packs you must ship on your busiest day a year from now, divide by the minutes you really run, and add a quarter. A machine that runs flat out every day wears out early." },
  { title: "List every pack you will sell", text: "The smallest and the largest pack decide the forming tube, the gripper and the filler. Tell us all of them at the start: adding a size later costs more than building for it now." },
  { title: "Measure the room, and the door", text: "Check floor space, ceiling height above the weigher, the door the machine must come through, and where air and power arrive. We send a layout drawing before you pay." },
  { title: "Buy the line in stages", text: "Most plants start with one filler and one sealer and add the checkweigher and case packer when volume comes. We leave the space, the wiring and the signals ready for them." },
];

/* ----------------------------------- /inside ----------------------------------- */
export const dialStations = [
  { name: "Pick up", text: "A vacuum arm lifts one pouch from the magazine and hands it to two grippers. A sensor checks that exactly one pouch was taken." },
  { name: "Print", text: "The date, batch and price are printed while the pouch is still flat and empty, so the print is always straight and never on a wrinkle." },
  { name: "Open", text: "Suction cups pull the mouth apart and a puff of air opens the bottom. If there is a zipper, a pair of fingers opens it first." },
  { name: "Fill", text: "The weighed dose drops through a funnel that enters the pouch, so no powder lands on the area that will be sealed." },
  { name: "Settle", text: "The pouch is tapped from below to settle the product. A second, smaller dose can be added here for mixes." },
  { name: "Clean", text: "Air is drawn off the seal area and the pouch is pressed gently to push out spare air before it is closed." },
  { name: "Seal", text: "Heated jaws close the top. Temperature is held within two degrees, which is what keeps a seal from leaking on the shelf." },
  { name: "Cool", text: "Cold jaws press the seal flat so it looks clean, then the grippers open and the pouch drops onto the outfeed belt." },
];

export const parts = [
  { title: "Frame", made: "Laser-cut and welded steel, stress relieved", why: "A stiff frame is why the machine still seals square after ten years of two-shift running." },
  { title: "Contact parts", made: "Stainless steel 304, or 316 for salt and acid", why: "Everything that touches food comes off without tools and can be washed in a sink." },
  { title: "Drives", made: "Servo motors on every moving station", why: "No cams and no chains: nothing to grease or re-time, and speed changes from the screen." },
  { title: "Controls", made: "Industrial PLC with a colour touch screen", why: "99 recipes, fault messages in plain words, and remote login so we can look before we travel." },
  { title: "Air system", made: "Filtered, regulated valves on one manifold", why: "Every valve is labelled and reachable from the front, so a leak takes minutes to find." },
  { title: "Safety", made: "Wired door switches and two emergency stops", why: "Open any guard and the motion stops through hardware, not through a program that could be changed." },
];

export const buildSteps = [
  { title: "Drawn for your pack", text: "Your pouch sizes go into the 3D model first. You approve a layout drawing before any steel is cut." },
  { title: "Cut and welded", text: "Plates are laser cut in-house and welded on a jig, then the frame is checked on a surface table." },
  { title: "Polished", text: "Contact parts are polished to a food-grade finish and every weld that touches product is ground smooth." },
  { title: "Assembled", text: "One team builds one machine from the first bolt to the last. Their names go on the test sheet." },
  { title: "Wired and tested", text: "Every sensor and valve is checked one by one against the wiring drawing that ships with the machine." },
  { title: "Run for 72 hours", text: "The finished machine runs with your product and film for three days before you are invited to see it." },
];

export const upkeep = [
  { label: "Every shift", title: "Ten minutes at the start of a shift", text: "Done by the operator. No tools needed.", points: ["Wipe the sealing jaws and check the non-stick tape", "Empty the dust collector and the reject bin", "Check air pressure reads 6 bar", "Run five empty pouches and look at the seals"] },
  { label: "Every week", title: "Half an hour on the weekly stop", text: "Done by your maintenance person.", points: ["Clean the vacuum cups and filters", "Check gripper springs and replace any that are weak", "Drain water from the air filter bowl", "Back up the recipes to a USB stick"] },
  { label: "Every month", title: "Two hours once a month", text: "A good time to call us on video if anything looks worn.", points: ["Check belt tension and the print ribbon path", "Tighten electrical terminals in the panel", "Test both emergency stops and every door switch", "Compare ten pack weights with a bench scale"] },
  { label: "Every year", title: "One day a year with our engineer", text: "Included in the Care and Full plans.", points: ["Replace heaters, cups and wear strips as a set", "Calibrate load cells with certified weights", "Update the software and check the backup battery", "Written health report with photographs"] },
];

/* --------------------------------- /industries --------------------------------- */
export const industryDetail = [
  { name: "Namkeen and snacks", art: "p-pillow", problem: "Snacks break easily, carry oil and salt, and sell in many small pack sizes at high speed. Give away two extra grams a pack and the profit of the line is gone.", answers: ["A 14-head weigher with a gentle drop keeps chips whole", "Nitrogen flushing gives four to six months of shelf life", "Oil-proof seals with a wider sealing band"], line: ["multihead-weigher", "vertical-form-fill-seal", "checkweigher"], facts: [["Speed", "80 to 120 a minute"], ["Accuracy", "± 1 g"], ["Packs", "20 g to 1 kg"]] },
  { name: "Spices and masala", art: "p-sachet", problem: "Fine powder flies, sticks to the seal and makes people sneeze. Chilli and turmeric also stain everything they touch, so cleaning between products has to be quick.", answers: ["A servo auger filler doses powder without dust clouds", "Dust is drawn off at the seal so pouches do not leak", "Tool-free parts swap between two masalas in 20 minutes"], line: ["vertical-form-fill-seal", "checkweigher", "case-packer"], facts: [["Speed", "50 to 90 a minute"], ["Accuracy", "± 0.5 %"], ["Packs", "50 g to 500 g"]] },
  { name: "Tea and coffee", art: "p-standup", problem: "Premium tea and coffee are sold on how the pack looks. Buyers want a stand-up pouch with a zipper and a valve, and the product must not lose its smell.", answers: ["Ready-made pouches keep print and shape perfect", "Zipper opening and re-closing is done by the machine", "Nitrogen flush and a one-way valve option for coffee"], line: ["multihead-weigher", "rotary-pouch-packing", "checkweigher"], facts: [["Speed", "30 to 50 a minute"], ["Accuracy", "± 1 g"], ["Packs", "100 g to 1 kg"]] },
  { name: "Edible oil and ghee", art: "p-can", problem: "Oil drips, foams and is sold by volume that inspectors check. Ghee sets when it cools, so every pipe that carries it must stay warm.", answers: ["Servo piston fillers hold volume within half a percent", "Dive-in nozzles fill from the bottom to stop foam", "Jacketed tank and heated pipes for ghee and vanaspati"], line: ["liquid-filling", "checkweigher", "case-packer"], facts: [["Speed", "30 to 60 a minute"], ["Accuracy", "± 0.5 %"], ["Packs", "200 ml to 5 litre"]] },
  { name: "Detergent and chemicals", art: "p-bag", problem: "Detergent is dusty, heavy and attacks ordinary steel. Liquid cleaners can be corrosive or flammable, and operators need protecting from both.", answers: ["Stainless 316 and coated parts where the product touches", "Enclosed filling with dust extraction at the pouch mouth", "Flameproof build available for solvent-based products"], line: ["rotary-pouch-packing", "checkweigher", "case-packer"], facts: [["Speed", "25 to 45 a minute"], ["Accuracy", "± 2 g"], ["Packs", "500 g to 5 kg"]] },
  { name: "Dry fruits and seeds", art: "p-jar", problem: "Almonds and cashews are expensive, so every gram over weight is money lost. They are also brittle, and a broken kernel sells for less.", answers: ["Slow-drop buckets with soft landings protect kernels", "Mix up to four products by weight in one pouch", "Metal detector on the checkweigher frame"], line: ["multihead-weigher", "rotary-pouch-packing", "checkweigher"], facts: [["Speed", "30 to 50 a minute"], ["Accuracy", "± 0.5 g"], ["Packs", "100 g to 1 kg"]] },
];

export const productForms = [
  { label: "Powder", title: "Powder: flour, masala, milk powder", text: "Powder is measured by a turning screw called an auger. The finer the powder, the slower the screw and the more important the dust extraction.", points: ["Filler: servo auger", "Accuracy: ± 0.5 to 1 %", "Watch for: dust on the seal", "Best pack: pillow pouch or ready-made pouch"] },
  { label: "Granules", title: "Granules: sugar, rice, pulses, tea", text: "Free-flowing grains can be measured by volume in cups, which is fast and low cost, or by weight when the product is expensive.", points: ["Filler: cup filler or linear weigher", "Accuracy: ± 1 to 2 %", "Watch for: density changing between lots", "Best pack: pillow pouch"] },
  { label: "Pieces", title: "Pieces: chips, namkeen, dry fruits, frozen", text: "Uneven pieces cannot be measured by volume. A multihead weigher weighs many small portions and picks the mix that lands closest to the target.", points: ["Filler: multihead weigher", "Accuracy: ± 0.5 to 1.5 g", "Watch for: breakage on the drop", "Best pack: pillow or stand-up pouch"] },
  { label: "Liquid", title: "Liquid: oil, juice, cleaner, syrup", text: "Thin liquids are measured by a flow meter, thicker ones by a piston. Nozzles dive into the bottle and rise as it fills, so there is no foam and no drip.", points: ["Filler: flow meter or servo piston", "Accuracy: ± 0.5 %", "Watch for: foam and dripping", "Best pack: bottle, jar or spout pouch"] },
  { label: "Paste", title: "Paste: ghee, pickle, sauce, chutney", text: "Paste needs pushing. A piston filler with a wide valve handles soft pieces, and a heated tank keeps ghee and similar products liquid.", points: ["Filler: piston with rotary valve", "Accuracy: ± 1 %", "Watch for: stringing at the nozzle", "Best pack: jar, tin or spout pouch"] },
];

export const packFormats = [
  { art: "p-pillow", name: "Pillow pouch", size: "10 g to 2 kg", by: "vertical-form-fill-seal", note: "Made from a roll of film. The lowest cost per pack." },
  { art: "p-sachet", name: "Sachet strip", size: "2 g to 50 g", by: "vertical-form-fill-seal", note: "Single-serve packs joined in a strip for hanging." },
  { art: "p-standup", name: "Stand-up pouch", size: "50 g to 2 kg", by: "rotary-pouch-packing", note: "Ready-made, with a zipper. Stands on the shelf." },
  { art: "p-bag", name: "Block-bottom bag", size: "500 g to 5 kg", by: "rotary-pouch-packing", note: "A flat base for heavy powders and pet food." },
  { art: "p-jar", name: "Jar", size: "100 g to 2 kg", by: "liquid-filling", note: "Glass or PET, for paste, pickle and dry fruit." },
  { art: "p-can", name: "Tin", size: "200 ml to 15 litre", by: "liquid-filling", note: "The standard for ghee and edible oil." },
  { art: "p-carton", name: "Shipper case", size: "Up to 25 kg", by: "case-packer", note: "Erected, loaded by count and taped." },
];

export const plantSizes = [
  { name: "Starter line", who: "A new brand or a first automatic machine", machines: ["vertical-form-fill-seal"], facts: [["Output", "20,000 packs a shift"], ["People", "2"], ["Floor", "4 × 3 m"]], text: "One form fill seal machine with a cup or auger filler. Packs are boxed by hand. Room is left for a weigher." },
  { name: "Growing plant", who: "Selling in several states, two or three pack sizes", machines: ["multihead-weigher", "vertical-form-fill-seal", "checkweigher"], facts: [["Output", "45,000 packs a shift"], ["People", "3"], ["Floor", "7 × 4 m"]], text: "A weigher above the sealer for accuracy, and a checkweigher so no light pack reaches a shop." },
  { name: "Full automatic", who: "Supplying modern trade and export", machines: ["multihead-weigher", "vertical-form-fill-seal", "checkweigher", "case-packer"], facts: [["Output", "50,000 packs a shift"], ["People", "1"], ["Floor", "12 × 4 m"]], text: "Loose product in at one end, taped cases out at the other. One operator watches the screens." },
];

/* ---------------------------------- /service ---------------------------------- */
export const trialSteps = [
  { title: "You send a sample", text: "2 kg of product and ten empty packs, or the film you plan to use. Courier it to the factory: we pay if you order.", get: "A message the day it arrives" },
  { title: "We set a machine", text: "The nearest machine on our floor is changed over to your pack size and the filler is tuned to your product.", get: "A photo of the set-up" },
  { title: "We run and measure", text: "At least 200 packs are run. Thirty are weighed on a bench scale and the seals are pulled apart by hand.", get: "The weight sheet" },
  { title: "You watch the video", text: "An unedited video shows the speed counter and the packs coming off. You can also join live on a video call.", get: "Video and sample packs" },
  { title: "You get a firm quote", text: "The quote names the speed and accuracy we just showed you. Those two numbers go into the purchase order.", get: "Price and delivery date" },
];

export const installPlan = [
  { label: "Before", title: "Before we arrive", text: "We send a one-page site list two weeks ahead and check it with you on a video call.", points: ["Level floor and the door width confirmed", "Power point and earthing within 3 m", "Dry compressed air at 6 bar", "50 kg of product and one roll of film ready"] },
  { label: "Day 1", title: "Day 1: in place and powered", text: "Two engineers who built your machine unload, position and level it.", points: ["Machine placed and levelled", "Power, air and safety circuits connected", "Empty run at slow speed", "First packs by the afternoon"] },
  { label: "Day 2", title: "Day 2: running your product", text: "The machine is tuned on your floor, with your product and your operators.", points: ["Speed raised step by step to the agreed figure", "Weights checked on your own scale", "Each pack size run and saved as a recipe", "Operators run it while we watch"] },
  { label: "Day 3", title: "Day 3: your team takes over", text: "We train two operators and one maintenance person, then hand over.", points: ["Changeover practised until it takes 20 minutes", "Cleaning and daily checks practised", "Spare parts kit and drawings handed over", "Sign-off only when you are satisfied"] },
  { label: "After", title: "The first month", text: "New machines get extra attention while your team finds its rhythm.", points: ["A call from the engineer after one week", "Remote check of settings after two weeks", "Free visit if output is below the agreed speed", "Warranty runs 12 months from sign-off"] },
];

export const plans = [
  { name: "Standard", when: "Included for 12 months", best: false, text: "Comes with every machine at no charge.", has: ["Video call within 60 minutes", "Parts replaced under warranty", "Remote login to the controls", "Operator re-training once"] },
  { name: "Care plan", when: "Yearly, from month 13", best: true, text: "For plants that run two shifts.", has: ["Everything in Standard", "Two planned visits a year", "Wear parts kit included", "Engineer on site in 48 hours", "Yearly health report"] },
  { name: "Full cover", when: "Yearly, any age of machine", best: false, text: "For lines that must not stop.", has: ["Everything in Care", "All parts and labour covered", "Engineer on site in 24 hours", "Loan unit for long repairs", "Software updates as released"] },
];

export const spares = ["Heater cartridges", "Sealing jaws", "Non-stick tape", "Vacuum cups", "Gripper springs", "Cutting knives", "Timing belts", "Solenoid valves", "Load cells", "Proximity sensors", "Thermocouples", "Print ribbons"];
export const cities = ["Ahmedabad", "Rajkot", "Surat", "Mumbai", "Pune", "Indore", "Jaipur", "Delhi", "Hyderabad", "Bengaluru", "Chennai", "Kolkata"];