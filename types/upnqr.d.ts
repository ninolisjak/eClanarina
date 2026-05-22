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
    datum_placila?: string;
    nujno?: boolean;
    koda_namena?: string;
    namen_placila?: string;
    rok_placila?: string;
    IBAN_prejemnika: string;
    referenca_prejemnika?: string;
    ime_prejemnika?: string;
    ulica_prejemnika?: string;
    kraj_prejemnika?: string;
  }
  export function encode(options: EncodeOptions): string;
  export function decode(qr: string): EncodeOptions;
  export class UPNQRError extends Error {}
}

declare module "qrcode" {
  export function toDataURL(text: string, options?: { width?: number; margin?: number }): Promise<string>;
  export function toString(text: string, options?: object): Promise<string>;
}
