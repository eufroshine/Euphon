"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Check, ListPlus, Plus } from "lucide-react";
import { usePlaylists, type Playlist } from "@/hooks/use-playlists";
import { useUI } from "@/store/ui";
import { cn } from "@/lib/utils";
import type { Track } from "@/types/track";

type Pos = { left: number; top?: number; bottom?: number };

export function AddToPlaylist({ track, className }: { track: Track | null; className?: string }) {
  const router = useRouter();
  const { user, playlists, create, toggleTrack } = usePlaylists();
  const toast = useUI((s) => s.toast);
  const btn = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<Pos | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!pos) return;
    const close = (e: Event) => {
      const t = e.target;
      if (t instanceof Element && (t.closest("[data-playlist-menu]") || btn.current?.contains(t))) return;
      setPos(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPos(null);
    document.addEventListener("mousedown", close);
    document.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [pos]);

  if (!track) return null;
  const tr: Track = track;

  function toggleMenu() {
    if (!user) {
      toast("Sign in to use playlists");
      router.push("/login");
      return;
    }
    if (pos) return setPos(null);
    const r = btn.current!.getBoundingClientRect();
    const left = Math.max(8, Math.min(r.right - 224, window.innerWidth - 232));
    const flip = r.bottom + 300 > window.innerHeight;
    setPos(flip ? { left, bottom: window.innerHeight - r.top + 6 } : { left, top: r.bottom + 6 });
    setName("");
  }

  async function onToggle(pl: Playlist) {
    if (busy) return;
    setBusy(true);
    try {
      const added = await toggleTrack(pl.id, tr);
      toast(added ? `Added to "${pl.name}"` : `Removed from "${pl.name}"`);
    } catch {
      toast("Couldn't update the playlist");
    } finally {
      setBusy(false);
    }
  }

  async function createNew() {
    const n = name.trim();
    if (!n || busy) return;
    setBusy(true);
    try {
      await create(n, [tr]);
      toast(`Added to "${n}"`);
      setName("");
    } catch {
      toast("Couldn't create the playlist");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        ref={btn}
        onClick={toggleMenu}
        aria-label="Add to playlist"
        aria-haspopup="menu"
        aria-expanded={!!pos}
        className={cn("shrink-0 p-1.5 text-warmgray transition-colors hover:text-ivory", className)}
      >
        <ListPlus size={16} />
      </button>

      {pos &&
        createPortal(
          <div
            data-playlist-menu
            role="menu"
            style={{ position: "fixed", left: pos.left, top: pos.top, bottom: pos.bottom }}
            className="z-[130] w-56 rounded-2xl border bd-strong bg-elev p-2 shadow-2xl"
          >
            <p className="px-3 pb-1.5 pt-1 text-[11px] font-medium text-warmgray/75">Add to playlist</p>
            <div className="thin-scroll max-h-44 overflow-y-auto">
              {playlists.length === 0 && <p className="px-3 py-2 text-xs text-warmgray/70">No playlists yet.</p>}
              {playlists.map((pl) => {
                const has = pl.tracks.some((t) => t.id === tr.id);
                return (
                  <button
                    key={pl.id}
                    role="menuitem"
                    onClick={() => onToggle(pl)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs text-warmgray transition-colors hover:bg-forest hover:text-ivory"
                  >
                    <span className="truncate">{pl.name}</span>
                    {has && <Check size={14} className="shrink-0 text-ivory" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 border-t bd px-1 pt-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && createNew()}
                placeholder="New playlist"
                className="min-w-0 flex-1 rounded-lg border bd bg-obsidian px-2.5 py-1.5 text-xs outline-none placeholder:text-warmgray/50 focus:border-sage"
              />
              <button
                onClick={createNew}
                disabled={!name.trim() || busy}
                aria-label="Create playlist"
                className="rounded-lg bg-ivory p-1.5 text-obsidian disabled:opacity-40"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}