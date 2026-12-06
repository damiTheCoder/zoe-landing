const explicitUrl = process.env.NEXT_PUBLIC_SITE_URL;
const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const vercelPreview = process.env.VERCEL_URL;

export const siteUrl = explicitUrl
  ? explicitUrl
  : vercelProduction
    ? `https://${vercelProduction}`
    : vercelPreview
      ? `https://${vercelPreview}`
      : "https://zoe-landing.vercel.app";
