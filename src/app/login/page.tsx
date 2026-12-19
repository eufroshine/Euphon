"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setMessage(null);
    const supabase = createClient();
    const { error } =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setLoading(false);

    if (error) return setMessage(error.message);
    if (mode === "register") {
      setMessage("Akun dibuat. Jika konfirmasi email aktif, cek inbox kamu lalu masuk.");
      setMode("login");
      return;
    }
    router.push("/");
  }

  return (
    <div className="mx-auto mt-10 max-w-sm">
      <h1 className="text-2xl font-bold tracking-tight">{mode === "login" ? "Masuk ke EUPHON" : "Buat akun"}</h1>
      <div className="mt-6 space-y-3">
        <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input
          type="password"
          placeholder="Kata sandi (min. 6 karakter)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        <Button className="w-full" onClick={submit} disabled={loading || !email || password.length < 6}>
          {loading ? "Memproses…" : mode === "login" ? "Masuk" : "Daftar"}
        </Button>
        {message && <p className="text-sm text-muted">{message}</p>}
      </div>
      <button
        onClick={() => setMode(mode === "login" ? "register" : "login")}
        className="mt-6 text-sm text-muted hover:text-white"
      >
        {mode === "login" ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}
      </button>
    </div>
  );
}
