"use client";

import { artSVG } from "@/lib/art";
import { useUI } from "@/store/ui";

export function Art({ name }: { name: string }) {
  const theme = useUI((s) => s.theme);
  return <div className="h-full w-full" aria-hidden dangerouslySetInnerHTML={{ __html: artSVG(name, theme) }} />;
}