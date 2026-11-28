/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["pdfkit", "exceljs"],
  outputFileTracingIncludes: { "/api/plan/**": ["./assets/fonts/**"], "/**": ["./src/lib/db-url.generated.json"] },
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
};
export default nextConfig;
