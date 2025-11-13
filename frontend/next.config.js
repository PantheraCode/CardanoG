/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@cardanopay/shared'],
  experimental: {
    typedRoutes: true,
  },
};

module.exports = nextConfig;
