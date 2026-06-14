/** @type {import('next').NextConfig} */
const backendOrigin = (
  process.env.NEXT_PUBLIC_BACKEND_ORIGIN ??
  "https://serveurfardc.pythonanywhere.com"
).replace(/\/+$/, "");

const normalizedBackendOrigin = backendOrigin.endsWith("/api")
  ? backendOrigin.slice(0, -4)
  : backendOrigin;

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/backend-api/:path*",
        destination: `${normalizedBackendOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
