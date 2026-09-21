"use client";

/**
 * Zadnja obramba: sproži se, kadar odpove že korenski layout. Takrat Tailwind
 * in pisave niso na voljo, zato je stran namenoma napisana z vgrajenim CSS-om.
 */

const css = `
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: #f8fafc;
    color: #0f172a;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  .skatla {
    max-width: 480px;
    width: 100%;
    text-align: center;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    padding: 32px;
  }
  h1 { font-size: 22px; margin: 0 0 8px; }
  p { font-size: 15px; line-height: 1.6; color: #64748b; margin: 0 0 8px; }
  .koda { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 13px; color: #94a3b8; }
  .gumbi { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 24px; }
  button, a.gumb {
    font: inherit;
    font-weight: 600;
    font-size: 15px;
    padding: 12px 20px;
    border-radius: 12px;
    cursor: pointer;
    text-decoration: none;
    border: 1px solid transparent;
  }
  button { background: #16a34a; color: #ffffff; }
  a.gumb { background: #ffffff; border-color: #e2e8f0; color: #0f172a; }
  @media (prefers-color-scheme: dark) {
    body { background: #0e0e0e; color: #f8fafc; }
    .skatla { background: #161616; border-color: rgba(255,255,255,0.1); }
    p { color: #94a3b8; }
    a.gumb { background: #111111; border-color: rgba(255,255,255,0.1); color: #f8fafc; }
  }
`;

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="sl">
      <head>
        <title>Napaka — Klubis</title>
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>
        <div className="skatla">
          <h1>Nekaj je šlo narobe</h1>
          <p>
            Aplikacije trenutno ni bilo mogoče naložiti. Vaši podatki so varni.
            Poskusite znova ali se vrnite čez nekaj minut.
          </p>
          {error.digest && <p className="koda">Koda napake: {error.digest}</p>}
          <div className="gumbi">
            <button onClick={reset}>Poskusi znova</button>
            <a className="gumb" href="/">
              Na domačo stran
            </a>
          </div>
          <p style={{ marginTop: 24 }}>
            Se ponavlja? Pišite nam na <a href="mailto:info@klubis.si">info@klubis.si</a>.
          </p>
        </div>
      </body>
    </html>
  );
}
