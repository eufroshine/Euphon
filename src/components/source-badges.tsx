import type { Source } from "@/types/track";

const META: Record<Source, { label: string; dot: string }> = {
  audius: { label: "Audius", dot: "bg-sage" },
  jamendo: { label: "Jamendo", dot: "bg-warmgray" },
  euphon: { label: "EUPHON", dot: "bg-ivory" },
  openverse: { label: "Openverse", dot: "bg-warmgray/45" },
  archive: { label: "Archive", dot: "bg-sage/60" },
};

export function SourceBadges({ sources }: { sources: Source[] }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1">
      {sources.map((s) => (
        <span
          key={s}
          className="inline-flex items-center gap-1 rounded-full border bd px-2 py-0.5 font-mono text-[9.5px] leading-none text-warmgray"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${META[s].dot}`} />
          {META[s].label}
        </span>
      ))}
    </span>
  );
}