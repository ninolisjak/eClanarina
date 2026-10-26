export type PaymentStatus = "placano" | "neplacano" | "delno" | "zapadlo";
export type MemberStatus = "aktiven" | "neaktiven" | "v_mirovanju";

export interface Member {
  id: string;
  ime: string;
  priimek: string;
  email: string;
  telefon: string;
  datumRojstva: string; // YYYY-MM-DD
  selekcija: string;
  status: MemberStatus;
  clanarina: string; // ime tipa članarine
  stanje: number; // dolg ali kredit v EUR (negativno = dolg)
  pridruzen: string; // datum
}

export interface MembershipType {
  id: string;
  ime: string;
  cena: number;
  obdobje: "mesecno" | "dvomesecno" | "letno" | "polletno";
  opis: string;
  steviloClanov: number;
}

export interface Payment {
  id: string;
  clanId: string;
  clanIme: string;
  znesek: number;
  datum: string;
  zapadlost: string;
  sklic: string;
  namen: string;
  status: PaymentStatus;
}

export interface Section {
  id: string;
  ime: string;
  trener: string;
  steviloClanov: number;
  termin: string;
}

export interface ActivityItem {
  id: string;
  type: "placilo" | "clan" | "sporocilo" | "sistem";
  title: string;
  description: string;
  time: string;
}

export const sections: Section[] = [
  { id: "s1", ime: "U13 – nogomet", trener: "Marko Hribar", steviloClanov: 28, termin: "Pon, sre, pet · 17:00" },
  { id: "s2", ime: "U15 – nogomet", trener: "Anže Novak", steviloClanov: 24, termin: "Pon, sre, pet · 18:30" },
  { id: "s3", ime: "U17 – nogomet", trener: "Jure Kovač", steviloClanov: 22, termin: "Tor, čet · 18:00" },
  { id: "s4", ime: "Veterani", trener: "Bojan Zupančič", steviloClanov: 18, termin: "Sre · 20:00" },
  { id: "s5", ime: "Šola nogometa (U9)", trener: "Tina Vrhovec", steviloClanov: 35, termin: "Sob · 10:00" },
];

export const membershipTypes: MembershipType[] = [
  {
    id: "mt1",
    ime: "Letna članarina – mladinci",
    cena: 180,
    obdobje: "letno",
    opis: "Polna letna članarina za vse mladinske selekcije (U9–U17).",
    steviloClanov: 109,
  },
  {
    id: "mt2",
    ime: "Mesečna članarina – mladinci",
    cena: 25,
    obdobje: "mesecno",
    opis: "Mesečno obnavljajoča se članarina za mladinske selekcije.",
    steviloClanov: 18,
  },
  {
    id: "mt3",
    ime: "Letna članarina – veterani",
    cena: 120,
    obdobje: "letno",
    opis: "Članarina za rekreativno skupino veteranov.",
    steviloClanov: 18,
  },
  {
    id: "mt4",
    ime: "Podporni član",
    cena: 50,
    obdobje: "letno",
    opis: "Simbolična letna podpora kluba brez aktivnega treniranja.",
    steviloClanov: 32,
  },
];

export const members: Member[] = [
  { id: "m1", ime: "Luka", priimek: "Kovač", email: "luka.kovac@example.si", telefon: "+386 41 234 567", datumRojstva: "2012-03-14", selekcija: "U13 – nogomet", status: "aktiven", clanarina: "Letna članarina – mladinci", stanje: 0, pridruzen: "2024-09-01" },
  { id: "m2", ime: "Nika", priimek: "Hribar", email: "nika.hribar@example.si", telefon: "+386 31 555 998", datumRojstva: "2010-07-22", selekcija: "U15 – nogomet", status: "aktiven", clanarina: "Letna članarina – mladinci", stanje: -45, pridruzen: "2023-09-10" },
  { id: "m3", ime: "Žan", priimek: "Novak", email: "zan.novak@example.si", telefon: "+386 40 112 233", datumRojstva: "2008-11-05", selekcija: "U17 – nogomet", status: "aktiven", clanarina: "Mesečna članarina – mladinci", stanje: -25, pridruzen: "2022-09-15" },
  { id: "m4", ime: "Maja", priimek: "Zajc", email: "maja.zajc@example.si", telefon: "+386 51 777 123", datumRojstva: "2014-05-30", selekcija: "Šola nogometa (U9)", status: "aktiven", clanarina: "Letna članarina – mladinci", stanje: 0, pridruzen: "2025-01-05" },
  { id: "m5", ime: "Tilen", priimek: "Bogataj", email: "tilen.bogataj@example.si", telefon: "+386 31 800 102", datumRojstva: "2011-09-12", selekcija: "U13 – nogomet", status: "v_mirovanju", clanarina: "Letna članarina – mladinci", stanje: -90, pridruzen: "2023-09-12" },
  { id: "m6", ime: "Eva", priimek: "Petek", email: "eva.petek@example.si", telefon: "+386 41 332 211", datumRojstva: "2009-02-18", selekcija: "U15 – nogomet", status: "aktiven", clanarina: "Letna članarina – mladinci", stanje: 0, pridruzen: "2022-08-29" },
  { id: "m7", ime: "Matej", priimek: "Sušnik", email: "matej.susnik@example.si", telefon: "+386 51 410 020", datumRojstva: "1986-04-08", selekcija: "Veterani", status: "aktiven", clanarina: "Letna članarina – veterani", stanje: 0, pridruzen: "2020-10-01" },
  { id: "m8", ime: "Anja", priimek: "Mlakar", email: "anja.mlakar@example.si", telefon: "+386 40 909 808", datumRojstva: "2013-12-01", selekcija: "U13 – nogomet", status: "aktiven", clanarina: "Letna članarina – mladinci", stanje: -180, pridruzen: "2024-09-01" },
  { id: "m9", ime: "Klemen", priimek: "Vidmar", email: "klemen.vidmar@example.si", telefon: "+386 31 200 300", datumRojstva: "2007-06-25", selekcija: "U17 – nogomet", status: "neaktiven", clanarina: "Mesečna članarina – mladinci", stanje: -75, pridruzen: "2021-09-20" },
  { id: "m10", ime: "Sara", priimek: "Jerman", email: "sara.jerman@example.si", telefon: "+386 41 654 321", datumRojstva: "2014-10-14", selekcija: "Šola nogometa (U9)", status: "aktiven", clanarina: "Letna članarina – mladinci", stanje: 0, pridruzen: "2025-01-12" },
  { id: "m11", ime: "Jaka", priimek: "Trček", email: "jaka.trcek@example.si", telefon: "+386 51 121 212", datumRojstva: "2010-08-19", selekcija: "U15 – nogomet", status: "aktiven", clanarina: "Letna članarina – mladinci", stanje: 0, pridruzen: "2023-09-05" },
  { id: "m12", ime: "Špela", priimek: "Lipnik", email: "spela.lipnik@example.si", telefon: "+386 31 888 111", datumRojstva: "1990-01-23", selekcija: "Veterani", status: "aktiven", clanarina: "Podporni član", stanje: 0, pridruzen: "2019-05-10" },
];

export const payments: Payment[] = [
  { id: "p1", clanId: "m2", clanIme: "Nika Hribar", znesek: 45, datum: "—", zapadlost: "2026-05-15", sklic: "SI00 2026-0002", namen: "Članarina maj 2026", status: "zapadlo" },
  { id: "p2", clanId: "m1", clanIme: "Luka Kovač", znesek: 180, datum: "2026-05-12", zapadlost: "2026-05-15", sklic: "SI00 2026-0001", namen: "Letna članarina 2026", status: "placano" },
  { id: "p3", clanId: "m3", clanIme: "Žan Novak", znesek: 25, datum: "—", zapadlost: "2026-05-20", sklic: "SI00 2026-0003", namen: "Članarina maj 2026", status: "neplacano" },
  { id: "p4", clanId: "m5", clanIme: "Tilen Bogataj", znesek: 90, datum: "2026-04-30", zapadlost: "2026-04-15", sklic: "SI00 2026-0005", namen: "Članarina marec–maj", status: "delno" },
  { id: "p5", clanId: "m8", clanIme: "Anja Mlakar", znesek: 180, datum: "—", zapadlost: "2026-04-30", sklic: "SI00 2026-0008", namen: "Letna članarina 2026", status: "zapadlo" },
  { id: "p6", clanId: "m6", clanIme: "Eva Petek", znesek: 180, datum: "2026-05-08", zapadlost: "2026-05-10", sklic: "SI00 2026-0006", namen: "Letna članarina 2026", status: "placano" },
  { id: "p7", clanId: "m4", clanIme: "Maja Zajc", znesek: 180, datum: "2026-05-15", zapadlost: "2026-05-20", sklic: "SI00 2026-0004", namen: "Letna članarina 2026", status: "placano" },
  { id: "p8", clanId: "m9", clanIme: "Klemen Vidmar", znesek: 75, datum: "—", zapadlost: "2026-04-25", sklic: "SI00 2026-0009", namen: "Mesečna – marec, april, maj", status: "zapadlo" },
  { id: "p9", clanId: "m7", clanIme: "Matej Sušnik", znesek: 120, datum: "2026-05-02", zapadlost: "2026-05-10", sklic: "SI00 2026-0007", namen: "Letna članarina veterani 2026", status: "placano" },
  { id: "p10", clanId: "m11", clanIme: "Jaka Trček", znesek: 180, datum: "2026-05-11", zapadlost: "2026-05-15", sklic: "SI00 2026-0011", namen: "Letna članarina 2026", status: "placano" },
];

export const activity: ActivityItem[] = [
  { id: "a1", type: "placilo", title: "Plačilo prejeto · 180 €", description: "Luka Kovač – Letna članarina 2026", time: "pred 12 min" },
  { id: "a2", type: "clan", title: "Nov član registriran", description: "Sara Jerman se je pridružila selekciji Šola nogometa (U9)", time: "pred 2 urama" },
  { id: "a3", type: "sporocilo", title: "Email opomnik poslan", description: "Poslano 14 staršem z zapadlimi obveznostmi", time: "pred 5 urami" },
  { id: "a4", type: "placilo", title: "Plačilo prejeto · 120 €", description: "Matej Sušnik – Letna članarina veterani 2026", time: "včeraj" },
  { id: "a5", type: "sistem", title: "UPN QR kode generirane", description: "47 novih QR kod za maj 2026 pripravljenih za pošiljanje", time: "včeraj" },
  { id: "a6", type: "clan", title: "Status spremenjen", description: "Tilen Bogataj prestavljen v mirovanje", time: "pred 2 dnevoma" },
];

// 12-mesečni prihodki (EUR)
export const monthlyRevenue: { mesec: string; znesek: number }[] = [
  { mesec: "jun", znesek: 1180 },
  { mesec: "jul", znesek: 720 },
  { mesec: "avg", znesek: 640 },
  { mesec: "sep", znesek: 3850 },
  { mesec: "okt", znesek: 2120 },
  { mesec: "nov", znesek: 1640 },
  { mesec: "dec", znesek: 980 },
  { mesec: "jan", znesek: 2210 },
  { mesec: "feb", znesek: 1840 },
  { mesec: "mar", znesek: 2050 },
  { mesec: "apr", znesek: 2380 },
  { mesec: "maj", znesek: 2740 },
];

// Zneski članarin imajo cente (45,50 €) — zaokroževanje na cela števila je
// v tabeli plačil in v portalu prikazovalo napačen znesek.
export const formatEUR = (value: number) =>
  new Intl.NumberFormat("sl-SI", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

export const formatDate = (iso: string) => {
  if (!iso || iso === "—") return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("sl-SI", { day: "2-digit", month: "2-digit", year: "numeric" });
};
