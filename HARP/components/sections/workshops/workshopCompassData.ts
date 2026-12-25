export interface WorkshopCompassStep {
  id: string;
  index: string;
  title: string;
  audience: string;
  body: string;
  highlights: string[];
  ctaLabel: string;
  ctaHref: string;
  imageSrc: string;
  imageAlt: string;
  imagePositionClass?: string;
}

export const WORKSHOP_COMPASS_STEPS: WorkshopCompassStep[] = [
  {
    id: "college",
    index: "01",
    title: "College",
    audience: "Universities & Labs",
    body: "Hands-on robotics engineering workshops built for university students and campus labs — covering hybrid locomotion, mechanical assembly, CAD-to-3D-print workflows, and field testing.",
    highlights: ["Hybrid Locomotion", "CAD & 3D Printing", "Field Testing"],
    ctaLabel: "Enquire College Workshop",
    ctaHref: "/contact?topic=custom-workshop&item=College%20Workshop",
    imageSrc: "/assets/harp/Workshops.webp",
    imageAlt: "HARP Robotics technical workbench prepared for university robotics workshops",
    imagePositionClass: "object-center",
  },
  {
    id: "school",
    index: "02",
    title: "School",
    audience: "K–12 & STEM Clubs",
    body: "Guided robotics and rapid fabrication sessions introducing school students to mechanical design, 3D printing, and how machines move across air and ground.",
    highlights: ["Foundations", "3D Prototyping", "Guided Builds"],
    ctaLabel: "Enquire School Workshop",
    ctaHref: "/contact?topic=custom-workshop&item=School%20Workshop",
    imageSrc: "/assets/harp/3D_Printing_Services.webp",
    imageAlt: "Industrial 3D printer producing custom polymer brackets for student STEM builds",
    imagePositionClass: "object-center",
  },
  {
    id: "professional",
    index: "03",
    title: "Professional",
    audience: "Teams & Industry",
    body: "Applied workshops for engineering teams covering hybrid platform integration, ESP-NOW wireless control, independent 433 MHz safety links, and field verification.",
    highlights: ["System Integration", "Control & Safety", "Field Verification"],
    ctaLabel: "Enquire Professional Workshop",
    ctaHref: "/contact?topic=custom-workshop&item=Professional%20Workshop",
    imageSrc: "/assets/harp/products/BM-30T_field_2_transforms.jpg",
    imageAlt: "BiMorph BM-30T hybrid rover-drone transforming during outdoor field operations",
    imagePositionClass: "object-center",
  },
];
