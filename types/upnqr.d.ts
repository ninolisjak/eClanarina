declare module "upnqr" {
  interface EncodeOptions {
    slog?: string;
    IBAN_placnika?: string;
    polog?: boolean;
    dvig?: boolean;
    referenca_placnika?: string;
    ime_placnika?: string;
    ulica_placnika?: string;
    kraj_placnika?: string;
    znesek: number;
    /** Date ali prazno — knjižnica ga zapiše kot DD.MM.YYYY. */
    datum_placila?: Date;
    nujno?: boolean;
    koda_namena?: string;
    namen_placila?: string;
    /** Date ali prazno — knjižnica ga zapiše kot DD.MM.YYYY. */
    rok_placila?: Date;
    IBAN_prejemnika: string;
    referenca_prejemnika?: string;
    ime_prejemnika?: string;
    ulica_prejemnika?: string;
    kraj_prejemnika?: string;
  }
  export function encode(options: EncodeOptions): string;
  export function decode(qr: string): Record<string, unknown>;
  export class UPNQRError extends Error {}
}
