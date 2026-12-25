import type { SiteContent, NewsEntry } from "../types";
import { reference } from "../reference";

/**
 * HARP DATASET — the only content shown by default.
 * The ONLY verified fact about HARP is its name. Everything else is a clearly marked placeholder:
 *   • text begins with "[TBD]"
 *   • numbers are `null` (rendered as "TBD")
 *   • emails / links are "" (rendered as inert "[TBD]" text)
 * Structural UI labels (Home, About, Submit …) are not business claims and are kept.
 * Replace values here (or add MDX in content/newsroom/harp/) as HARP supplies verified information.
 */
const t = (what: string) => `[TBD] ${what}`;
const n = (len: number) => Array.from({ length: len }, (_, i) => i + 1);

const slotImages = reference; // image SLOT ids are shared with the reference dataset (see Img: HARP mode never shows Precept images)

export const harp: SiteContent = {
  source: "harp",
  brand: { name: "HARP Robotics", wordmark: "HARP Robotics", menuLabel: "HARP Robotics", tagline: t("tagline"), url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000", legalLine: "© 2026 HARP Robotics. All rights reserved." },
  seo: {
    home: { title: "HARP Robotics — Custom robots that fly, drive and float.", description: "Transforming robots for surveillance, defence and inspection. HARP Robotics designs, builds and manufactures air, ground and water robots in-house, each one built around a single mission." },
    about: { title: "About — HARP Robotics", description: t("about page description") },
    capabilities: { title: "Products — HARP Robotics", description: t("products page description") },
    careers: { title: "Careers — HARP Robotics", description: t("careers page description") },
    contact: { title: "Contact — HARP Robotics", description: t("contact page description") },
    newsroom: { title: "Workshops — HARP Robotics", description: t("workshops description") },
    privacy: { title: "Privacy Policy — HARP Robotics", description: t("privacy page description") },
    notFound: { title: "Page Not Found — HARP Robotics", description: "The page you're looking for can't be found." },
  },
  nav: {
    links: slotImages.nav.links,
    socials: ["Instagram", "Facebook", "LinkedIn", "X"].map((label) => ({ label, href: "" })), // [TBD] — no verified profiles
    cta: { heading: "Ready to build with HARP Robotics?", button: "Start a Conversation" },
    newsletter: { label: "Newsletter", placeholder: "Your email", button: "Sign Up", success: "Thanks — you're on the list." },
  },
  home: {
    hero: {
      lines: ["HARP", "ROBOTICS"],
      kicker: "One-stop solution for custom robotics",
      headline: "Custom robots that fly, drive and float.",
      summary: "Transforming robots for surveillance, defence and inspection. HARP Robotics designs, builds and manufactures air, ground and water robots in-house, each one built around a single mission.",
      primaryCta: { label: "Explore", href: "/capabilities" },
      secondaryCta: { label: "Start a Project", href: "/contact?topic=general" },
      meta: [
        { label: "Made in:", value: "India" },
        { label: "Built for:", value: "Surveillance & Defence" },
        { label: "Designed and built:", value: "In-house" },
        { label: "Operating:", value: "Air, ground & water" },
      ],
    },
    about: { title: "About Us", columns: [{ heading: "What we are", body: ("HARP Robotics is building the next generation of hybrid robotics, exploring the intersection of aerial mobility, ground movement and intelligent engineering.") }, { heading: "Why it matters", body: ("We believe robotics should move beyond conventional boundaries. By bringing different modes of movement together, we aim to explore new possibilities in how machines interact with and navigate the world.") }], cta: { label: "Learn More", href: "/about" } },
    slider: [
      {
        title: "Products",
        body: "Next-generation hybrid robotics systems bridging aerial mobility, autonomous ground movement, and industrial precision.",
        href: "/capabilities",
        ctaLabel: "Explore Products",
        secondaryCta: { label: "Request Specs", href: "/contact?topic=products" },
        assetId: "news-products",
        src: "/assets/harp/homepage/proudct.png",
      },
      {
        title: "Workshops",
        body: "Hands-on technical programs in robotics engineering, hybrid locomotion, and rapid fabrication for teams and institutions.",
        href: "/newsroom/filters/completed",
        ctaLabel: "Explore Workshops",
        secondaryCta: { label: "Register Interest", href: "/contact?topic=workshop" },
        assetId: "news-workshops",
      },
      {
        title: "3D Printing",
        body: "Industrial-grade rapid prototyping and custom additive manufacturing tailored for functional aerospace and robotics hardware.",
        href: "/contact?topic=3d-printing",
        ctaLabel: "Enquire 3D Printing",
        secondaryCta: { label: "View Products", href: "/capabilities" },
        assetId: "news-3d-printing",
        videoSrc: "/assets/harp/homepage/Card-03_3D-Printing.mp4",
      },
    ],
    industries: n(5).map((i) => ({ title: t(`Industry ${i}`), body: t(`Industry ${i} description`), assetId: slotImages.home.industries[i - 1]!.assetId, placeholder: true })),
    process: { label: "Process steps", steps: n(5).map((i) => ({ title: t(`Step ${i}`), body: t(`Step ${i} description`) })) },
    stats: {
      eyebrow: "stats",
      title: "By the Numbers",
      items: [
        {
          tag: "MODELS",
          value: 4,
          label: "Robots",
          body: "BiMorph BM-30T, BM-40S, BM-10T, and TriMorph TM-10T platforms.",
        },
        {
          tag: "MODES",
          value: 3,
          label: "(air, ground, water)",
          body: "Hybrid locomotion across aerial flight, ground drive, and water operation.",
        },
        {
          tag: "PAYLOAD",
          value: 3.5,
          decimals: 1,
          prefix: "up to",
          suffix: " kg",
          label: "Mission payload capacity",
          body: "Modular payload capacity up to 3.5 kg across transforming platforms.",
        },
        {
          tag: "PATENT",
          value: 1,
          label: "Filed and published",
          body: "BiMorph transforming platform patent filed and published.",
        },
      ],
    },
    testimonials: n(4).map((i) => ({ company: t(`Client ${i}`), quote: t("Testimonial — requires client approval"), placeholder: true })),
    clients: { label: "Clients", names: n(6).map((i) => `[TBD] Client logo ${i}`) },
    newsroom: { eyebrow: "Recent Workshops", title: "Workshops" },
  },
  about: {
    header: {
      eyebrow: "Rooted in India.",
      title: "About HARP ROBOTICS",
      body: "Built in India — robots that fly, drive and float.",
      heroSrc: "/assets/harp/about/About-main_Yuva-Pitch-Tank-award.jpg",
      heroAlt: "HARP Robotics team receiving First Prize at Yuva Pitch Tank, UPITS 2026",
      story: {
        heading: "One engineering stack across air, ground, and water",
        paragraphs: [
          "HARP Robotics designs, builds and manufactures air, ground and water robots from one in-house engineering stack. Each robot is built around a single mission.",
          "Surveillance, defence and rescue teams often work where the terrain changes halfway through a mission. A ground robot gets blocked, and a drone cannot stay in the air for long. Teams end up carrying two machines. BiMorph drives and flies in one body, and TriMorph adds water.",
          "Our focus is surveillance: robots that can reach a position, watch day or night, and move again. We design, 3D print, assemble and test them in India. The patent for the BiMorph platform has been filed and published.",
        ],
      },
    },
    timeline: {
      title: "Our Timeline",
      items: [
        {
          year: "November 2025",
          body: "First BiMorph prototype, BM-10T, assembled.",
          assetId: "timeline-2017",
          src: "/assets/harp/about/timeline/1_Nov-2025_first-BM-10T-prototype.jpg",
          media: [
            {
              label: "Assembly Photo",
              kind: "image",
              src: "/assets/harp/about/timeline/1_Nov-2025_first-BM-10T-prototype.jpg",
              alt: "First BiMorph prototype BM-10T assembled in November 2025",
            },
          ],
        },
        {
          year: "February 2026",
          body: "Custom linear actuator developed through several versions.",
          assetId: "timeline-2020",
          src: "/assets/harp/about/timeline/2_Feb-2026_linear-actuator-versions.jpg",
          media: [
            {
              label: "Actuator Versions",
              kind: "image",
              src: "/assets/harp/about/timeline/2_Feb-2026_linear-actuator-versions.jpg",
              alt: "Iterations of custom 3D printed linear actuators developed in-house",
            },
          ],
        },
        {
          year: "February 2026",
          body: "BM-10T transforms between rover and flight positions, and is shown at AI Summit 2026.",
          assetId: "timeline-2022",
          src: "/assets/harp/about/timeline/3_Feb-2026_AI-Summit.jpg",
          media: [
            {
              label: "AI Summit 2026",
              kind: "image",
              src: "/assets/harp/about/timeline/3_Feb-2026_AI-Summit.jpg",
              alt: "HARP Robotics showcasing BM-10T at AI Summit 2026",
            },
            {
              label: "Transforming Video",
              kind: "video",
              src: "/assets/harp/about/timeline/3_Feb-2026_BM-10T-transforming.mp4",
              poster: "/assets/harp/about/timeline/3_Feb-2026_BM-10T-transforming_poster.jpg",
              alt: "BM-10T transforming between rover and flight positions",
            },
          ],
        },
        {
          year: "April 2026",
          body: "BM-10T with track belts driven outdoors.",
          assetId: "timeline-2024",
          src: "/assets/harp/about/timeline/4_Apr-2026_BM-10T-outdoors_poster.jpg",
          media: [
            {
              label: "Outdoor Drive Video",
              kind: "video",
              src: "/assets/harp/about/timeline/4_Apr-2026_BM-10T-outdoors.mp4",
              poster: "/assets/harp/about/timeline/4_Apr-2026_BM-10T-outdoors_poster.jpg",
              alt: "BM-10T with track belts driven outdoors",
            },
          ],
        },
        {
          year: "May 2026",
          body: "New transformation mechanism built and tested on a black and red prototype.",
          assetId: "timeline-present",
          src: "/assets/harp/about/timeline/5_May-2026_prototype-assembly.jpg",
          media: [
            {
              label: "Prototype Assembly",
              kind: "image",
              src: "/assets/harp/about/timeline/5_May-2026_prototype-assembly.jpg",
              alt: "Black and red prototype assembly showing the updated transformation mechanism",
            },
            {
              label: "Transformation Test",
              kind: "video",
              src: "/assets/harp/about/timeline/5_May-2026_new-transformation-test.mp4",
              poster: "/assets/harp/about/timeline/5_May-2026_new-transformation-test_poster.jpg",
              alt: "New transformation mechanism bench test on the black and red prototype",
            },
            {
              label: "Ride Height Test",
              kind: "video",
              src: "/assets/harp/about/timeline/5_May-2026_ride-height-test.mp4",
              poster: "/assets/harp/about/timeline/5_May-2026_ride-height-test_poster.jpg",
              alt: "Ride height adjustment test on the black and red prototype",
            },
          ],
        },
        {
          year: "September 2026",
          body: "BM-30T shown at SEMICON India 2026.",
          assetId: "timeline-2017",
          src: "/assets/harp/about/timeline/6_Sep-2026_SEMICON-India.jpg",
          media: [
            {
              label: "SEMICON India 2026",
              kind: "image",
              src: "/assets/harp/about/timeline/6_Sep-2026_SEMICON-India.jpg",
              alt: "HARP Robotics exhibiting BM-30T at SEMICON India 2026",
            },
          ],
        },
        {
          year: "September 2026",
          body: "First prize of ₹1 lakh at Yuva Pitch Tank, Uttar Pradesh International Trade Show (UPITS) 2026.",
          assetId: "timeline-2020",
          src: "/assets/harp/about/timeline/7_Sep-2026_first-prize.jpg",
          media: [
            {
              label: "UPITS 2026 Award",
              kind: "image",
              src: "/assets/harp/about/timeline/7_Sep-2026_first-prize.jpg",
              alt: "HARP Robotics winning First Prize at Yuva Pitch Tank, UPITS 2026",
            },
          ],
        },
        {
          year: "Present",
          body: "BM-30T drives, transforms and flies. BiMorph patent filed and published. Next focus: the BM-40S surveillance model.",
          assetId: "timeline-present",
          src: "/assets/harp/about/timeline/8_Present_BM-30T-flying.jpg",
          media: [
            {
              label: "BM-30T Flight",
              kind: "image",
              src: "/assets/harp/about/timeline/8_Present_BM-30T-flying.jpg",
              alt: "BiMorph BM-30T flying outdoors",
            },
          ],
        },
      ],
    },
    leadership: {
      eyebrow: "Team",
      title: "Our Leadership",
      people: [
        {
          name: "Piyush Kumar",
          role: "Co-founder",
          bio: "Full-time Doctor of Philosophy (PhD) scholar in Mechanical and Automation Engineering, Amity University.",
          initials: "PK",
          assetId: slotImages.about.leadership.people[0]!.assetId,
        },
        {
          name: "Riya Jain",
          role: "Co-founder",
          bio: "Master of Technology (M.Tech) in Defence Technology, Amity Institute of Defence Technology.",
          initials: "RJ",
          assetId: slotImages.about.leadership.people[1]!.assetId,
        },
        {
          name: "Prof. (Dr.) Ashwani Kumar Dubey",
          role: "Co-founder",
          bio: "Professor, Amity University Uttar Pradesh.",
          initials: "AD",
          assetId: slotImages.about.leadership.people[2]!.assetId,
        },
      ],
    },
    locations: { eyebrow: "Our Locations", locations: slotImages.about.locations.locations.map((l) => ({ city: t("City"), country: t("Country"), email: "", assetId: l.assetId })) },
    contact: {
      eyebrow: "Contact",
      title: "Contact",
      body: "Have a mission in mind? Surveillance, defence, rescue or inspection: tell us what your robot needs to do.",
      channels: [
        { label: "General", email: "harprobotics@gmail.com" },
        { label: "Media", email: "harprobotics@gmail.com" },
        { label: "Investor Relations", email: "harprobotics@gmail.com" },
      ],
    },
  },
  capabilities: {
    intro: "", eyebrow: "", title: "Our Products",
    items: slotImages.capabilities.items.map((c, i) => {
      const overrides = [
        {
          tag: "Air and ground",
          title: "BiMorph BM-30T",
          shortDescription: "One robot that drives to the area, transforms and takes off.",
          src: "/assets/harp/products/BM-30T_photo_low-angle.jpg",
          mediaTone: "dark" as const,
          mediaFit: "cover" as const,
        },
        {
          tag: "Surveillance, air and ground",
          title: "BiMorph BM-40S",
          shortDescription:
            "The surveillance model: thermal, day and night vision on a robot that drives and flies.",
          src: "/assets/harp/products/BM-40S_render_flight-mode.jpg",
          mediaTone: "light" as const,
          mediaFit: "contain" as const,
        },
        {
          tag: "Air, ground and water",
          title: "TriMorph TM-10T",
          shortDescription: "One robot for air, ground and water.",
          src: "/assets/harp/products/TM-10T_render_flight-mode.png",
          mediaTone: "light" as const,
          mediaFit: "contain" as const,
        },
        {
          tag: "Air and ground",
          title: "BiMorph BM-10T",
          shortDescription: "The first BiMorph, with a track-belt drive for the ground.",
          src: "/assets/harp/products/BM-10T_render_drive-mode.jpg",
          mediaTone: "light" as const,
          mediaFit: "contain" as const,
        },
      ];
      const o = overrides[i];
      return o ? { ...c, ...o } : { ...c, tag: "", title: t(`Capability ${i + 1}`) };
    }),
    industries: { eyebrow: t("list heading"), title: "Industries", body: t("industries introduction"), list: n(6).map((i) => ({ name: t(`Industry ${i}`), items: [t("Application"), t("Application"), t("Application")] })) },
  },
  capabilityDetails: {
    ...Object.fromEntries(slotImages.capabilities.items.map((c, i) => [c.slug!, {
      title: t(`Capability ${i + 1}`), status: "placeholder" as const, intro: "", overview: "", heading: "", services: [], systemsLabel: "", systems: [],
    }])),
    "robotic-assembly": {
      title: "BiMorph BM-30T",
      status: "published" as const,
      intro: "One robot that drives to the area, transforms and takes off.",
      overview:
        "BM-30T changes from rover to drone in one body. It can move along the ground and take to the air when the route is blocked or a higher view is needed. The wheels tilt flat and become the rotor guards. It has been run on grass and indoor floors.",
      heading: "Built for hybrid ground and aerial missions",
      availability: "Prototype · Contact us for availability",
      patentNotice: "Patent filed and published",
      ctaLabel: "Request a quote",
      services: [
        {
          title: "Rover mode",
          body: "Drives across grass and indoor floors to cover ground efficiently before takeoff.",
        },
        {
          title: "Flight mode",
          body: "Wheels tilt flat and lock in as protective rotor guards for aerial flight.",
        },
        {
          title: "Transformation from the handheld controller",
          body: "Dedicated transformation switch converts between rover and flight modes on command.",
        },
        {
          title: "Thicker tyres with rubberised grip",
          body: "Signature reinforced tyres with rubberised grip for confident surface traction.",
        },
        {
          title: "Payload capacity for mission equipment",
          body: "Supports up to 2 kg of mission hardware, optics, or tactical sensing payloads.",
        },
        {
          title: "Emergency stop separate from the main link",
          body: "Independent 433 MHz hardware kill-switch operates even if the main control link fails.",
        },
      ],
      specs: [
        { label: "Weight", value: "4.8 kg" },
        { label: "Payload", value: "2 kg" },
        { label: "Motor", value: "3115, 900 KV" },
        { label: "Battery", value: "6S, 5200 mAh" },
        { label: "Signature feature", value: "Thicker tyres with rubberised grip" },
      ],
      applications: [
        "Surveillance and perimeter patrol",
        "Defence reconnaissance",
        "Search and rescue",
        "Industrial inspection",
      ],
      systemsLabel: "Dual-mode architecture & fail-safe control",
      systems: [
        {
          title: "BiMorph transforming chassis",
          body: "Single integrated air-and-ground frame where drive wheels convert directly into rotor guards.",
        },
        {
          title: "Propulsion & battery pack",
          body: "3115 900 KV motors powered by a 6S 5200 mAh battery pack carrying up to 2 kg payload.",
        },
        {
          title: "ESP-NOW wireless link",
          body: "Low-latency control link between handheld controller and robot with continuous link-loss monitoring.",
        },
        {
          title: "433 MHz hardware kill-switch",
          body: "Separate RF emergency stop circuit engineered to cut power independently of software state.",
        },
      ],
      sequence: {
        eyebrow: "Field Sequence",
        title: "One robot, two modes",
        subtitle:
          "Frames from real field footage of the BM-30T changing from rover drive to aerial flight.",
        steps: [
          {
            step: "01",
            title: "Drives",
            caption: "Ground traversal in rover configuration on grass.",
            src: "/assets/harp/products/BM-30T_field_1_drives.jpg",
            alt: "BiMorph BM-30T driving across grass in rover mode",
          },
          {
            step: "02",
            title: "Transforms",
            caption: "Wheels pivot flat on command from the handheld controller.",
            src: "/assets/harp/products/BM-30T_field_2_transforms.jpg",
            alt: "BiMorph BM-30T transforming between rover mode and flight mode",
          },
          {
            step: "03",
            title: "Ready to fly",
            caption: "Wheels locked horizontally as protective rotor guards.",
            src: "/assets/harp/products/BM-30T_field_3_ready-to-fly.jpg",
            alt: "BiMorph BM-30T in ready-to-fly configuration with wheels flat",
          },
          {
            step: "04",
            title: "Flies",
            caption: "Airborne climb when routes are blocked or elevation is needed.",
            src: "/assets/harp/products/BM-30T_field_4_flies.jpg",
            alt: "BiMorph BM-30T flying outdoors in flight mode",
          },
        ],
      },
      gallery: [
        {
          label: "BM-30T — Rover Mode (Field Photo)",
          kind: "photo",
          mode: "Rover Mode",
          src: "/assets/harp/products/BM-30T_photo_drive-mode.jpg",
          alt: "BiMorph BM-30T prototype photographed in rover drive configuration",
        },
        {
          label: "BM-30T — Flight Mode (Field Photo)",
          kind: "photo",
          mode: "Flight Mode",
          src: "/assets/harp/products/BM-30T_photo_flight-mode.jpg",
          alt: "BiMorph BM-30T prototype photographed in aerial flight configuration",
        },
        {
          label: "BM-30T — Rover Mode (CAD Render)",
          kind: "render",
          mode: "Rover Mode",
          src: "/assets/harp/products/BM-30T_render_drive-mode.png",
          alt: "BiMorph BM-30T 3D CAD render in rover drive mode",
        },
        {
          label: "BM-30T — Flight Mode (CAD Render)",
          kind: "render",
          mode: "Flight Mode",
          src: "/assets/harp/products/BM-30T_render_flight-mode.png",
          alt: "BiMorph BM-30T 3D CAD render in flight mode",
        },
      ],
    },
    "automated-inspection": {
      title: "BiMorph BM-40S",
      status: "published" as const,
      intro:
        "The surveillance model: thermal, day and night vision on a robot that drives and flies.",
      overview:
        "BM-40S is designed for surveillance. It combines thermal and day/night cameras with a depth camera and on-board detection, so an operator can watch an area in daylight or darkness. It can observe from the ground, then transform and continue from the air.",
      heading: "Surveillance across daylight, darkness, and terrain",
      availability: "In development · Contact us for details",
      patentNotice: "BiMorph platform patent filed and published",
      ctaLabel: "Request a quote",
      services: [
        {
          title: "Thermal vision",
          body: "Thermal imaging sensor for low-visibility observation, night patrol, and heat-signature detection.",
        },
        {
          title: "Day and night vision",
          body: "Dual-condition optical imaging built for continuous surveillance across changing light.",
        },
        {
          title: "Light Detection and Ranging (LiDAR) depth camera",
          body: "Spatial depth sensing for obstacle awareness, terrain mapping, and close inspection.",
        },
        {
          title: "Artificial Intelligence (AI) edge detection",
          body: "On-board AI inference processed directly on the robot without external cloud dependency.",
        },
        {
          title: "Rover and flight modes",
          body: "Observes discreetly from the ground, then transforms and continues surveillance from the air.",
        },
        {
          title: "Emergency stop separate from the main link",
          body: "Independent 433 MHz hardware kill-switch operates even if the main control link fails.",
        },
      ],
      specs: [
        { label: "Weight", value: "6 kg" },
        { label: "Payload", value: "3.5 kg" },
        { label: "Motor", value: "3120, 1000 KV" },
        { label: "Battery", value: "6S, 6200 mAh" },
        {
          label: "Signature feature",
          value: "Thermal & day/night vision, LiDAR depth camera, AI edge detection",
        },
      ],
      applications: [
        "Border and perimeter surveillance",
        "Day and night security patrol",
        "Defence reconnaissance",
        "Search and rescue in low light",
      ],
      systemsLabel: "Surveillance payload & dual-mode platform",
      systems: [
        {
          title: "Multi-spectral vision suite",
          body: "Integrates thermal vision with day and night cameras for 24-hour reconnaissance.",
        },
        {
          title: "LiDAR & on-board AI compute",
          body: "Pairs a LiDAR depth camera with edge AI detection processed directly on the robot.",
        },
        {
          title: "Heavy-lift propulsion & power",
          body: "3120 1000 KV motors and a 6S 6200 mAh battery pack engineered for up to 3.5 kg payload.",
        },
        {
          title: "Dual-link fail-safe control",
          body: "Low-latency ESP-NOW wireless link paired with a separate 433 MHz RF hardware kill-switch.",
        },
      ],
      gallery: [
        {
          label: "BM-40S — Flight Mode (CAD Render)",
          kind: "render",
          mode: "Flight Mode",
          src: "/assets/harp/products/BM-40S_render_flight-mode.jpg",
          alt: "BiMorph BM-40S 3D CAD render in flight mode",
        },
        {
          label: "BM-40S — Rover Mode (CAD Render)",
          kind: "render",
          mode: "Rover Mode",
          src: "/assets/harp/products/BM-40S_render_drive-mode.png",
          alt: "BiMorph BM-40S 3D CAD render in rover drive mode",
        },
      ],
    },
    "precision-machining": {
      title: "TriMorph TM-10T",
      status: "published" as const,
      intro: "One robot for air, ground and water.",
      overview:
        "TM-10T adds inflatable floats to the transforming platform, so the same robot can drive, fly and operate on water. It suits areas where land and water meet.",
      heading: "Amphibious mobility across land, water, and air",
      availability: "Prototype · Contact us for availability",
      ctaLabel: "Request a quote",
      services: [
        {
          title: "Rover mode",
          body: "Traverses solid terrain, banks, and shorelines on four ground-drive wheels.",
        },
        {
          title: "Flight mode",
          body: "Tilts wheels into horizontal rotor configuration for aerial lift and obstacle clearance.",
        },
        {
          title: "Water operation on inflatable floats",
          body: "Integrated inflatable floats provide buoyancy for stable operations across water surfaces.",
        },
        {
          title: "Emergency stop separate from the main link",
          body: "Independent 433 MHz hardware kill-switch operates separately from the primary control link.",
        },
      ],
      specs: [
        { label: "Weight", value: "6.5 kg" },
        { label: "Payload", value: "2 kg" },
        { label: "Motor", value: "3115, 900 KV" },
        { label: "Battery", value: "6S, 3300 mAh" },
        { label: "Signature feature", value: "Inflatable floats for water operations" },
      ],
      applications: [
        "Coastal and riverside surveillance",
        "Flood response",
        "Inspection near water",
      ],
      systemsLabel: "Tri-mode chassis & water buoyancy system",
      systems: [
        {
          title: "TriMorph transforming platform",
          body: "Transitions one airframe between ground rover drive, water floatation, and aerial flight.",
        },
        {
          title: "Inflatable float assembly",
          body: "Under-chassis twin inflatable floats engineered for shoreline entry and surface operations.",
        },
        {
          title: "Propulsion & battery pack",
          body: "3115 900 KV motors powered by a 6S 3300 mAh pack supporting 2 kg mission payload.",
        },
        {
          title: "Dual-link fail-safe control",
          body: "ESP-NOW main wireless link with continuous safety loop and separate 433 MHz RF emergency stop.",
        },
      ],
      gallery: [
        {
          label: "TM-10T — Flight Mode (CAD Render)",
          kind: "render",
          mode: "Flight Mode",
          src: "/assets/harp/products/TM-10T_render_flight-mode.png",
          alt: "TriMorph TM-10T 3D CAD render with inflatable floats in flight mode",
        },
        {
          label: "TM-10T — Rover Mode (CAD Render)",
          kind: "render",
          mode: "Rover Mode",
          src: "/assets/harp/products/TM-10T_render_drive-mode.png",
          alt: "TriMorph TM-10T 3D CAD render with inflatable floats in rover mode",
        },
      ],
    },
    "system-integration": {
      title: "BiMorph BM-10T",
      status: "published" as const,
      intro: "The first BiMorph, with a track-belt drive for the ground.",
      overview:
        "BM-10T is the platform that proved the BiMorph idea. A track belt runs around each pair of wheels for grip on the ground, and the wheels lift to become the flight frame.",
      heading: "Track-belt ground grip meets transforming flight",
      availability: "Prototype · Contact us for availability",
      patentNotice: "BiMorph platform patent filed and published",
      ctaLabel: "Request a quote",
      services: [
        {
          title: "Rover mode",
          body: "Foundational ground-drive platform validating hybrid rover mobility.",
        },
        {
          title: "Flight mode",
          body: "Wheels lift and align into a horizontal multi-rotor frame for aerial flight.",
        },
        {
          title: "Track-belt ground drive",
          body: "Continuous track belt wraps around each wheel pair for higher traction on rough terrain.",
        },
        {
          title: "Emergency stop separate from the main link",
          body: "Independent 433 MHz RF hardware kill-switch operates separately from the main link.",
        },
      ],
      specs: [
        { label: "Weight", value: "4.5 kg" },
        { label: "Payload", value: "2 kg" },
        { label: "Motor", value: "3115, 900 KV" },
        { label: "Battery", value: "6S, 3300 mAh" },
        { label: "Signature feature", value: "Track-belt ground drive" },
      ],
      applications: [
        "Ground surveillance",
        "Inspection",
        "Research and demonstrations",
      ],
      systemsLabel: "Tracked rover & transforming flight architecture",
      systems: [
        {
          title: "Track-belt wheel pair assembly",
          body: "Dedicated track belts wrapping each side's wheel pair for continuous ground grip.",
        },
        {
          title: "Transforming flight frame",
          body: "Wheel-arm mechanism lifts from tracked drive into the horizontal multi-rotor frame.",
        },
        {
          title: "Propulsion & battery pack",
          body: "3115 900 KV motors powered by a 6S 3300 mAh battery carrying up to 2 kg payload.",
        },
        {
          title: "Dual-link fail-safe control",
          body: "ESP-NOW low-latency control link backed by an independent 433 MHz hardware kill-switch.",
        },
      ],
      gallery: [
        {
          label: "BM-10T — Rover Mode (CAD Render)",
          kind: "render",
          mode: "Rover Mode",
          src: "/assets/harp/products/BM-10T_render_drive-mode.jpg",
          alt: "BiMorph BM-10T 3D CAD render showing track-belt ground drive",
        },
        {
          label: "BM-10T — First Prototype Assembly (Nov 2025)",
          kind: "photo",
          mode: "Prototype",
          src: "/assets/harp/about/timeline/1_Nov-2025_first-BM-10T-prototype.jpg",
          alt: "First assembled BiMorph BM-10T prototype photographed in November 2025",
        },
      ],
    },
  },
  careers: {
    eyebrow: "Careers",
    title: "Build robots that go anywhere.",
    body: "We are a small team in India designing, printing and testing our own robots.",
    cta: "Write to Us",
    ctaHref: "/contact?topic=careers",
    statement:
      "We are not hiring right now. If you like building real hardware, write to us and tell us what you have made.",
    hiringOpen: false,
    values: n(4).map((i) => ({ index: `0${i}`, title: t(`Value ${i}`), body: t(`Value ${i} description`) })),
    gallery: [
      {
        src: "/assets/harp/careers/Gallery-1_team-demo.jpg",
        alt: "HARP Robotics team demonstrating transforming robot hardware",
      },
      {
        src: "/assets/harp/careers/Gallery-2_pitch-stage.jpg",
        alt: "HARP Robotics team presenting on the pitch stage",
      },
      {
        src: "/assets/harp/careers/Gallery-3_first-prize-at-Amity.jpg",
        alt: "HARP Robotics team winning first prize at Amity University",
      },
    ],
    teamLine: "One Team.",
    apply: "apply now",
    positionsTitle: "Open Positions",
    positionsCount: null,
    jobs: n(4).map((i) => ({ title: t(`Role ${i}`), meta: [t("Location"), t("Type")] as [string, string] })),
  },
  contact: {
    eyebrow: "Contact",
    title: "Contact",
    body: "Have a mission in mind? Surveillance, defence, rescue or inspection: tell us what your robot needs to do.",
    channels: [
      { label: "General", email: "harprobotics@gmail.com" },
      { label: "Investor Relations", email: "harprobotics@gmail.com" },
      { label: "Media", email: "harprobotics@gmail.com" },
    ],
    phones: [
      { label: "WhatsApp Enquiries", display: "+91 98911 55050", href: "https://wa.me/919891155050" },
      { label: "WhatsApp Enquiries", display: "+91 99952 28305", href: "https://wa.me/919995228305" },
    ],
    image: {
      src: "/assets/harp/products/BM-30T_photo_low-angle.jpg",
      alt: "BiMorph BM-30T hybrid rover-drone prototype",
    },
    form: {
      title: "Form",
      name: "Name",
      email: "Email",
      message: "Message",
      submit: "Send",
      success: "Thank you. We have received your message.",
      error: "Your message was not sent. Please try again or email us.",
    },
    hq: { label: "HQ", lines: ["Noida, India"] },
  },
  newsroom: {
    eyebrow: "Categories", title: "Workshops", categories: ["Completed", "Ongoing", "Upcoming"], latestLabel: "Recent Workshops",
    bodyPlaceholder: "This story has not been written yet. The page layout is in place; the article body is pending.",
    // Placeholder entries keep the 8 documented URLs. Real HARP stories: add MDX files to content/newsroom/harp/ (same slug overrides the placeholder).
    entries: reference.newsroom.entries.map((e, i): NewsEntry => {
      const titles = ["Products", "Workshops", "3D Printing"];
      const heroAssets = ["news-products", "news-workshops", "news-3d-printing"];
      return {
        slug: e.slug,
        title: titles[i] ?? t(`Story title ${i + 1}`),
        category: e.category,
        date: null,
        heroAssetId: heroAssets[i] ?? e.heroAssetId,
        status: "placeholder",
      };
    }),
  },
  privacy: { title: "Privacy Policy", status: "placeholder", updated: null, paragraphs: [t("Privacy policy — must be written / approved by HARP's legal counsel. Reference wording was deliberately NOT carried over.")] },
  notFound: reference.notFound,
};
