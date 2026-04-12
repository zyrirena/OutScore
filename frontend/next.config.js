/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    domains: ['res.cloudinary.com', 'lh3.googleusercontent.com'],
  },
  // Required for Railway deployment
  experimental: {
    serverActions: { allowedOrigins: ['*'] },
  },
};
module.exports = nextConfig;
