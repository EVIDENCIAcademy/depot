/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["pdfkit", "exceljs"],
  outputFileTracingIncludes: { "/api/plan/**": ["./assets/fonts/**"] },
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
};
export default nextConfig;
