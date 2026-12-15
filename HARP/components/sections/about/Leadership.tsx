import { Img } from "@/components/media/Img";
import { Plus } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { ScaleIn } from "@/components/ui/ScaleIn";
import { SplitText } from "@/components/ui/SplitText";
import type { SiteContent } from "@/content/types";
import { resolveMedia } from "@/lib/assets";
import { cn } from "@/lib/cn";

export function Leadership({ c }: { c: SiteContent["about"]["leadership"] }) {
  const isThree = c.people.length === 3;

  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="leadership-title">
      <p className="eyebrow mb-4">{c.eyebrow}</p>
      <h2 id="leadership-title" className="h-section mb-10 text-[clamp(2.5rem,4.6vw,4.5rem)]">
        <SplitText text={c.title} by="words" />
      </h2>
      <ul
        className={cn(
          "grid gap-3 md:gap-4",
          isThree ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4",
        )}
      >
        {c.people.map((p, i) => {
          const hasPhoto = Boolean(p.src ?? resolveMedia(p.assetId).src);
          return (
            <li key={`${p.name}-${i}`}>
              <Reveal delay={(i % 4) * 0.07} className="group flex h-full flex-col overflow-hidden rounded-sm border border-black/10 bg-surface">
                <div className="relative aspect-square overflow-hidden bg-surface-2">
                  {hasPhoto ? (
                    <div className="absolute inset-0 transition-transform duration-[900ms] ease-expo group-hover:[@media(hover:hover)]:scale-[1.05]">
                      <Img
                        src={p.src}
                        assetId={p.assetId}
                        alt={p.name}
                        sizes={isThree ? "(min-width:810px) 32vw, 94vw" : "(min-width:1200px) 24vw, 48vw"}
                      />
                    </div>
                  ) : (
                    <div
                      className="flex size-full flex-col justify-between p-5"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(135deg, rgba(0,0,0,0.04) 0 1px, transparent 1px 14px)",
                      }}
                    >
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-mute">
                        [{String(i + 1).padStart(2, "0")}] Portrait Pending
                      </span>
                      <span aria-hidden className="font-light tracking-[-0.06em] text-ink/25 text-[clamp(2.5rem,5vw,4.5rem)]">
                        {p.initials ?? p.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                      </span>
                    </div>
                  )}
                  <ScaleIn delay={0.35} className="absolute bottom-3 right-3 grid size-7 place-items-center rounded-sm bg-black/75 text-white">
                    <Plus className="size-3" />
                  </ScaleIn>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4 md:p-5">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-mute">
                      {p.role}
                    </p>
                    <h3 className="mt-1 text-[18px] font-medium tracking-[-0.02em] text-ink">
                      {p.name}
                    </h3>
                  </div>
                  {p.bio && (
                    <p className="mt-3 text-[13.5px] leading-[1.45] text-soft">
                      {p.bio}
                    </p>
                  )}
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
