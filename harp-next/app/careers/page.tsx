import { getContent, isTbd } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PreFooterCta } from "@/components/layout/PreFooterCta";
import { ScrollStatement } from "@/components/sections/careers/ScrollStatement";
import {
  CareersHeader,
  Values,
  GalleryTicker,
  Positions,
} from "@/components/sections/careers/CareersSections";

export const metadata = pageMetadata("careers", "/careers");

export default function CareersPage() {
  const c = getContent();
  const k = c.careers;
  const hasVerifiedValues = k.values.some((v) => !isTbd(v.title));
  const showPositions = k.hiringOpen ?? true;

  return (
    <>
      <CareersHeader c={k} />
      <ScrollStatement text={k.statement} gallery={k.gallery} />
      {hasVerifiedValues && <Values c={k} />}
      <GalleryTicker line={k.teamLine} gallery={k.gallery} />
      {/* Open Positions hidden while HARP is not actively hiring (k.hiringOpen === false): */}
      {showPositions && <Positions c={k} />}
      <PreFooterCta
        eyebrow="Hardware & Engineering"
        heading="Building real hardware? Tell us what you have made."
        button="Write to Us"
        href="/contact?topic=careers"
      />
    </>
  );
}
