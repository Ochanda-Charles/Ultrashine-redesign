import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2024-01-01" }).withConfig({
  useCdn: false,
});

async function patchBuilds() {
  // === ARTEON ===
  const arteonId = "161e1064-f364-462b-8346-ee1844b7313c";
  console.log("Patching Arteon...");

  await client
    .patch(arteonId)
    .set({
      specTabs: [
        {
          _key: "arteon-perf",
          tabName: "Performance",
          specs: [
            "Engine: 2.0 TSI — EA888 Gen 3B",
            "Turbo: Factory IHI IS20 — Stage 2 Optimised",
            "Power Output: 380 BHP @ 6,200 RPM",
            "Torque: 480 NM @ 3,000 RPM",
            "0–100 km/h: 4.3 seconds",
            "100–200 km/h: 12.8 seconds",
            "Drivetrain: 4MOTION AWD — Haldex Gen V",
            "Transmission: 7-Speed DSG (DQ381) — TCU Tune",
            "Intake: High-Flow Cotton Panel Filter + Intake Pipe",
            "Exhaust: 3-inch Downpipe — 200-Cell Cat + Valved Catback",
          ],
        },
        {
          _key: "arteon-ext",
          tabName: "Exterior",
          specs: [
            "Paint Protection: XPEL Ultimate Plus PPF — Full Body",
            "Ceramic Coating: Ceramic Pro 9H — 3 Layers",
            "Paint Correction: Multi-Stage — Machine Polished",
            "Front Splitter: Gloss Black — OEM+ Integration",
            "Side Skirts: Gloss Black — Matched to Splitter",
            "Rear Diffuser: Gloss Black — Integrated Tips",
            "Wheels: 20-inch Lightweight Alloys — Custom Offset",
            "Suspension: Adjustable Coilovers — Lowered 30mm",
            "Window Tint: Ceramic Film — 20% All Around",
            "Chassis: Rear Anti-Roll Bar + Strut Tower Brace",
          ],
        },
        {
          _key: "arteon-int",
          tabName: "Interior",
          specs: [
            "Upholstery: Deep-Cleaned + Leather Conditioned",
            "Ceramic Protection: All Interior Surfaces — Ceramic Coated",
            "Dashboard: Restored + UV Protected",
            "Steering Wheel: Flat-Bottom — Nappa Leather Wrap",
            "Head Unit: Discover Pro — Apple CarPlay / Android Auto",
            "Ambient Lighting: 30-Colour System — Retained",
            "Pedals: Brushed Aluminium Sport Pedals",
            "Engine Bay: Detailed + Dressed to Show Standard",
          ],
        },
      ],
      storyBlocks: [
        {
          _key: "arteon-sb01",
          label: "The Vision",
          paragraphs: [
            "The Volkswagen Arteon arrived at Ultrashine Auto as an already striking fastback — all swooping lines and frameless doors. But beneath that grand touring silhouette sat an untapped 2.0 TSI begging to be unleashed.",
            "This Stage 2 build was never about making noise. It was about creating a 380-horsepower sleeper that could cross continents in silence and embarrass sports cars at the lights. Elegant aggression — that was the brief.",
          ],
          highlights: [
            "380-horsepower",
            "sleeper",
            "embarrass sports cars",
            "Elegant aggression",
          ],
        },
        {
          _key: "arteon-sb02",
          label: "Drivetrain",
          paragraphs: [
            "The EA888 Gen 3B is one of the most tuneable engines on the planet, and we exploited every ounce of that potential. A Stage 2 ECU remap unlocked 380 BHP and 480 NM of torque, fed through an upgraded 3-inch downpipe, high-flow intake, and revised intercooler setup.",
            "The 7-speed DSG was recalibrated with a TCU tune for faster, harder shifts under full load. VW's 4MOTION system puts every newton-metre to the tarmac — resulting in a 4.3-second sprint to 100 km/h, territory usually reserved for cars twice its price.",
          ],
          highlights: [
            "380 BHP",
            "480 NM",
            "4MOTION",
            "4.3-second",
            "twice its price",
          ],
        },
        {
          _key: "arteon-sb03",
          label: "Exterior",
          paragraphs: [
            "The exterior received Ultrashine's full treatment — a meticulous multi-stage paint correction brought the Arteon's deep metallic finish back to better-than-factory condition. Full-body XPEL Ultimate Plus PPF seals every panel against stone chips and road debris.",
            "Ceramic Pro 9H coating delivers a mirror-wet gloss that turns heads in any parking lot. Upgraded coilovers dropped the ride height 30mm, and 20-inch lightweight alloys fill the arches perfectly. Understated, but unmistakable.",
          ],
          highlights: [
            "XPEL Ultimate Plus",
            "Ceramic Pro 9H",
            "mirror-wet gloss",
            "Understated, but unmistakable",
          ],
        },
        {
          _key: "arteon-sb04",
          label: "The Ultrashine Touch",
          paragraphs: [
            "The interior was deep-cleaned, leather-conditioned, and finished with ceramic protection on every surface. The engine bay was detailed to show-car standard — because at Ultrashine, what is under the bonnet matters as much as what is on top of it.",
            "This is what happens when you take Volkswagen's most elegant design and give it the Ultrashine treatment — a grand tourer that looks like it belongs at a concours and drives like it escaped from a racetrack. The Arteon, redefined.",
          ],
          highlights: [
            "show-car standard",
            "concours",
            "escaped from a racetrack",
            "The Arteon, redefined",
          ],
        },
      ],
      dynoStats: [
        { _key: "arteon-d1", label: "Peak Horsepower", value: 380, unit: "BHP", stockValue: 280 },
        { _key: "arteon-d2", label: "Peak Torque", value: 480, unit: "NM", stockValue: 350 },
        { _key: "arteon-d3", label: "0–100 km/h", value: 4.3, unit: "s", stockValue: 5.6 },
        { _key: "arteon-d4", label: "100–200 km/h", value: 12.8, unit: "s", stockValue: 18.5 },
      ],
    })
    .commit();

  console.log("Arteon patched successfully!");

  // === SUBARU FORESTER ===
  const foresterId = "ae55dde5-8c0d-4559-a95b-d8277b923525";
  console.log("Patching Subaru Forester...");

  await client
    .patch(foresterId)
    .set({
      subtitle: "Subaru Forester XT — Stage 2 Rally-Bred Performer",
      nickname: "Lerato",
      nicknameTranslation: "Love",
      tag: "Completed",
      buildDuration: "6 months",
      buildHours: "800+",
      stats: {
        bhp: 330,
        torque: 430,
        zeroToHundred: 5.2,
        hundredToTwoHundred: 14.5,
      },
      story:
        "The Subaru Forester XT rolled into Ultrashine Auto looking like every other family SUV on the road — practical, capable, forgettable. What rolled out was a 330-horsepower rally-bred weapon disguised in a family-friendly body. This is the Forester that Subaru should have built from the factory.\n\nAt its core sits Subaru's FA20DIT — a 2.0-litre direct-injection turbocharged boxer engine that shares its DNA with the WRX. A Stage 2 ECU remap, performance downpipe, and upgraded intake transformed the power delivery from polite to ferocious. 330 BHP and 430 NM of torque flow through Subaru's legendary Symmetrical All-Wheel Drive, delivering traction in conditions that would leave rear-drive cars stranded.\n\nThe CVT was recalibrated for sharper response in Sport Sharp mode, holding revs longer and delivering power with urgency. Off the line, the Forester hits 100 km/h in 5.2 seconds — faster than most sports sedans and quick enough to shock anyone who underestimates it.\n\nUltrashine's protection package ensured the Forester's deep red paint would survive the adventures ahead. A full multi-stage paint correction revealed a depth of colour that the factory finish only hinted at. Full-body PPF shields every panel, while three layers of Ceramic Pro 9H keep it gleaming through dust, rain, and highway miles.\n\nThe interior received the same obsessive attention — leather conditioning, ceramic coating on every touchable surface, and a detailed engine bay that looks as good as it performs. The Forester XT is proof that practical and powerful are not mutually exclusive. This is the Ultrashine way — every vehicle leaves better than it arrived.",
      specTabs: [
        {
          _key: "forester-perf",
          tabName: "Performance",
          specs: [
            "Engine: 2.0L FA20DIT — Direct-Injection Turbo Boxer",
            "Turbo: Factory TD04 — Stage 2 Optimised",
            "Power Output: 330 BHP @ 5,600 RPM",
            "Torque: 430 NM @ 2,800 RPM",
            "0–100 km/h: 5.2 seconds",
            "100–200 km/h: 14.5 seconds",
            "Drivetrain: Symmetrical AWD — Active Torque Split",
            "Transmission: CVT (Lineartronic) — Sport Sharp Recalibrated",
            "Intake: Performance Cold Air Intake — Silicone Couplers",
            "Exhaust: 3-inch Downpipe — High-Flow Cat + Catback",
          ],
        },
        {
          _key: "forester-ext",
          tabName: "Exterior",
          specs: [
            "Paint Protection: Full-Body PPF — All Painted Surfaces",
            "Ceramic Coating: Ceramic Pro 9H — 3 Layers",
            "Paint Correction: Multi-Stage — Machine Polished",
            "Wheels: 18-inch Forged — Matte Gunmetal",
            "Suspension: Performance Springs — Lowered 25mm",
            "Brake Calipers: Painted — Subaru Blue",
            "Grille: Sport Mesh — Gloss Black Surround",
            "Window Tint: Ceramic Film — 20% All Around",
            "Roof Rails: Black Anodised — Retained for Utility",
            "Exhaust Tips: Brushed Stainless — Quad Tip",
          ],
        },
        {
          _key: "forester-int",
          tabName: "Interior",
          specs: [
            "Upholstery: Deep-Cleaned + Leather Conditioned",
            "Ceramic Protection: All Interior Surfaces — Ceramic Coated",
            "Dashboard: Restored + UV Protected",
            "Steering Wheel: Sport Grip — Leather Wrapped",
            "Head Unit: Upgraded — Apple CarPlay / Android Auto",
            "Floor Mats: Premium All-Weather — Custom Fit",
            "Pedals: Aluminium Sport Pedals",
            "Engine Bay: Detailed + Dressed to Show Standard",
          ],
        },
      ],
      storyBlocks: [
        {
          _key: "forester-sb01",
          label: "The Vision",
          paragraphs: [
            "The Subaru Forester XT rolled into Ultrashine Auto looking like every other family SUV on the road — practical, capable, forgettable. What rolled out was a 330-horsepower rally-bred weapon disguised in a family-friendly body.",
            "This is the Forester that Subaru should have built from the factory. The brief was simple: unlock the rally DNA hiding beneath the sensible exterior, without losing a single ounce of daily usability.",
          ],
          highlights: [
            "330-horsepower",
            "rally-bred weapon",
            "Subaru should have built",
            "rally DNA",
          ],
        },
        {
          _key: "forester-sb02",
          label: "Drivetrain",
          paragraphs: [
            "At its core sits Subaru's FA20DIT — a 2.0-litre direct-injection turbocharged boxer engine that shares its DNA with the WRX. A Stage 2 ECU remap, performance downpipe, and upgraded intake transformed the power delivery from polite to ferocious.",
            "330 BHP and 430 NM of torque flow through Subaru's legendary Symmetrical All-Wheel Drive. Off the line, the Forester hits 100 km/h in 5.2 seconds — faster than most sports sedans and quick enough to shock anyone who underestimates it.",
          ],
          highlights: [
            "330 BHP",
            "430 NM",
            "Symmetrical All-Wheel Drive",
            "5.2 seconds",
            "shock anyone",
          ],
        },
        {
          _key: "forester-sb03",
          label: "Exterior",
          paragraphs: [
            "Ultrashine's protection package ensured the Forester's deep red paint would survive the adventures ahead. A full multi-stage paint correction revealed a depth of colour that the factory finish only hinted at.",
            "Full-body PPF shields every panel, while three layers of Ceramic Pro 9H keep it gleaming through dust, rain, and highway miles. Lowered 25mm on performance springs, the stance is aggressive without sacrificing ground clearance where it matters.",
          ],
          highlights: [
            "full-body PPF",
            "Ceramic Pro 9H",
            "depth of colour",
            "aggressive without sacrificing",
          ],
        },
        {
          _key: "forester-sb04",
          label: "The Ultrashine Touch",
          paragraphs: [
            "The interior received the same obsessive attention — leather conditioning, ceramic coating on every touchable surface, and a detailed engine bay that looks as good as it performs.",
            "The Forester XT is proof that practical and powerful are not mutually exclusive. Every vehicle leaves Ultrashine better than it arrived — and this one left as something truly special. Lerato. Love.",
          ],
          highlights: [
            "obsessive attention",
            "practical and powerful",
            "truly special",
            "Lerato",
          ],
        },
      ],
      dynoStats: [
        { _key: "forester-d1", label: "Peak Horsepower", value: 330, unit: "BHP", stockValue: 250 },
        { _key: "forester-d2", label: "Peak Torque", value: 430, unit: "NM", stockValue: 350 },
        { _key: "forester-d3", label: "0–100 km/h", value: 5.2, unit: "s", stockValue: 7.5 },
        { _key: "forester-d4", label: "100–200 km/h", value: 14.5, unit: "s", stockValue: 22 },
      ],
    })
    .commit();

  console.log("Subaru Forester patched successfully!");
  console.log("Done! Both builds updated.");
}

patchBuilds().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});