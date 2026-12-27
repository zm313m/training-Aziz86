import type { NextConfig } from "next";

const config: NextConfig = {
  // "/" opens the language the visitor last chose; Arabic is the default.
  async redirects() {
    return [
      {
        source: "/",
        has: [{ type: "cookie", key: "lang", value: "en" }],
        destination: "/en",
        permanent: false,
      },
      { source: "/", destination: "/ar", permanent: false },
    ];
  },
};

export default config;
