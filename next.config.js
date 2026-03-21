/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: "/gerador_de_etiquetas",
  assetPrefix: "/gerador_de_etiquetas/",
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
};

module.exports = nextConfig;
