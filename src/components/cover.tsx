import { Music2 } from "lucide-react";

export function Cover({ src }: { src: string | null }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-raised text-muted">
      <Music2 size={18} />
    </div>
  );
}
