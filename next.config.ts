import type { NextConfig } from "next";

function getConfiguredSupabaseHostname(): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).hostname;
  } catch {
    return null;
  }
}

const supabaseHost = getConfiguredSupabaseHostname();
const isDev = process.env.NODE_ENV === "development";

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  {
    protocol: "https",
    hostname: "**.supabase.co",
  },
];

if (supabaseHost && !supabaseHost.endsWith(".supabase.co")) {
  remotePatterns.push({
    protocol: "https",
    hostname: supabaseHost,
  });
}

const supabaseConnectSrc = supabaseHost ? `https://${supabaseHost}` : "https://*.supabase.co";
const scriptSrc = isDev
  ? "'self' 'unsafe-inline' 'unsafe-eval'"
  : "'self' 'unsafe-inline'";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(!isDev
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains",
        },
      ]
    : []),
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `script-src ${scriptSrc}`,
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: blob: https://*.supabase.co ${supabaseConnectSrc}`,
      "font-src 'self' data:",
      `connect-src 'self' https://*.supabase.co ${supabaseConnectSrc} https://formsubmit.co`,
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self' https://formsubmit.co",
      "object-src 'none'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/webp"],
    minimumCacheTTL: 2678400,
    remotePatterns,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
