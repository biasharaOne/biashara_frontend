import path from 'path';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false as const,
  output: 'standalone' as const,
  outputFileTracingRoot: path.resolve(process.cwd(), '../../'),
};

export default withNextIntl(nextConfig);
