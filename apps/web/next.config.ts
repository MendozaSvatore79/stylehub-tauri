import type { NextConfig } from "next";

import { errorEnUrlDelBackend } from "./lib/url-backend";

// El front de escritorio (Tauri) se exporta estáticamente y consume el backend externo por NEXT_PUBLIC_API_URL.
const errorUrl = errorEnUrlDelBackend(process.env.NEXT_PUBLIC_API_URL);
if (errorUrl) throw new Error(errorUrl);

const isProd = process.env.NODE_ENV === "production";
const internalHost = process.env.TAURI_DEV_HOST || "localhost";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  assetPrefix: isProd ? undefined : `http://${internalHost}:3000`,
};

export default nextConfig;
