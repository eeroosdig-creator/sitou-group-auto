/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' }],
  },
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/appartements', destination: '/immobilier?type=meuble', permanent: true },
      { source: '/appartements/:id', destination: '/immobilier/:id', permanent: true },
    ];
  },
};
export default nextConfig;
