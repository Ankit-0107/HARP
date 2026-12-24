import Image from "next/image";
import { cn } from "@/lib/cn";

export const HARP_LOGO_SRC = {
  black: "/assets/harp/brand/HARP_logo_black.svg",
  white: "/assets/harp/brand/HARP_logo_white.svg",
} as const;

/** HARP Robotics SVG brand lockup: white variant for dark/blended surfaces, black variant for light surfaces. */
export function HarpLogo({
  variant = "black",
  alt = "HARP Robotics",
  className,
  priority = false,
}: {
  variant?: keyof typeof HARP_LOGO_SRC;
  alt?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={HARP_LOGO_SRC[variant]}
      alt={alt}
      width={1993}
      height={1468}
      priority={priority}
      unoptimized
      className={cn("block h-auto w-auto select-none object-contain", className)}
    />
  );
}
