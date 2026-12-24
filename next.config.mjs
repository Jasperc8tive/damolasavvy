/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Stage 10 route map: every page URL ends with a slash (/perspectives/).
  trailingSlash: true,
  // Lets the fixture build (npm run build:fixtures) use its own output folder.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // public/ was reorganised on 24 December 2026; old file addresses still work.
  async redirects() {
    return [
      { source: "/images/damola-doyin-felix.webp", destination: "/portraits/damola-doyin-felix.webp", permanent: true },
      { source: "/videos/projects/:path*", destination: "/projects/:path*", permanent: true },
      { source: "/logos/:path*", destination: "/projects/logos/:path*", permanent: true },
    ];
  },
  // Stamped once per build so the footer's "updated" date is the deploy date.
  env: {
    NEXT_PUBLIC_BUILD_DATE: new Date().toISOString(),
  },
};

export default nextConfig;
