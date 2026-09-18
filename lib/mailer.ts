import nodemailer from "nodemailer";

export interface MailAttachment {
  filename: string;
  content: Buffer;
  cid?: string;
}

export interface MailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  attachments?: MailAttachment[];
  fromName?: string;
}

export interface MailerConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  fromName: string;
}

function readConfig(): MailerConfig | null {
  const host = process.env.SMTP_HOST;
  const portRaw = process.env.SMTP_PORT;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const fromName = process.env.SMTP_FROM_NAME || "klubis.si";

  if (!host || !portRaw || !user || !pass) return null;
  const port = parseInt(portRaw, 10);
  if (!Number.isFinite(port)) return null;

  return { host, port, user, pass, fromName };
}

let cachedTransport: nodemailer.Transporter | null = null;

function getTransport(cfg: MailerConfig): nodemailer.Transporter {
  if (cachedTransport) return cachedTransport;
  cachedTransport = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: { user: cfg.user, pass: cfg.pass },
  });
  return cachedTransport;
}

export async function sendMail(opts: MailOptions): Promise<{ ok: true } | { ok: false; error: string }> {
  const cfg = readConfig();
  if (!cfg) {
    return { ok: false, error: "SMTP konfiguracija manjka (SMTP_HOST, SMTP_PORT, EMAIL_USER, EMAIL_PASS)." };
  }

  try {
    const transport = getTransport(cfg);
    await transport.sendMail({
      from: `"${opts.fromName ?? cfg.fromName}" <${cfg.user}>`,
      to: opts.to,
      replyTo: opts.replyTo,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
      attachments: opts.attachments,
    });
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message ?? "Neznana SMTP napaka." };
  }
}

export function isMailerConfigured(): boolean {
  return readConfig() !== null;
}
