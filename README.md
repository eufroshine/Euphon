# EUPHON

Web streaming musik (Next.js + TypeScript, Tailwind, Audius, Supabase, Zustand, TanStack Query).

## Menjalankan

1. `npm install`
2. Salin `.env.example` menjadi `.env.local`, lalu isi:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Supabase > Project Settings > API)
   - `AUDIUS_API_KEY` (buat Developer App di audius.co/settings)
3. Supabase > SQL Editor: jalankan isi `supabase/schema.sql`
4. `npm run dev` lalu buka http://localhost:3000

## Opsional: shadcn/ui resmi
Komponen `Button` dan `Input` sudah ditulis dengan gaya shadcn. Untuk menambah komponen lain:
`npx shadcn@latest init` lalu `npx shadcn@latest add dialog dropdown-menu ...`

## Struktur
- `src/app/api/*` : API routes (proxy Audius, key tidak bocor ke browser)
- `src/store/player.ts` : state pemutar (Zustand)
- `src/components/audio-engine.tsx` : satu elemen HTML5 Audio
- `src/hooks/*` : TanStack Query (lagu, user, likes)
