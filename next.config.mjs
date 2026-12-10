/** @type {import('next').NextConfig} */

const isProd = process.env.NODE_ENV === "production";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, "") ?? "";

const nextConfig = {
  output: "export",
  reactStrictMode: true,
  trailingSlash: true,
  basePath: basePath || undefined,
  images: { unoptimized: true },
  experimental: {
    cpus: 3,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_URL: isProd ? "https://hdri.codelove.in" : "http://localhost:3000",
  },
};

export default nextConfig;
