export interface CategoryMetaItem {
  label: string;
  value: string;
}

export interface CategoryAction {
  label: string;
  href: string;
}

export type CategoryTheme = "obsidian-glass" | "slate-glass" | "stone-glass";

export interface HomeCategoryItem {
  id: string;
  index: string;
  title: string;
  description: string;
  cta: CategoryAction;
  secondaryCta: CategoryAction;
  imageSrc: string;
  imageAlt: string;
  imagePositionClass?: string;
  videoSrc?: string;
  meta: [CategoryMetaItem, CategoryMetaItem];
  tagsLabel: string;
  tags: string[];
  theme: CategoryTheme;
  gridPlacementClass: string;
}

export const HOME_CATEGORIES: HomeCategoryItem[] = [
  {
    id: "products",
    index: "01",
    title: "Products",
    description:
      "Hybrid robotics systems bridging aerial flight, ground drive, and water operation from one in-house engineering stack.",
    cta: { label: "Explore Products", href: "/capabilities" },
    secondaryCta: { label: "Request Specs", href: "/contact?topic=products" },
    imageSrc: "/assets/harp/homepage/proudct.png",
    imageAlt: "BiMorph BM-30T prototype rover photographed on the lab floor",
    imagePositionClass: "object-[50%_58%]",
    meta: [
      { label: "Modes", value: "Air, Ground & Water" },
      { label: "Control", value: "ESP-NOW & 433 MHz" },
    ],
    tagsLabel: "Capabilities",
    tags: ["BiMorph", "TriMorph", "Thermal & LiDAR", "Edge AI"],
    theme: "obsidian-glass",
    gridPlacementClass: "lg:row-start-1 lg:col-start-1 lg:col-span-9",
  },
  {
    id: "workshops",
    index: "02",
    title: "Workshops",
    description:
      "Hands-on technical programs in robotics engineering, hybrid locomotion, and rapid fabrication for teams and institutions.",
    cta: { label: "View Programs", href: "/newsroom/filters/completed" },
    secondaryCta: { label: "Register Interest", href: "/contact?topic=workshop" },
    imageSrc: "/assets/harp/Workshops.webp",
    imageAlt: "HARP Robotics technical workshop bench with aerial rover prototype",
    imagePositionClass: "object-right",
    meta: [
      { label: "Audience", value: "Teams & Institutions" },
      { label: "Tracks", value: "Completed & Upcoming" },
    ],
    tagsLabel: "Topics",
    tags: ["Robotics", "Hybrid Motion", "Fabrication", "Testing"],
    theme: "slate-glass",
    gridPlacementClass: "lg:row-start-2 lg:col-start-4 lg:col-span-9",
  },
  {
    id: "3d-printing",
    index: "03",
    title: "3D Printing",
    description:
      "Rapid prototyping and custom additive manufacturing tailored for functional aerospace and robotics hardware.",
    cta: { label: "Enquire 3D Printing", href: "/contact?topic=3d-printing" },
    secondaryCta: { label: "View Products", href: "/capabilities" },
    imageSrc: "/assets/harp/3D_Printing_Services.webp",
    imageAlt: "Enclosed industrial 3D printer producing custom robotics brackets",
    imagePositionClass: "object-right",
    videoSrc: "/assets/harp/homepage/Card-03_3D-Printing.mp4",
    meta: [
      { label: "Focus", value: "Rapid Prototyping" },
      { label: "Built In", value: "Noida, India" },
    ],
    tagsLabel: "Applications",
    tags: ["Aerospace Parts", "Robotics Frames", "Custom Mounts", "Prototyping"],
    theme: "stone-glass",
    gridPlacementClass: "lg:row-start-3 lg:col-start-1 lg:col-span-9",
  },
];
