/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@cardanopay/shared'],
  typedRoutes: true,
};

module.exports = nextConfig;
