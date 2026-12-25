/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@wenji/three-assets'],
  reactStrictMode: true,
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
