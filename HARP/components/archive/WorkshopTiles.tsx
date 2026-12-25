import { NewsCard } from "@/components/news/NewsCard";
import { WorkshopEmptyState } from "@/components/news/WorkshopEmptyState";
import { Reveal } from "@/components/ui/Reveal";
import type { NewsEntry } from "@/content/types";

/**
 * Archived backup of the workshop tiles grid formerly rendered in
 * `app/newsroom/filters/[category]/page.tsx` above `<WorkshopCompass />`.
 * The category filter tabs component remains preserved at
 * `components/news/WorkshopCategoryTabs.tsx`.
 */
export function ArchivedWorkshopTiles({
  label,
  entries,
}: {
  label: string;
  entries: NewsEntry[];
}) {
  return (
    <section className="container-x pb-14 md:pb-20" aria-live="polite">
      {entries.length === 0 ? (
        <WorkshopEmptyState label={label} />
      ) : (
        <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
          {entries.map((e, i) => (
            <li key={e.slug} className="h-full">
              <Reveal delay={(i % 3) * 0.08} className="h-full">
                <NewsCard
                  entry={e}
                  sizes="(min-width:1200px) 33vw, (min-width:640px) 50vw, 92vw"
                />
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
