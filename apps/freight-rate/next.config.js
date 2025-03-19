const { withAxiom } = require("next-axiom");

/**
 * @type {import('@nx/next/plugins/with-nx').WithNxOptions}
 **/
const nextConfig = {
  images: {
    formats: ["image/webp"],
  },
  experimental: {},
  transpilePackages: [],
  env: {
    RECOIL_DUPLICATE_ATOM_KEY_CHECKING_ENABLED: "false",
  },
  trailingSlash: true,
};

module.exports = withAxiom(nextConfig);
