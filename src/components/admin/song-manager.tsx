"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Cover } from "@/components/cover";
import { formatTime } from "@/lib/utils";
import { getDuration, uploadFile } from "@/lib/upload-client";
import { ArtistInput } from "./artist-input";

interface Song {
  id: string;
  title: string;
  artist: string;
  cover_url: string | null;
  duration: number;
  created_at: string;
  artists: string[] | null;
  album: string | null;
}

const fileInput =
  "mt-1 block w-full text-sm text-warmgray file:mr-3 file:rounded-full file:border-0 file:bg-elev file:px-4 file:py-2 file:text-sm file:text-ivory";

function EditForm({ song, onClose, onSaved }: { song: Song; onClose: () => void; onSaved: (warning?: string) => void }) {
  const [title, setTitle] = useState(song.title);
  const [artists, setArtists] = useState<string[]>(song.artists?.length ? song.artists : [song.artist]);
  const [audio, setAudio] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [album, setAlbum] = useState(song.album ?? "");

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const body: Record<string, unknown> = { title: title.trim(), artists, album: album.trim() };

      if (audio) {
        const [key, duration] = await Promise.all([uploadFile(audio, "audio"), getDuration(audio)]);
        body.audioKey = key;
        body.duration = duration;
      }
      if (cover) body.coverKey = await uploadFile(cover, "cover");
      else if (removeCover) body.coverKey = null;

      const res = await fetch(`/api/admin/songs/${song.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Gagal menyimpan perubahan.");
      onSaved(json.warning);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 bg-obsidian/40 px-4 py-4">
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Judul lagu" />
      <div>
        <ArtistInput value={artists} onChange={setArtists} disabled={busy} />
        <Input value={album} onChange={(e) => setAlbum(e.target.value)} placeholder="Album (opsional)" />
        <p className="mt-1 text-[11px] text-warmgray/70">Untuk duet, tambahkan beberapa artis (tekan Enter setelah tiap nama).</p>
      </div>

      <label className="block text-sm">
        <span className="text-warmgray">Ganti audio (opsional)</span>
        <input type="file" accept="audio/*" onChange={(e) => setAudio(e.target.files?.[0] ?? null)} className={fileInput} />
      </label>

      <label className="block text-sm">
        <span className="text-warmgray">Ganti cover (opsional)</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            setCover(e.target.files?.[0] ?? null);
            setRemoveCover(false);
          }}
          className={fileInput}
        />
      </label>

      {song.cover_url && !cover && (
        <label className="flex items-center gap-2 text-xs text-warmgray">
          <input type="checkbox" checked={removeCover} onChange={(e) => setRemoveCover(e.target.checked)} className="accent-sage" />
          Hapus cover saat ini
        </label>
      )}

      {error && <p className="text-sm text-warmgray">{error}</p>}

      <div className="flex gap-2">
        <Button onClick={save} disabled={busy || !title.trim() || artists.length === 0}>
          {busy ? "Menyimpan…" : "Simpan"}
        </Button>
        <Button variant="ghost" onClick={onClose} disabled={busy}>
          Batal
        </Button>
      </div>
    </div>
  );
}

export function SongManager() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const { data: songs = [], isLoading, error } = useQuery({
    queryKey: ["admin-songs"],
    queryFn: async (): Promise<Song[]> => {
      const { data, error } = await createClient()
        .from("songs")
        .select("id,title,artist,artists,album,cover_url,duration,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  function refresh() {
    qc.invalidateQueries({ queryKey: ["admin-songs"] });
    qc.invalidateQueries({ queryKey: ["trending"] });
    qc.invalidateQueries({ queryKey: ["search"] });
  }

  async function remove(id: string) {
    setBusyId(id);
    setNote(null);
    try {
      const res = await fetch(`/api/admin/songs/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Gagal menghapus lagu.");
      setNote(json.warning ?? "Lagu dihapus.");
      setConfirmId(null);
      refresh();
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="mt-12">
      <h2 className="font-display text-xl font-bold">Kelola lagu</h2>
      <p className="mt-1 text-sm text-warmgray">{songs.length} lagu EUPHON</p>
      {note && <p className="mt-3 text-sm text-warmgray">{note}</p>}

      <div className="list-card mt-4">
        {isLoading && <p className="p-6 text-sm text-warmgray">Memuat…</p>}
        {error && <p className="p-6 text-sm text-warmgray">Gagal memuat daftar lagu.</p>}
        {!isLoading && !error && songs.length === 0 && <p className="p-6 text-sm text-warmgray">Belum ada lagu.</p>}

        {songs.map((s) => (
          <div key={s.id}>
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border bd">
                <Cover
                  src={s.cover_url ? `/api/cover/${s.id}?v=${encodeURIComponent(s.cover_url)}` : null}
                  seed={s.id}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{s.title}</p>
                <p className="truncate text-xs text-warmgray">
                  {s.artist} · {formatTime(s.duration)} · {new Date(s.created_at).toLocaleDateString("id-ID")}
                </p>
              </div>

              {confirmId === s.id ? (
                <div className="flex items-center gap-1.5">
                  <span className="hidden text-xs text-warmgray sm:inline">Hapus lagu ini?</span>
                  <Button size="icon" className="w-auto px-3" onClick={() => remove(s.id)} disabled={busyId === s.id}>
                    {busyId === s.id ? "…" : "Ya"}
                  </Button>
                  <Button variant="ghost" size="icon" className="w-auto px-3" onClick={() => setConfirmId(null)}>
                    Batal
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-auto px-3"
                    onClick={() => setEditing(editing === s.id ? null : s.id)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-auto px-3"
                    onClick={() => {
                      setConfirmId(s.id);
                      setEditing(null);
                    }}
                  >
                    Hapus
                  </Button>
                </div>
              )}
            </div>

            {editing === s.id && (
              <EditForm
                song={s}
                onClose={() => setEditing(null)}
                onSaved={(warning) => {
                  setEditing(null);
                  setNote(warning ?? "Perubahan disimpan.");
                  refresh();
                }}
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}