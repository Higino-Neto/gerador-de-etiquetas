/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: "/gerador-de-etiquetas",
  assetPrefix: "/gerador-de-etiquetas",
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
};

module.exports = nextConfig;
