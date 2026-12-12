/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Fully static export: the app is 100% client-side (no API routes / SSR),
  // so the site deploys as pure static files — no Node server, no runtime crashes.
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
