import { Art } from "./art";
import { coverFor } from "@/lib/art";

export function Cover({ src, seed = "" }: { src: string | null; seed?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
  ) : (
    <Art name={coverFor(seed)} />
  );
}