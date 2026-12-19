import type { Source } from "@/types/track";

const META: Record<Source, { label: string; dot: string }> = {
  audius: { label: "Audius", dot: "bg-accent" },
  jamendo: { label: "Jamendo", dot: "bg-emerald-400" },
  euphon: { label: "EUPHON", dot: "bg-amber-400" },
};

export function SourceBadges({ sources }: { sources: Source[] }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1">
      {sources.map((s) => (
        <span
          key={s}
          className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[10px] leading-none text-muted"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${META[s].dot}`} />
          {META[s].label}
        </span>
      ))}
    </span>
  );
}