"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Close } from "@/components/ui/Icons";
import type { Capability } from "@/content/types";
import { resolveMedia } from "@/lib/assets";
import type { CapabilityDetailEntry } from "./SpecQuickViewDialog";

const DIALOG_EASE = [0.23, 1, 0.32, 1] as const;

function readSpecValue(
  detail: CapabilityDetailEntry | undefined,
  keyword: string,
): string | null {
  const match = detail?.specs?.find((s) =>
    s.label.toLowerCase().includes(keyword.toLowerCase()),
  );
  return match ? match.value : null;
}

/**
 * Side-by-side System Comparison Matrix Dialog:
 * Pulls verified domain tags, availability, payload specs, and capability counts without inventing data.
 */
export function SystemCompareDialog({
  open,
  items,
  details,
  reducedMotion,
  onClose,
  onInspectItem,
}: {
  open: boolean;
  items: Capability[];
  details?: Record<string, CapabilityDetailEntry>;
  reducedMotion: boolean;
  onClose: () => void;
  onInspectItem: (index: number) => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => closeBtnRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="vg-compare-matrix"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vg-compare-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.25, ease: DIALOG_EASE }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm md:p-8"
        >
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "scale(0.96) translateY(8px)" }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, transform: "scale(1) translateY(0px)" }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "scale(0.97) translateY(4px)" }
            }
            transition={{ duration: reducedMotion ? 0.14 : 0.25, ease: DIALOG_EASE }}
            className="my-auto w-full max-w-[1040px] overflow-hidden rounded-sm border border-black/15 bg-paper text-ink shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 md:px-7">
              <div>
                <h2
                  id="vg-compare-title"
                  className="text-[19px] font-medium tracking-[-0.02em] text-ink"
                >
                  System Comparison Matrix
                </h2>
                <p className="mt-0.5 text-[13px] text-soft">
                  Side-by-side overview across {items.length} HARP platforms.
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 font-mono text-[11px] uppercase tracking-[0.06em] text-ink outline-none transition-opacity [@media(hover:hover)]:hover:opacity-65 focus-visible:ring-2 focus-visible:ring-focus"
              >
                Close <Close className="size-3.5" aria-hidden />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-line bg-surface/65">
                    <th
                      scope="col"
                      className="sticky left-0 z-10 w-[180px] bg-surface px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.06em] text-soft"
                    >
                      Attribute
                    </th>
                    {items.map((item, idx) => (
                      <th key={item.slug ?? item.index} scope="col" className="px-4 py-3.5 align-bottom">
                        <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-soft tabular-nums">
                          ({item.index})
                        </span>
                        <span className="mt-0.5 block text-[14px] font-medium text-ink">
                          {item.title}
                        </span>
                        <span className="sr-only">Column {idx + 1}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  <tr>
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-paper px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.05em] text-soft"
                    >
                      Domain
                    </th>
                    {items.map((item) => (
                      <td key={item.slug ?? item.index} className="px-4 py-3.5 text-ink">
                        {item.tag && item.tag !== "TBD" ? item.tag : "[TBD]"}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-surface/45">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-surface px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.05em] text-soft"
                    >
                      Availability
                    </th>
                    {items.map((item) => {
                      const detail = item.slug ? details?.[item.slug] : undefined;
                      return (
                        <td key={item.slug ?? item.index} className="px-4 py-3.5 font-mono text-[12px] text-ink">
                          {detail?.availability ??
                            (detail?.status === "published" ? "Published" : "Pending [TBD]")}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-paper px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.05em] text-soft tabular-nums"
                    >
                      Payload
                    </th>
                    {items.map((item) => {
                      const detail = item.slug ? details?.[item.slug] : undefined;
                      return (
                        <td key={item.slug ?? item.index} className="px-4 py-3.5 font-mono text-[12px] text-ink tabular-nums">
                          {readSpecValue(detail, "payload") ?? "On request"}
                        </td>
                      );
                    })}
                  </tr>
                  <tr className="bg-surface/45">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-surface px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.05em] text-soft tabular-nums"
                    >
                      Visual Asset
                    </th>
                    {items.map((item) => {
                      const hasSrc = Boolean(item.src ?? resolveMedia(item.assetId).src);
                      return (
                        <td key={item.slug ?? item.index} className="px-4 py-3.5 text-soft">
                          {hasSrc
                            ? item.mediaTone === "light"
                              ? "CAD Render"
                              : "Field Photo"
                            : "Schematic Specimen"}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-paper px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.05em] text-soft"
                    >
                      Actions
                    </th>
                    {items.map((item, idx) => (
                      <td key={item.slug ?? item.index} className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onInspectItem(idx);
                            }}
                            className="inline-flex min-h-[38px] items-center rounded-full border border-black/15 bg-surface px-3 font-mono text-[10px] uppercase tracking-[0.05em] text-ink transition-[background-color,border-color,color,transform] duration-[150ms] ease-[var(--ease-out)] active:scale-[0.97] [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-white focus-visible:ring-2 focus-visible:ring-focus"
                          >
                            Focus
                          </button>
                          <Link
                            href={`/capabilities/${item.slug}`}
                            className="inline-flex min-h-[38px] items-center gap-1 font-mono text-[10px] uppercase tracking-[0.05em] text-ink underline underline-offset-4 [@media(hover:hover)]:hover:opacity-65 focus-visible:ring-2 focus-visible:ring-focus"
                          >
                            Specs <ArrowUpRight className="size-3" aria-hidden />
                          </Link>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
