
"use client";

import { useEffect } from "react";
import { useUI } from "@/store/ui";
import { usePlayer } from "@/store/player";
import { useHistory } from "@/store/library";
import { Sidebar } from "./sidebar";
import { TopHeader } from "./top-header";
import { RightPanel } from "./right-panel";
import { PlayerDock } from "./player-dock";
import { VinylModal } from "./vinyl-modal";
import { PlaylistModal } from "./playlist-modal";
import { Toaster } from "./toaster";
import { AudioEngine } from "./audio-engine";

export function AppShell({ children }: { children: React.ReactNode }) {
  const theme = useUI((s) => s.theme);

  useEffect(() => {
    useUI.persist.rehydrate();
    useHistory.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName;
      if (["INPUT", "TEXTAREA", "BUTTON", "SELECT"].includes(tag)) return;

      const p = usePlayer.getState();

      if (e.code === "Space") {
        e.preventDefault();
        p.toggle();
      } else if (e.key.toLowerCase() === "m") {
        p.toggleMute();
      } else if (e.code === "ArrowRight") {
        p.seek(Math.min(p.duration, p.progress + 5));
      } else if (e.code === "ArrowLeft") {
        p.seek(Math.max(0, p.progress - 5));
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="app-shell grain-layer flex w-full flex-col overflow-hidden bg-obsidian text-ivory">
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <Sidebar />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <TopHeader />

          <div className="relative flex min-h-0 flex-1 gap-5 overflow-hidden px-4 pb-4 sm:px-6 lg:px-7">
            <main className="thin-scroll h-full min-w-0 flex-1 overflow-y-auto pr-1">
              {children}
            </main>

            <RightPanel />
          </div>
        </div>
      </div>

      <PlayerDock />
      <VinylModal />
      <PlaylistModal />
      <Toaster />
      <AudioEngine />
    </div>
  );
}
