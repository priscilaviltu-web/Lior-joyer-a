"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Gem, Loader2, ArrowLeft } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import NotConfiguredNotice from "@/components/admin/NotConfiguredNotice";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginForm />
    </Suspense>
  );
}

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) throw authError;
      router.push(searchParams.get("next") || "/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-soft transition hover:text-gold-dark"
        >
          <ArrowLeft size={16} /> Volver a la tienda
        </Link>

        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blush text-gold-dark">
            <Gem size={22} />
          </div>
          <h1 className="font-display text-2xl text-ink">Panel de administrador</h1>
          <p className="mt-1 text-sm text-ink-soft">Inicia sesión para editar tu tienda</p>
        </div>

        {!isSupabaseConfigured ? (
          <NotConfiguredNotice />
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Correo electrónico"
              className="rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none focus:border-gold"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              className="rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none focus:border-gold"
            />
            {error && <p className="text-xs text-terracotta">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex items-center justify-center gap-2 rounded-full bg-ink py-3 text-sm font-semibold text-ivory transition hover:bg-ink/90 active:scale-[0.98] disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              Iniciar sesión
            </button>
            <p className="mt-3 text-center text-xs text-ink-soft">
              ¿Primera vez? Crea tu usuario administrador desde el panel de
              Supabase: Authentication → Users → Add user.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
