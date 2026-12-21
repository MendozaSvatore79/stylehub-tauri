"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const STORAGE_KEY = "stylehub_desktop_token";
const EVENTO_TOKEN = "stylehub-desktop-token-change";
const WEB_AUTH_BASE = (
  process.env.NEXT_PUBLIC_WEB_URL?.replace(/\/+$/, "") || "https://stylehub.synovasystems.com"
);

/** Decodifica el `sub` (clerkUserId) de un token desktop `dsk_<base64url>.<sig>` solo para estado UI. */
function extraerSubDeToken(token: string | null): string | null {
  if (!token || !token.startsWith("dsk_")) return null;
  const partes = token.slice(4).split(".");
  if (partes.length !== 2) return null;
  try {
    const b64 = partes[0].replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
    const json = atob(b64 + pad);
    const payload = JSON.parse(json) as { sub?: unknown; exp?: unknown };
    if (typeof payload.sub !== "string" || !payload.sub) return null;
    if (typeof payload.exp === "number" && Math.floor(Date.now() / 1000) >= payload.exp) {
      return null;
    }
    return payload.sub;
  } catch {
    return null;
  }
}

export function obtenerTokenDesktop(): string | null {
  if (typeof window === "undefined") return null;
  const token = window.localStorage.getItem(STORAGE_KEY);
  if (!token) return null;
  if (!extraerSubDeToken(token)) {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
  return token;
}

export function guardarTokenDesktop(token: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, token);
  window.dispatchEvent(new Event(EVENTO_TOKEN));
}

export function limpiarTokenDesktop() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(EVENTO_TOKEN));
}

/** Extrae `?token=dsk_...` de un deep link `stylehub-desktop://auth?token=...`. */
function extraerTokenDeDeepLink(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== "stylehub-desktop:") return null;
    const token = u.searchParams.get("token");
    if (!token || !extraerSubDeToken(token)) return null;
    return token;
  } catch {
    return null;
  }
}

/** Abre el flujo de login/registro de Clerk Producción en el navegador externo del sistema. */
export async function abrirAccesoEnNavegador(modo: "login" | "registro" = "login") {
  const url =
    modo === "registro"
      ? `${WEB_AUTH_BASE}/entrar-desktop?modo=registro`
      : `${WEB_AUTH_BASE}/entrar-desktop`;

  if (typeof window !== "undefined" && "__TAURI_INTERNALS__" in window) {
    const { openUrl } = await import("@tauri-apps/plugin-opener");
    await openUrl(url);
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

type DesktopAuthContextValue = {
  isLoaded: boolean;
  token: string | null;
  userId: string | null;
  isSignedIn: boolean;
  signOut: (opts?: { redirectUrl?: string }) => Promise<void>;
};

const DesktopAuthContext = createContext<DesktopAuthContextValue>({
  isLoaded: false,
  token: null,
  userId: null,
  isSignedIn: false,
  signOut: async () => {},
});

/**
 * Proveedor de autenticación para StyleHub Desktop:
 * - Lee el token persistido (`dsk_...`) sin cargar Clerk Web en http://tauri.localhost.
 * - Escucha deep links `stylehub-desktop://auth?token=...` tanto al arrancar como en runtime.
 */
export function DesktopAuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isLoaded, setIsLoaded] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  const sincronizar = useCallback(() => {
    setToken(obtenerTokenDesktop());
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    sincronizar();
    window.addEventListener(EVENTO_TOKEN, sincronizar);
    window.addEventListener("storage", sincronizar);
    return () => {
      window.removeEventListener(EVENTO_TOKEN, sincronizar);
      window.removeEventListener("storage", sincronizar);
    };
  }, [sincronizar]);

  useEffect(() => {
    if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) return;

    let activo = true;
    let unlisten: (() => void) | undefined;

    const procesarUrls = (urls: string[] | null | undefined) => {
      if (!activo || !urls?.length) return;
      for (const url of urls) {
        const nuevoToken = extraerTokenDeDeepLink(url);
        if (nuevoToken) {
          guardarTokenDesktop(nuevoToken);
          router.replace("/entrar");
          return;
        }
      }
    };

    void import("@tauri-apps/plugin-deep-link")
      .then(async ({ getCurrent, onOpenUrl }) => {
        const iniciales = await getCurrent().catch(() => null);
        procesarUrls(iniciales);
        unlisten = await onOpenUrl((urls) => procesarUrls(urls));
      })
      .catch(() => {});

    return () => {
      activo = false;
      unlisten?.();
    };
  }, [router]);

  const signOut = useCallback(
    async (opts?: { redirectUrl?: string }) => {
      limpiarTokenDesktop();
      router.replace(opts?.redirectUrl ?? "/iniciar-sesion");
    },
    [router],
  );

  const userId = useMemo(() => extraerSubDeToken(token), [token]);

  const value = useMemo<DesktopAuthContextValue>(
    () => ({
      isLoaded,
      token,
      userId,
      isSignedIn: Boolean(userId),
      signOut,
    }),
    [isLoaded, token, userId, signOut],
  );

  return <DesktopAuthContext.Provider value={value}>{children}</DesktopAuthContext.Provider>;
}

export function useAuth() {
  const { isLoaded, isSignedIn, userId } = useContext(DesktopAuthContext);
  return { isLoaded, isSignedIn, userId };
}

export function useClerk() {
  const { signOut } = useContext(DesktopAuthContext);
  return {
    signOut,
    openUserProfile: () => {
      void abrirAccesoEnNavegador("login");
    },
  };
}

export function useUser() {
  const { isLoaded } = useContext(DesktopAuthContext);
  return {
    isLoaded,
    user: null as null | {
      imageUrl?: string;
      firstName?: string | null;
      lastName?: string | null;
      primaryEmailAddressId?: string | null;
      emailAddresses: Array<{ id: string; emailAddress: string; verification?: { status?: string } }>;
      externalAccounts: Array<{ provider: string }>;
    },
  };
}
