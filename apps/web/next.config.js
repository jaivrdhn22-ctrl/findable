/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@findable/shared-types', '@findable/api-client', '@findable/pg-scene'],
};

module.exports = nextConfig;
