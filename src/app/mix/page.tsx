"use client";

import Link from "next/link";
import { useMix } from "@/store/mix";
import { CollectionView } from "@/components/collection-view";

export default function MixPage() {
  const mix = useMix((s) => s.current);

  if (!mix) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-warmgray">This mix is no longer available.</p>
        <Link href="/" className="text-sm text-ivory underline">Back to Home</Link>
      </div>
    );
  }

  return (
    <CollectionView
      kind="Mix"
      title={mix.title}
      subtitle={mix.subtitle}
      art={mix.art}
      tracks={mix.tracks}
      backHref="/"
      backLabel="Home"
    />
  );
}