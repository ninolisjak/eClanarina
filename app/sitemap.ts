import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Use fixed dates — a `new Date()` lastModified changes on every crawl and
// teaches search engines to ignore the field.
const LANDING_UPDATED = new Date("2026-09-18");
const LEGAL_UPDATED = new Date("2026-07-23");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, lastModified: LANDING_UPDATED, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/registracija`, lastModified: LANDING_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/prijava`, lastModified: LANDING_UPDATED, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/pogoji`, lastModified: LEGAL_UPDATED, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/zasebnost`, lastModified: LEGAL_UPDATED, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/dpa`, lastModified: LEGAL_UPDATED, changeFrequency: "yearly", priority: 0.1 },
  ];
}
