"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ExternalLink, Loader2, UserPlus } from "lucide-react";

import MarcoAcceso from "@/components/marco-acceso";
import { abrirAccesoEnNavegador, useAuth } from "@/lib/desktop-auth";
import { useLanguage } from "@/lib/language-context";

const TEXTOS = {
  es: {
    titulo: "Inicia sesión en StyleHub Desktop",
    descripcion:
      "Por seguridad, el inicio de sesión se realiza en tu navegador y regresa automáticamente a la aplicación.",
    botonEntrar: "Iniciar sesión en el navegador",
    botonRegistro: "Crear cuenta nueva",
    esperando: "Esperando confirmación desde tu navegador…",
    reintentar: "Volver a abrir el navegador",
  },
  en: {
    titulo: "Sign in to StyleHub Desktop",
    descripcion:
      "For security, sign-in opens in your system browser and returns automatically to the desktop app.",
    botonEntrar: "Sign in with browser",
    botonRegistro: "Create a new account",
    esperando: "Waiting for confirmation from your browser…",
    reintentar: "Open browser again",
  },
} as const;

export default function IniciarSesionCliente() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason") ?? undefined;
  const { isLoaded, isSignedIn } = useAuth();
  const { language } = useLanguage();
  const copy = TEXTOS[language];

  const [esperando, setEsperando] = useState(false);

  useEffect(() => {
    if (isLoaded && isSignedIn && reason !== "unauthorized") {
      router.replace("/entrar");
    }
  }, [isLoaded, isSignedIn, reason, router]);

  async function abrir(modo: "login" | "registro") {
    setEsperando(true);
    try {
      await abrirAccesoEnNavegador(modo);
    } catch {
      setEsperando(false);
    }
  }

  return (
    <MarcoAcceso aviso={reason}>
      <div className="w-full max-w-md rounded-2xl border border-zinc-200/85 bg-white p-8 text-center shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
        <h1 className="text-xl font-medium tracking-[-0.02em] text-zinc-900">{copy.titulo}</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">{copy.descripcion}</p>

        {esperando ? (
          <div className="mt-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-sm text-zinc-600">
              <Loader2 className="size-4 animate-spin text-zinc-500" aria-hidden="true" />
              <span>{copy.esperando}</span>
            </div>
            <div>
              <button
                type="button"
                onClick={() => void abrir("login")}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50"
              >
                <ExternalLink className="size-4" strokeWidth={1.5} aria-hidden="true" />
                {copy.reintentar}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => void abrir("login")}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 active:scale-[0.99]"
            >
              <ExternalLink className="size-4" strokeWidth={1.5} aria-hidden="true" />
              {copy.botonEntrar}
            </button>
            <button
              type="button"
              onClick={() => void abrir("registro")}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50"
            >
              <UserPlus className="size-4" strokeWidth={1.5} aria-hidden="true" />
              {copy.botonRegistro}
            </button>
          </div>
        )}
      </div>
    </MarcoAcceso>
  );
}
