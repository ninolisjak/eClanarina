/**
 * Central SEO constants for the public landing site.
 * Keep keywords here so metadata, JSON-LD and on-page copy stay in sync.
 */

export const SITE_URL = "https://klubis.si";
export const SITE_NAME = "Klubis";

export const SEO_TITLE = "Klubis — Program za upravljanje športnih klubov in članarin";
export const SEO_DESCRIPTION =
  "Klubis je slovenski program za upravljanje športnih klubov in društev: evidenca članov, obračun članarin, UPN QR položnice in avtomatski opomniki. Za nogometne, košarkarske, rokometne in vse ostale klube. Brezplačno do 30 članov.";

/** Sport / club types the product targets — used on the landing page and in JSON-LD. */
export const CLUB_TYPES = [
  { name: "Nogometni klub", slug: "nogomet" },
  { name: "Košarkarski klub", slug: "kosarka" },
  { name: "Rokometni klub", slug: "rokomet" },
  { name: "Odbojkarski klub", slug: "odbojka" },
  { name: "Plavalni klub", slug: "plavanje" },
  { name: "Atletski klub", slug: "atletika" },
  { name: "Teniški klub", slug: "tenis" },
  { name: "Smučarski klub", slug: "smucanje" },
  { name: "Hokejski klub", slug: "hokej" },
  { name: "Kolesarski klub", slug: "kolesarstvo" },
  { name: "Plesni klub", slug: "ples" },
  { name: "Judo / karate klub", slug: "borilne-vescine" },
  { name: "Gimnastično društvo", slug: "gimnastika" },
  { name: "Planinsko društvo", slug: "planinstvo" },
  { name: "Strelsko društvo", slug: "strelstvo" },
  { name: "Športno društvo", slug: "sportno-drustvo" },
] as const;

/** Slovenian keywords — primary market. */
export const KEYWORDS_SL = [
  // core
  "upravljanje kluba",
  "upravljanje športnega kluba",
  "vodenje kluba",
  "vodenje športnega kluba",
  "program za športne klube",
  "programska oprema za klube",
  "aplikacija za športne klube",
  "klubska administracija",
  "administracija kluba",
  "management kluba",
  "klub",
  "športni klub",
  "športno društvo",
  "društvo",
  "program za društva",
  "upravljanje društva",
  "vodenje društva",
  // members
  "evidenca članov",
  "evidenca članstva",
  "članska evidenca",
  "seznam članov",
  "vodenje članov",
  "evidenca članov društva",
  "evidenca članov kluba",
  "portal za člane",
  "selekcije",
  "mladinske selekcije",
  // fees
  "članarina",
  "članarine",
  "obračun članarin",
  "pobiranje članarin",
  "plačilo članarine",
  "neplačane članarine",
  "opomnik za članarino",
  "opomnilo za članarino",
  "položnice za članarino",
  "vadnina",
  // UPN
  "UPN QR",
  "UPN QR koda",
  "UPN nalog",
  "UPN položnica",
  "QR položnica",
  "QR koda za plačilo",
  // club types
  ...CLUB_TYPES.map((c) => c.name.toLowerCase()),
  "nogometni klub program",
  "košarkarski klub evidenca članov",
  "gasilsko društvo evidenca članov",
  "kulturno društvo članarina",
  // brand
  "klubis",
  "klubis.si",
  "eClanarina",
  "e-članarina",
];

/** English keywords — secondary (ex-YU / international searches). */
export const KEYWORDS_EN = [
  "sports club management software",
  "club management software",
  "club management software Slovenia",
  "club management app",
  "sports club administration",
  "membership management software",
  "member management software",
  "membership database",
  "membership fees software",
  "club membership fees",
  "membership billing",
  "membership invoicing",
  "payment reminders for clubs",
  "football club management software",
  "soccer club management software",
  "basketball club management software",
  "handball club software",
  "volleyball club software",
  "swimming club management",
  "tennis club management software",
  "youth sports club software",
  "sports association software",
  "nonprofit membership software",
  "QR code payments Slovenia",
  "UPN QR code",
];

export const KEYWORDS = [...KEYWORDS_SL, ...KEYWORDS_EN];
