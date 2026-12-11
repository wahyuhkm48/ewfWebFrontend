import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";
const ENFORCE = true; // ubah ke true setelah Report-Only bersih di semua halaman

// Browser memanggil Laravel langsung lewat lib/api.ts (NEXT_PUBLIC_API_URL), jadi origin-nya harus diizinkan
const apiOrigin = (() => {
  try { return new URL(process.env.NEXT_PUBLIC_API_URL ?? "").origin; } catch { return ""; }
})();

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${isProd ? "" : "'unsafe-eval'"} https://s3.tradingview.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  `connect-src 'self' ${apiOrigin}`,
  "worker-src 'self' blob:",
  "frame-src https://*.tradingview.com https://*.tradingview-widget.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ENFORCE && apiOrigin.startsWith("https://") ? "upgrade-insecure-requests" : "",
].filter(Boolean).join("; ").replace(/\s{2,}/g, " ");

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        as: "*.css",
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "newsmaker.id" },
      { protocol: "https", hostname: "**.newsmaker.id" },
      { protocol: "https", hostname: "equityworld-futures.com" },
      { protocol: "https", hostname: "**.equityworld-futures.com" },
    ],
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Mulai dari Report-Only supaya tidak ada yang rusak diam-diam
          { key: ENFORCE ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only", value: csp },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
        ],
      },
    ];
  },
};

export default nextConfig;