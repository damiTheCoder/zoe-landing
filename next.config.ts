import type { NextConfig } from "next";

const INSTALLER_BASE =
  "https://bhz4abn8yq9ahj8p.public.blob.vercel-storage.com";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/Lite_Room_mac.dmg",
        destination: `${INSTALLER_BASE}/Lite_Room_mac.dmg`,
      },
      {
        source: "/Lite_Room_windows.msi",
        destination: `${INSTALLER_BASE}/Lite_Room_windows.msi`,
      },
      {
        source: "/Lite_Room_Church_mac.dmg",
        destination: `${INSTALLER_BASE}/Lite_Room_Church_mac.dmg`,
      },
      {
        source: "/Lite_Room_Church_windows.msi",
        destination: `${INSTALLER_BASE}/Lite_Room_Church_windows.msi`,
      },
    ];
  },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
