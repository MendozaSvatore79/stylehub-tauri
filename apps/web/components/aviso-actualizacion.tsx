"use client";

import { useEffect, useState } from "react";
import { Download, Loader2, X } from "lucide-react";

import { useLanguage } from "@/lib/language-context";

type UpdateHandle = {
  version: string;
  downloadAndInstall: (
    onEvent?: (event: {
      event: string;
      data?: { contentLength?: number; chunkLength?: number };
    }) => void,
  ) => Promise<void>;
};

const TEXTOS = {
  es: {
    titulo: (v: string) => `Nueva versión disponible (v${v})`,
    descripcion: "Hay mejoras listas para StyleHub Desktop. Se instalará automáticamente.",
    actualizar: "Actualizar ahora",
    descargando: (pct: number | null) =>
      pct !== null ? `Descargando (${pct}%)…` : "Descargando actualización…",
    despues: "Más tarde",
    error: "No se pudo completar la actualización. Intenta de nuevo más tarde.",
  },
  en: {
    titulo: (v: string) => `New version available (v${v})`,
    descripcion: "Updates are ready for StyleHub Desktop. It will install automatically.",
    actualizar: "Update now",
    descargando: (pct: number | null) =>
      pct !== null ? `Downloading (${pct}%)…` : "Downloading update…",
    despues: "Later",
    error: "Could not complete the update. Please try again later.",
  },
} as const;

/**
 * Aviso discreto de auto-actualización para StyleHub Desktop (Tauri v2).
 * Solo se ejecuta dentro del WebView de Tauri; en navegador normal no hace nada.
 */
export default function AvisoActualizacion() {
  const { language } = useLanguage();
  const copy = TEXTOS[language];

  const [update, setUpdate] = useState<UpdateHandle | null>(null);
  const [oculto, setOculto] = useState(false);
  const [instalando, setInstalando] = useState(false);
  const [progreso, setProgreso] = useState<number | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) return;

    let activo = true;
    void import("@tauri-apps/plugin-updater")
      .then(({ check }) => check())
      .then((disponible) => {
        if (activo && disponible) {
          setUpdate(disponible as unknown as UpdateHandle);
        }
      })
      .catch(() => {
        // Silencioso si no hay conexión o aún no existe un release publicado
      });

    return () => {
      activo = false;
    };
  }, []);

  if (!update || oculto) return null;

  async function instalar() {
    if (!update || instalando) return;
    setInstalando(true);
    setError(false);
    setProgreso(null);

    let total = 0;
    let descargado = 0;

    try {
      await update.downloadAndInstall((event) => {
        if (event.event === "Started") {
          total = event.data?.contentLength ?? 0;
          setProgreso(total > 0 ? 0 : null);
        } else if (event.event === "Progress") {
          descargado += event.data?.chunkLength ?? 0;
          if (total > 0) {
            setProgreso(Math.min(100, Math.round((descargado / total) * 100)));
          }
        } else if (event.event === "Finished") {
          setProgreso(100);
        }
      });
      const { relaunch } = await import("@tauri-apps/plugin-process");
      await relaunch();
    } catch {
      setError(true);
      setInstalando(false);
    }
  }

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-4 text-zinc-900 shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
            {instalando ? (
              <Loader2 className="size-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Download className="size-4" strokeWidth={1.5} aria-hidden="true" />
            )}
          </span>
          <div className="space-y-1">
            <p className="text-sm font-medium text-zinc-900">{copy.titulo(update.version)}</p>
            <p className="text-xs leading-5 text-zinc-600">
              {error ? copy.error : instalando ? copy.descargando(progreso) : copy.descripcion}
            </p>
          </div>
        </div>
        {!instalando ? (
          <button
            type="button"
            onClick={() => setOculto(true)}
            aria-label={copy.despues}
            className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="size-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {!instalando ? (
        <div className="mt-3 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setOculto(true)}
            className="inline-flex h-8 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            {copy.despues}
          </button>
          <button
            type="button"
            onClick={() => void instalar()}
            className="inline-flex h-8 items-center justify-center rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white transition-colors hover:bg-zinc-800"
          >
            {copy.actualizar}
          </button>
        </div>
      ) : null}
    </aside>
  );
}
