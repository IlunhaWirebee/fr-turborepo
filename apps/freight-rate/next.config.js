const { withAxiom } = require('next-axiom');

const nextConfig = {
  images: {
    formats: ['image/webp'],
  },
  experimental: {},
  env: {
    RECOIL_DUPLICATE_ATOM_KEY_CHECKING_ENABLED: 'false',
  },
  trailingSlash: true,
};

module.exports = withAxiom(nextConfig);
