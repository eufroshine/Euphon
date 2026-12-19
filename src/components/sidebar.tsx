"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Home, LogIn, LogOut, Search, Upload } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/use-user";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/search", label: "Cari", icon: Search },
  { href: "/library", label: "Lagu Disukai", icon: Heart },
  { href: "/upload", label: "Unggah", icon: Upload },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const qc = useQueryClient();
  const { data: user } = useUser();

  async function signOut() {
    await createClient().auth.signOut();
    qc.invalidateQueries();
    router.push("/");
  }

  return (
    <aside className="flex shrink-0 items-center gap-2 border-b border-line bg-surface px-4 py-3 md:w-60 md:flex-col md:items-stretch md:gap-8 md:border-b-0 md:border-r md:p-6">
      <Link href="/" className="text-xl font-bold tracking-tight">
        euphon
      </Link>
      <nav className="flex flex-1 gap-1 md:flex-none md:flex-col">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:text-white",
              pathname === href && "bg-raised text-white"
            )}
          >
            <Icon size={18} />
            <span className="hidden sm:inline">{label}</span>
          </Link>
        ))}
      </nav>
      <div className="md:mt-auto">
        {user ? (
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:text-white"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        ) : (
          <Link
            href="/login"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:text-white"
          >
            <LogIn size={18} />
            <span className="hidden sm:inline">Masuk</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
