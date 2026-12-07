// GitHub normalizes spaces in release asset names to periods, so the public
// download URLs use the normalized file names. GitHub serves these with
// `Content-Disposition: attachment`, which starts the download in place.
export const MAC_DOWNLOAD =
  "https://github.com/damiTheCoder/zoe-landing/releases/download/v1.0.1/Zoe.Studio.Lite_1.0.1_universal.dmg";

// The public 1.0.1 macOS universal build is live. The 1.0.1 Windows MSI is
// still being produced by CI; keep the working 1.0.0 MSI until it is uploaded.
export const WINDOWS_DOWNLOAD =
  "https://github.com/damiTheCoder/zoe-landing/releases/download/v1.0.0/Zoe.Studio.Lite_1.0.0_x64_en-US.msi";

export const GITHUB_REPO = "https://github.com/damiTheCoder/zoe-landing";
export const X_PROFILE = "https://x.com/";
