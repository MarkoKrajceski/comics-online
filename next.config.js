/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable React Compiler for automatic memoization
  reactCompiler: true,
  experimental: {
    // Enable View Transition API
    viewTransition: true,
  },
  // Optimize for Marvel Rivals-style animations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
}

module.exports = nextConfig