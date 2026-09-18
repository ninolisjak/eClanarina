import "server-only";
import { PNG } from "pngjs";
import { generirajUpnQrMatriko, UPN_QR_ROB, type UpnParams } from "./upn";

/**
 * Generira UPN QR kodo kot PNG buffer (za priponke v e-pošti).
 * Samo za strežniško uporabo — pngjs ni namenjen brskalniku.
 * `scale` = velikost enega modula v pikslih (6 → 510 px, primerno tudi za tisk).
 */
export async function generirajUpnQrPng(p: UpnParams, scale = 6): Promise<Buffer> {
  const qr = generirajUpnQrMatriko(p);
  const size = qr.size;
  const px = (size + UPN_QR_ROB * 2) * scale;
  const png = new PNG({ width: px, height: px });
  png.data.fill(255);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!qr.get(x, y)) continue;
      const x0 = (x + UPN_QR_ROB) * scale;
      const y0 = (y + UPN_QR_ROB) * scale;
      for (let dy = 0; dy < scale; dy++) {
        let idx = ((y0 + dy) * px + x0) * 4;
        for (let dx = 0; dx < scale; dx++) {
          png.data[idx] = 0;
          png.data[idx + 1] = 0;
          png.data[idx + 2] = 0;
          idx += 4;
        }
      }
    }
  }

  return PNG.sync.write(png);
}
