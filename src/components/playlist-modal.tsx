"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useTrending } from "@/hooks/use-tracks";
import { usePlaylists } from "@/hooks/use-playlists";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { useUI } from "@/store/ui";
import type { Track } from "@/types/track";

export function PlaylistModal() {
  const { playlistModal, setPlaylistModal, toast } = useUI();
  const { user, create } = usePlaylists();
  const current = usePlayer(selectCurrentTrack);
  const { data } = useTrending();
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const options = useMemo(() => {
    const m = new Map<string, Track>();
    if (current) m.set(current.id, current);
    (data ?? []).forEach((t) => m.set(t.id, t));
    return [...m.values()];
  }, [current, data]);

  useEffect(() => {
    if (playlistModal) setPicked(current ? [current.id] : []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playlistModal]);

  if (!playlistModal) return null;

  const close = () => {
    setPlaylistModal(false);
    setName("");
  };

  async function save() {
    const n = name.trim();
    if (!n || busy) return;
    setBusy(true);
    try {
      await create(n, options.filter((t) => picked.includes(t.id)));
      toast(`Playlist "${n}" created`);
      close();
    } catch {
      toast("Couldn't create the playlist");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="w-full max-w-sm rounded-2xl border bd-strong bg-elev p-6 shadow-2xl">
        <h3 className="mb-1 font-display text-lg font-bold">Create Playlist</h3>

        {!user ? (
          <>
            <p className="mb-4 text-xs text-warmgray">Sign in to create playlists and keep them on your account.</p>
            <div className="flex justify-end gap-2">
              <button onClick={close} className="rounded-lg px-4 py-2 text-xs text-warmgray hover:text-ivory">Cancel</button>
              <Link href="/login" onClick={close} className="rounded-lg bg-ivory px-4 py-2 text-xs font-semibold text-obsidian hover:opacity-90">
                Sign in
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="mb-4 text-xs text-warmgray">Saved to your account.</p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rainy Study Session"
              autoFocus
              className="mb-3 w-full rounded-xl border bd bg-obsidian px-4 py-2.5 text-sm outline-none placeholder:text-warmgray/50 focus:border-sage"
            />
            <p className="mb-2 text-[11px] text-warmgray">Select initial tracks:</p>
            <div className="thin-scroll mb-4 max-h-40 space-y-1 overflow-y-auto pr-1">
              {options.length === 0 && <p className="text-xs text-warmgray/70">No tracks loaded yet.</p>}
              {options.map((t) => (
                <label key={t.id} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs hover:bg-forest">
                  <input
                    type="checkbox"
                    checked={picked.includes(t.id)}
                    onChange={(e) => setPicked(e.target.checked ? [...picked, t.id] : picked.filter((x) => x !== t.id))}
                    className="accent-sage"
                  />
                  <span className="truncate">
                    {t.title} — <span className="text-warmgray">{t.artist}</span>
                  </span>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={close} className="rounded-lg px-4 py-2 text-xs text-warmgray hover:text-ivory">Cancel</button>
              <button
                onClick={save}
                disabled={!name.trim() || busy}
                className="rounded-lg bg-ivory px-4 py-2 text-xs font-semibold text-obsidian transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {busy ? "Creating…" : "Create"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}