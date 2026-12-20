"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { MAX_ARTISTS } from "@/lib/artists";
import { cn } from "@/lib/utils";

export function ArtistInput({
  value,
  onChange,
  disabled,
  placeholder = "Tambah artis, tekan Enter",
  className,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}) {
  const [text, setText] = useState("");

  function commit(raw = text) {
    const names = raw.split(";").map((s) => s.trim()).filter(Boolean);
    if (!names.length) return;
    const next = [...value];
    for (const n of names) {
      if (!next.some((x) => x.toLowerCase() === n.toLowerCase())) next.push(n.slice(0, 100));
    }
    onChange(next.slice(0, MAX_ARTISTS));
    setText("");
  }

  return (
    <div
      className={cn(
        "flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border bd bg-graphite px-2 py-1 focus-within:border-sage",
        disabled && "opacity-60",
        className
      )}
    >
      {value.map((a, i) => (
        <span key={a} className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-0.5 text-xs">
          {a}
          {!disabled && (
            <button
              type="button"
              onClick={() => onChange(value.filter((_, k) => k !== i))}
              aria-label={`Hapus ${a}`}
              className="text-warmgray hover:text-ivory"
            >
              <X size={11} />
            </button>
          )}
        </span>
      ))}
      <input
        value={text}
        disabled={disabled}
        onChange={(e) => {
          const v = e.target.value;
          if (v.includes(";")) commit(v);
          else setText(v);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          } else if (e.key === "Backspace" && !text && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => commit()}
        placeholder={value.length ? "" : placeholder}
        className="min-w-[8ch] flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-warmgray/50"
      />
    </div>
  );
}