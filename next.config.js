/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Omogoča preverjanje builda, medtem ko dev server teče:
  //   NEXT_DIST_DIR=.next-check npx next build
  // Brez tega bi produkcijski build prepisal .next in podrl delujoč dev server.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

module.exports = nextConfig;
