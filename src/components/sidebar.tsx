"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Droplet, Home, Library, ListMusic, Plus, Search, X } from "lucide-react";
import { useUI } from "@/store/ui";
import { usePlayer } from "@/store/player";
import { useHistory } from "@/store/library";
import { cn } from "@/lib/utils";
import { Cover } from "./cover";
import Image from "next/image";

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/library", label: "Your Library", icon: Library },
  { href: "/playlists", label: "Playlists", icon: ListMusic },
];

export function Sidebar() {
  const pathname = usePathname();
  const { leftOpen, setLeftOpen, theme, toggleTheme, setPlaylistModal, toast } = useUI();
  const recent = useHistory((s) => s.recent);
  const playQueue = usePlayer((s) => s.playQueue);

  function switchTheme() {
    toggleTheme();
    toast(theme === "green" ? "Mode: Signature Netral" : "Mode: Hijau Tua Monokrom");
  }

  return (
    <>
      {leftOpen && (
        <div className="fixed inset-0 z-40 bg-obsidian/75 backdrop-blur-sm lg:hidden" onClick={() => setLeftOpen(false)} />
      )}
      <aside
        className={cn(
          "fixed bottom-[calc(74px+env(safe-area-inset-bottom))] left-0 top-0 z-50 flex w-[236px] shrink-0 flex-col justify-between border-r bd bg-[#141514] transition-transform duration-200 lg:static lg:bottom-0 lg:translate-x-0",
          leftOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="thin-scroll flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-3 pt-6">
          <div className="mb-7 flex items-center justify-between px-2">
            <Link href="/" className="flex items-center gap-2.5 hover:opacity-85" aria-label="EUPHON home">
              <Image src="/logo-mark.png" alt="" width={512} height={322} className="h-6 w-auto" priority />
              <span className="font-display text-[19px] font-bold uppercase leading-none tracking-[0.14em]">
                EUPHON<span className="text-sage">.</span>
              </span>
            </Link>
            <button className="p-1 text-warmgray hover:text-ivory lg:hidden" onClick={() => setLeftOpen(false)} aria-label="Close menu">
              <X size={18} />
            </button>
          </div>

          <nav className="mb-7 space-y-1" aria-label="Primary">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <div key={href} className="flex items-center gap-1 pr-1">
                  <Link
                    href={href}
                    onClick={() => setLeftOpen(false)}
                    className={cn(
                      "flex flex-1 items-center gap-3.5 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all",
                      active ? "bg-[var(--active-pill)] text-ivory" : "text-warmgray hover:text-ivory"
                    )}
                  >
                    <Icon size={17} />
                    {label}
                  </Link>
                  {href === "/playlists" && (
                    <button
                      onClick={() => setPlaylistModal(true)}
                      className="rounded-lg p-1.5 text-warmgray/75 transition-colors hover:bg-forest hover:text-ivory"
                      aria-label="Create playlist"
                    >
                      <Plus size={15} />
                    </button>
                  )}
                </div>
              );
            })}
          </nav>

          <p className="mb-2.5 px-3 text-[11px] font-medium tracking-wide text-warmgray/75">Recently Played</p>
          <div className="space-y-1">
            {recent.length === 0 && <p className="px-3 text-xs text-warmgray/60">Nothing played yet.</p>}
            {recent.map((t, i) => (
              <button
                key={t.id}
                onClick={() => playQueue(recent, i)}
                className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-forest/65"
              >
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border bd">
                  <Cover src={t.artwork} seed={t.id} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium">{t.title}</p>
                  <p className="truncate text-[10.5px] text-warmgray/75">{t.artist}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t bd px-4 py-3.5">
          <button
            onClick={switchTheme}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-warmgray transition-colors hover:border-sage/40 hover:bg-forest hover:text-ivory"
            aria-label="Switch palette mode"
          >
            <Droplet size={16} />
          </button>
          <button
            onClick={switchTheme}
            className="rounded-full border bd-strong bg-forest px-2.5 py-1 font-mono text-[9.5px] text-warmgray transition-colors hover:text-ivory"
          >
            {theme === "green" ? "Hijau Tua" : "Netral"}
          </button>
        </div>
      </aside>
    </>
  );
}