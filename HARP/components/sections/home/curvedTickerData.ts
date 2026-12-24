export interface TickerSlideItem {
  id: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  focalY?: number; // 0 = top, 0.5 = center, 1 = bottom
}

export const HARP_TICKER_ITEMS: TickerSlideItem[] = [
  {
    id: "bm-30t-low-angle",
    title: "BiMorph BM-30T",
    caption: "Low-angle prototype stance",
    src: "/assets/harp/products/BM-30T_photo_low-angle.jpg",
    alt: "BiMorph BM-30T hybrid rover-drone prototype viewed from a low angle",
    focalY: 0.52,
  },
  {
    id: "bm-30t-transforms",
    title: "Mode Transformation",
    caption: "Wheels tilting into rotor plane",
    src: "/assets/harp/products/BM-30T_field_2_transforms.jpg",
    alt: "BiMorph BM-30T transforming between rover and flight configuration outdoors",
    focalY: 0.48,
  },
  {
    id: "bm-30t-flight",
    title: "Aerial Flight",
    caption: "BM-30T outdoor flight test",
    src: "/assets/harp/products/BM-30T_field_4_flies.jpg",
    alt: "BiMorph BM-30T flying outdoors during field testing",
    focalY: 0.42,
  },
  {
    id: "bm-30t-rotor-deck",
    title: "Flight Configuration",
    caption: "Overhead four-rotor geometry",
    src: "/assets/harp/products/BM-30T_photo_flight-mode.jpg",
    alt: "BiMorph BM-30T photographed from above in four-rotor flight configuration",
    focalY: 0.5,
  },
  {
    id: "yuva-pitch-tank",
    title: "Yuva Pitch Tank",
    caption: "First Prize · UPITS 2026",
    src: "/assets/harp/about/About-main_Yuva-Pitch-Tank-award.jpg",
    alt: "HARP Robotics team receiving First Prize at Yuva Pitch Tank, UPITS 2026",
    focalY: 0.35,
  },
  {
    id: "team-demo",
    title: "Hardware Demo",
    caption: "Live prototype briefing",
    src: "/assets/harp/careers/Gallery-1_team-demo.jpg",
    alt: "HARP Robotics team demonstrating transforming robot hardware",
    focalY: 0.38,
  },
  {
    id: "pitch-stage",
    title: "Stage Presentation",
    caption: "Hybrid mobility showcase",
    src: "/assets/harp/careers/Gallery-2_pitch-stage.jpg",
    alt: "HARP Robotics team presenting transforming robotics on stage",
    focalY: 0.35,
  },
  {
    id: "amity-first-prize",
    title: "Amity Recognition",
    caption: "First Prize award milestone",
    src: "/assets/harp/careers/Gallery-3_first-prize-at-Amity.jpg",
    alt: "HARP Robotics team winning first prize at Amity University",
    focalY: 0.35,
  },
];
