"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/use-user";
import { useUI } from "@/store/ui";
import { Art } from "./art";

export function TopHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const qc = useQueryClient();
  const { data: user } = useUser();
  const { searchText, setSearchText, setLeftOpen, theme, toggleTheme } = useUI();
  const [menu, setMenu] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  function onSearch(v: string) {
    setSearchText(v);
    if (v.trim() && pathname !== "/search") router.push("/search");
  }

  async function signOut() {
    await createClient().auth.signOut();
    qc.invalidateQueries();
    setMenu(false);
    router.push("/");
  }

  return (
    <header className="flex h-[68px] shrink-0 items-center justify-between gap-4 px-4 sm:px-6 lg:px-7">
      <div className="flex max-w-[440px] flex-1 items-center gap-3">
        <button
          onClick={() => setLeftOpen(true)}
          className="shrink-0 rounded-xl border bd bg-graphite p-2 transition-colors hover:border-sage lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-warmgray/75" />
          <input
            value={searchText}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search songs, artists, albums..."
            aria-label="Search songs, artists, albums"
            className="h-10 w-full rounded-full border bd bg-graphite pl-11 pr-9 text-[13px] text-ivory outline-none transition-colors placeholder:text-warmgray/60 focus:border-sage"
          />
          {searchText && (
            <button
              onClick={() => setSearchText("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-warmgray hover:text-ivory"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div ref={box} className="relative shrink-0">
        <button
          onClick={() => setMenu(!menu)}
          className="flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-1.5 transition-colors hover:bg-graphite"
          aria-label="Profile menu"
        >
          <div className="h-9 w-9 overflow-hidden rounded-full border border-warmgray/30">
            <Art name="avatar" />
          </div>
          <ChevronDown size={13} className="text-warmgray" />
        </button>
        {menu && (
          <div className="absolute right-0 top-12 z-[80] w-56 rounded-2xl border bd-strong bg-elev p-2 shadow-2xl">
            <div className="mb-1.5 border-b bd px-3 py-2">
              <p className="truncate text-xs font-semibold">{user?.email ?? "EUPHON Listener"}</p>
              <p className="mt-0.5 font-mono text-[10px] text-warmgray/75">{user ? "Signed in" : "Guest"}</p>
            </div>
            <button
              onClick={() => {
                toggleTheme();
                setMenu(false);
              }}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-warmgray transition-colors hover:bg-forest hover:text-ivory"
            >
              <span>Palette Mode</span>
              <span className="font-mono text-[10px] text-sage">{theme === "green" ? "Hijau Tua" : "Netral"}</span>
            </button>
            {user ? (
              <button onClick={signOut} className="w-full rounded-lg px-3 py-2 text-left text-xs text-warmgray transition-colors hover:bg-forest hover:text-ivory">
                Sign out
              </button>
            ) : (
              <Link href="/login" onClick={() => setMenu(false)} className="block rounded-lg px-3 py-2 text-xs text-warmgray transition-colors hover:bg-forest hover:text-ivory">
                Sign in
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}