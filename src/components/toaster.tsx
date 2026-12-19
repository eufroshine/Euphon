"use client";

import { useUI } from "@/store/ui";

export function Toaster() {
  const toasts = useUI((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed bottom-[88px] right-5 z-[150] flex flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className="flex items-center gap-2 rounded-full border bd-strong bg-forest px-4 py-2 text-xs font-medium text-ivory shadow-xl">
          <span className="h-1.5 w-1.5 rounded-full bg-sage" />
          {t.msg}
        </div>
      ))}
    </div>
  );
}