"use client";

import Link from "next/link";
import { useUser } from "@/hooks/use-user";
import { Button } from "@/components/ui/button";
import { BulkUpload } from "@/components/admin/bulk-upload";
import { SongManager } from "@/components/admin/song-manager";

export default function AdminPage() {
  const { data: user, isLoading } = useUser();

  if (isLoading) return <p className="text-sm text-warmgray">Memuat…</p>;

  if (!user) {
    return (
      <div className="mx-auto max-w-md">
        <h1 className="font-display text-2xl font-bold">Admin</h1>
        <p className="mt-2 text-sm text-warmgray">Masuk dengan akun admin untuk melanjutkan.</p>
        <Button asChild className="mt-4">
          <Link href="/login">Masuk</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl pb-8">
      <h1 className="font-display text-2xl font-bold">Admin</h1>
      <BulkUpload userId={user.id} />
      <SongManager />
    </div>
  );
}