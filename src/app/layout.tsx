import type { Metadata } from "next";
import { Sora } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Sidebar } from "@/components/sidebar";
import { PlayerBar } from "@/components/player-bar";
import { AudioEngine } from "@/components/audio-engine";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });

export const metadata: Metadata = {
  title: "EUPHON",
  description: "Streaming musik independen dari Audius.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={sora.variable}>
      <body className="font-sans antialiased">
        <Providers>
          <div className="flex min-h-screen flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 px-4 pb-32 pt-6 md:px-8">{children}</main>
          </div>
          <PlayerBar />
          <AudioEngine />
        </Providers>
      </body>
    </html>
  );
}
