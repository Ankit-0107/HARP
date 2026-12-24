"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Img } from "@/components/media/Img";
import {
  ContactForm,
  matchProductPreview,
  type ProductPreviewItem,
} from "@/components/sections/contact/ContactForm";
import { cn } from "@/lib/cn";

interface ContactGridProps {
  channelsSlot: React.ReactNode;
  formTitle: string;
  formLabels: {
    name: string;
    email: string;
    message: string;
    submit: string;
    success: string;
    error?: string;
  };
  defaultImage?: { src: string; alt: string };
  products: ProductPreviewItem[];
}

export function ContactGrid({
  channelsSlot,
  formTitle,
  formLabels,
  defaultImage,
  products,
}: ContactGridProps) {
  const searchParams = useSearchParams();
  const [dismissedItem, setDismissedItem] = useState(false);

  const matchedProduct = !dismissedItem
    ? matchProductPreview(searchParams.get("item"), products)
    : null;

  const showcaseSrc = matchedProduct?.src ?? defaultImage?.src;
  const showcaseAlt = matchedProduct?.title ?? defaultImage?.alt ?? "";
  const isContain = matchedProduct?.mediaFit === "contain";
  const isLightFrame = matchedProduct?.mediaTone === "light";

  return (
    <div className="grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-20">
      <div className="min-w-0">
        {channelsSlot}
        <div
          className={cn(
            "relative mt-6 aspect-[4/3] overflow-hidden rounded-sm",
            isLightFrame ? "border border-black/10 bg-white" : "bg-surface-2",
          )}
        >
          <Img
            assetId="capability-precision-machining"
            src={showcaseSrc}
            alt={showcaseAlt}
            sizes="(min-width:810px) 40vw, 90vw"
            className={isContain ? "object-contain p-4" : "object-cover"}
          />
          {matchedProduct && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-accent">
                Selected Product
              </p>
              <p className="mt-0.5 text-[16px] font-medium tracking-[-0.02em] text-white">
                {matchedProduct.title}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="min-w-0 rounded-sm bg-surface p-6 md:p-10">
        <h2 className="mb-6 text-[clamp(1.5rem,2.4vw,2rem)] font-light tracking-[-0.04em]">
          {formTitle}
        </h2>
        <ContactForm
          labels={formLabels}
          products={products}
          dismissedItem={dismissedItem}
          onClearProduct={() => setDismissedItem(true)}
        />
      </div>
    </div>
  );
}
