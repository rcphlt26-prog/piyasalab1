import type { Metadata } from "next";

export const SITE_URL = "https://www.veriakis.com";

type SeoMetadataOptions = {
  title: string;
  description: string;
  pathname: string;
  type?: "website" | "article";
  noindex?: boolean;
};

export function createSeoMetadata({
  title,
  description,
  pathname,
  type = "website",
  noindex = false,
}: SeoMetadataOptions): Metadata {
  const url = new URL(pathname, SITE_URL).toString();
  const socialTitle = `${title} | VeriAkış`;
  const image = "/api/og";

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: socialTitle,
      description,
      url,
      type,
      siteName: "VeriAkış",
      locale: "tr_TR",
      images: [{ url: image, width: 1200, height: 630, alt: socialTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
