/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  env: {
    APP_NAME: 'WA Police License Verification',
    APP_VERSION: '1.0.0',
  },
}

module.exports = nextConfig
