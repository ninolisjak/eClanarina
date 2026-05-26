"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";

/* ─── SVG icon set (self-contained, no Lucide dependency) ─── */
type IconName =
  | "home" | "users" | "card" | "search" | "trending" | "alert"
  | "check" | "clock" | "xMark" | "qr" | "arrowRight" | "userPlus"
  | "file" | "send" | "checkCircle" | "xCircle";

function DIcon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    home: <><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    card: <><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></>,
    search: <><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></>,
    trending: <><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></>,
    alert: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4m0 4h.01"/></>,
    check: <polyline points="20 6 9 17 4 12"/>,
    clock: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    xMark: <path d="M18 6 6 18M6 6l12 12"/>,
    qr: <><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M16 16h2v2m3-5v6h-6"/></>,
    arrowRight: <path d="M5 12h14m-7-7 7 7-7 7"/>,
    userPlus: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></>,
    send: <><path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/></>,
    checkCircle: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></>,
    xCircle: <><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6m0-6 6 6"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
         style={{ display: "block", flexShrink: 0 }}>
      {paths[name]}
    </svg>
  );
}

/* ─── Dark theme palette ─── */
const DM = {
  bg: "#111111", card: "#161616", sidebar: "#0e0e0e",
  text: "#f1f5f9", textSec: "#94a3b8", textMuted: "#64748b",
  border: "rgba(255,255,255,0.06)",
  green: "#22c55e", greenBg: "rgba(34,197,94,0.1)", greenDark: "#16a34a",
  amber: "#f59e0b", amberBg: "rgba(245,158,11,0.1)",
  red: "#ef4444", redBg: "rgba(239,68,68,0.1)",
  slate: "#1c1c1c",
};

/* ─── Mock data ─── */
const MEMBERS = [
  { id:1, ime:"Janez",  priimek:"Novak",  email:"janez.novak@email.si",  status:"aktiven",      sel:"Člani",    init:"JN", tip:"mesečna", vpisan:"24.05.2026" },
  { id:2, ime:"Marija", priimek:"Kovač",  email:"marija.kovac@email.si", status:"aktiven",      sel:"Mladinci", init:"MK", tip:"mesečna", vpisan:"20.05.2026" },
  { id:3, ime:"Luka",   priimek:"Horvat", email:"luka.horvat@email.si",  status:"aktiven",      sel:"Kadeti",   init:"LH", tip:"letna",   vpisan:"15.04.2026" },
  { id:4, ime:"Ana",    priimek:"Zupan",  email:"ana.zupan@email.si",    status:"v_mirovanju",  sel:"Člani",    init:"AZ", tip:"mesečna", vpisan:"10.03.2026" },
  { id:5, ime:"Miha",   priimek:"Krajnc", email:"miha.krajnc@email.si",  status:"aktiven",      sel:"Veterani", init:"MK", tip:"letna",   vpisan:"01.02.2026" },
  { id:6, ime:"Eva",    priimek:"Vidmar", email:"eva.vidmar@email.si",   status:"aktiven",      sel:"Mladinci", init:"EV", tip:"mesečna", vpisan:"28.01.2026" },
  { id:7, ime:"Tomaž",  priimek:"Golob",  email:"tomaz.golob@email.si",  status:"neaktiven",    sel:"Člani",    init:"TG", tip:"mesečna", vpisan:"15.01.2026" },
  { id:8, ime:"Nina",   priimek:"Oblak",  email:"nina.oblak@email.si",   status:"aktiven",      sel:"Kadeti",   init:"NO", tip:"letna",   vpisan:"05.01.2026" },
];

const PAYMENTS = [
  { id:1, clan:"Janez Novak",  namen:"Članarina: mesečna", sklic:"1234", znesek:30,  status:"placano",  rok:"15.06.2026" },
  { id:2, clan:"Marija Kovač", namen:"Članarina: mesečna", sklic:"1235", znesek:30,  status:"placano",  rok:"15.06.2026" },
  { id:3, clan:"Luka Horvat",  namen:"Članarina: letna",   sklic:"1236", znesek:250, status:"neplacano",rok:"12.07.2026" },
  { id:4, clan:"Ana Zupan",    namen:"Članarina: mesečna", sklic:"1237", znesek:30,  status:"zapadlo",  rok:"15.04.2026" },
  { id:5, clan:"Miha Krajnc",  namen:"Članarina: letna",   sklic:"1238", znesek:250, status:"placano",  rok:"01.03.2026" },
  { id:6, clan:"Eva Vidmar",   namen:"Članarina: mesečna", sklic:"1239", znesek:30,  status:"neplacano",rok:"15.07.2026" },
];

/* ─── Animated counter ─── */
function AnimatedNum({ target, prefix = "", suffix = "", duration = 1200 }: {
  target: number; prefix?: string; suffix?: string; duration?: number;
}) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        const t0 = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - t0) / duration, 1);
          setVal(Math.round(target * (1 - Math.pow(1 - t, 3))));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target, duration]);
  return <span ref={ref}>{prefix}{val.toLocaleString("sl-SI")}{suffix}</span>;
}

/* ─── Status badge ─── */
type Status = "aktiven" | "v_mirovanju" | "neaktiven" | "placano" | "neplacano" | "zapadlo";
function DemoBadge({ status }: { status: Status | string }) {
  const cfg: Record<string, { l: string; bg: string; fg: string; i: IconName }> = {
    aktiven:     { l: "Aktiven",        bg: DM.greenBg,                     fg: DM.green,   i: "checkCircle" },
    v_mirovanju: { l: "V mirovanju",    bg: DM.amberBg,                     fg: DM.amber,   i: "clock" },
    neaktiven:   { l: "Neaktiven",      bg: "rgba(100,116,139,0.12)",        fg: DM.textMuted, i: "xMark" },
    placano:     { l: "Plačano",        bg: DM.greenBg,                     fg: DM.green,   i: "checkCircle" },
    neplacano:   { l: "Še ni plačano",  bg: "rgba(100,116,139,0.12)",        fg: DM.textSec, i: "clock" },
    zapadlo:     { l: "Zapadlo",        bg: DM.redBg,                       fg: DM.red,     i: "xCircle" },
  };
  const c = cfg[status] ?? { l: status, bg: "rgba(100,116,139,0.12)", fg: DM.textMuted, i: "clock" as IconName };
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"3px 10px", borderRadius:20, background:c.bg, color:c.fg, fontSize:11, fontWeight:500, whiteSpace:"nowrap" }}>
      <DIcon name={c.i} size={12}/> {c.l}
    </span>
  );
}

/* ─── Dark stat card ─── */
function DStat({ label, value, hint, icon, iconBg, iconFg }: {
  label: string; value: React.ReactNode; hint: string; icon: IconName; iconBg: string; iconFg: string;
}) {
  return (
    <div style={{ background:DM.card, border:`1px solid ${DM.border}`, borderRadius:16, padding:"16px 18px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ fontSize:12, color:DM.textMuted, marginBottom:8 }}>{label}</div>
          <div style={{ fontSize:26, fontWeight:700, color:DM.text, letterSpacing:"-0.02em", lineHeight:1, whiteSpace:"nowrap" }}>{value}</div>
          <div style={{ fontSize:11, color:DM.textMuted, marginTop:6 }}>{hint}</div>
        </div>
        <div style={{ width:40, height:40, borderRadius:12, background:iconBg, color:iconFg, display:"grid", placeItems:"center", flexShrink:0 }}>
          <DIcon name={icon} size={18}/>
        </div>
      </div>
    </div>
  );
}

/* ─── Dashboard view ─── */
function DemoDashboard() {
  return (
    <div style={{ padding:"20px 20px 12px" }}>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontSize:20, fontWeight:700, color:DM.text, margin:0 }}>Dober dan, Žan Luka</h2>
        <p style={{ fontSize:12, color:DM.textMuted, margin:"4px 0 0" }}>Tukaj je hiter pregled vašega kluba.</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:18 }}>
        <DStat label="Aktivni člani"   value={<AnimatedNum target={127}/>}            hint="od 142 skupaj v klubu"   icon="users"    iconBg={DM.greenBg} iconFg={DM.green}/>
        <DStat label="Skupaj prejeto"  value={<AnimatedNum target={4280} suffix=" €" />} hint="iz plačanih članarin"  icon="trending" iconBg={DM.greenBg} iconFg={DM.green}/>
        <DStat label="Dolg članov"     value={<AnimatedNum target={680}  suffix=" €" />}  hint="8 zapadlih plačil"     icon="alert"    iconBg={DM.amberBg} iconFg={DM.amber}/>
      </div>
      <h3 style={{ fontSize:14, fontWeight:700, color:DM.text, margin:"0 0 10px" }}>Kaj želite narediti?</h3>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8, marginBottom:18 }}>
        {[
          { icon:"userPlus" as IconName, label:"Dodaj člana", bg:"linear-gradient(135deg,#16a34a,#22c55e)", fg:"#fff" },
          { icon:"qr"       as IconName, label:"UPN plačilo", bg:DM.greenBg, fg:DM.green },
          { icon:"send"     as IconName, label:"Sporočilo",   bg:DM.amberBg, fg:DM.amber },
          { icon:"file"     as IconName, label:"Izvozi",      bg:"rgba(100,116,139,0.12)", fg:DM.textSec },
        ].map(a => (
          <div key={a.label} style={{ background:DM.card, border:`1px solid ${DM.border}`, borderRadius:14, padding:"14px 10px", cursor:"pointer" }}>
            <div style={{ width:32, height:32, borderRadius:10, background:a.bg, color:a.fg, display:"grid", placeItems:"center", marginBottom:8 }}>
              <DIcon name={a.icon} size={15}/>
            </div>
            <div style={{ fontSize:11, fontWeight:600, color:DM.text }}>{a.label}</div>
          </div>
        ))}
      </div>
      <div style={{ background:DM.card, border:`1px solid ${DM.border}`, borderRadius:14, overflow:"hidden" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 16px", borderBottom:`1px solid ${DM.border}` }}>
          <div>
            <div style={{ fontSize:13, fontWeight:700, color:DM.text }}>Vaši člani</div>
            <div style={{ fontSize:10, color:DM.textMuted }}>Najnovejši vpisi</div>
          </div>
          <span style={{ fontSize:10, color:DM.green, cursor:"pointer", display:"flex", alignItems:"center", gap:3, fontWeight:500 }}>
            Vsi člani <DIcon name="arrowRight" size={10}/>
          </span>
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ background:"rgba(255,255,255,0.02)" }}>
              {["Ime in priimek","Selekcija","Status"].map(h => (
                <th key={h} style={{ textAlign:"left", padding:"8px 16px", fontSize:10, color:DM.textMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.04em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MEMBERS.slice(0,4).map(m => (
              <tr key={m.id} style={{ borderTop:`1px solid ${DM.border}` }}>
                <td style={{ padding:"10px 16px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:30, height:30, borderRadius:"50%", background:DM.slate, color:DM.textSec, display:"grid", placeItems:"center", fontSize:10, fontWeight:700, flexShrink:0 }}>{m.init}</div>
                    <div>
                      <div style={{ fontSize:12, fontWeight:600, color:DM.text }}>{m.ime} {m.priimek}</div>
                      <div style={{ fontSize:10, color:DM.textMuted }}>{m.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding:"10px 16px", fontSize:12, color:DM.textSec }}>{m.sel}</td>
                <td style={{ padding:"10px 16px" }}><DemoBadge status={m.status}/></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Člani view ─── */
function DemoClani() {
  const [q, setQ] = useState("");
  const [fil, setFil] = useState<string | null>(null);
  const filtered = MEMBERS.filter(m => {
    if (fil && m.status !== fil) return false;
    if (!q) return true;
    const s = q.toLowerCase();
    return (m.ime + " " + m.priimek).toLowerCase().includes(s) || m.email.toLowerCase().includes(s);
  });
  const counts = {
    all: MEMBERS.length,
    aktiven: MEMBERS.filter(m => m.status === "aktiven").length,
    v_mirovanju: MEMBERS.filter(m => m.status === "v_mirovanju").length,
    neaktiven: MEMBERS.filter(m => m.status === "neaktiven").length,
  };
  const filters = [
    { v: null,          l: `Vsi (${counts.all})` },
    { v: "aktiven",     l: `Aktivni (${counts.aktiven})` },
    { v: "v_mirovanju", l: `V mirovanju (${counts.v_mirovanju})` },
    { v: "neaktiven",   l: `Neaktivni (${counts.neaktiven})` },
  ];
  return (
    <div style={{ padding:"20px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
        <div>
          <h2 style={{ fontSize:20, fontWeight:700, color:DM.text, margin:0 }}>Člani</h2>
          <p style={{ fontSize:12, color:DM.textMuted, margin:"4px 0 0" }}>Vsi člani vašega kluba na enem mestu.</p>
        </div>
        <button style={{ fontSize:12, fontWeight:600, padding:"8px 16px", borderRadius:12, background:DM.green, color:"#fff", border:"none", cursor:"pointer", display:"flex", alignItems:"center", gap:5 }}>
          <DIcon name="userPlus" size={14}/> Dodaj člana
        </button>
      </div>
      <div style={{ background:DM.card, border:`1px solid ${DM.border}`, borderRadius:14, padding:14, marginBottom:12 }}>
        <div style={{ position:"relative", marginBottom:10 }}>
          <div style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:DM.textMuted }}>
            <DIcon name="search" size={15}/>
          </div>
          <input
            type="text"
            placeholder="Poišči člana po imenu ali emailu…"
            value={q}
            onChange={e => setQ(e.target.value)}
            style={{ width:"100%", padding:"10px 10px 10px 36px", borderRadius:12, border:`1px solid ${DM.border}`, background:DM.bg, fontSize:13, color:DM.text, outline:"none", boxSizing:"border-box" }}
          />
        </div>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
          {filters.map(f => (
            <button key={f.l} onClick={() => setFil(f.v)}
              style={{ fontSize:11, fontWeight:500, padding:"4px 10px", borderRadius:14, border:`1px solid ${fil === f.v ? DM.green : DM.border}`, background:fil === f.v ? DM.greenBg : "transparent", color:fil === f.v ? DM.green : DM.textSec, cursor:"pointer" }}>
              {f.l}
            </button>
          ))}
        </div>
      </div>
      <div style={{ background:DM.card, border:`1px solid ${DM.border}`, borderRadius:14, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ background:"rgba(255,255,255,0.02)" }}>
              {["Ime in priimek","Selekcija","Članarina","Status","Vpisan"].map(h => (
                <th key={h} style={{ textAlign:"left", padding:"8px 16px", fontSize:10, color:DM.textMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.04em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(m => (
              <tr key={m.id} style={{ borderTop:`1px solid ${DM.border}` }}>
                <td style={{ padding:"10px 16px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:30, height:30, borderRadius:"50%", background:DM.slate, color:DM.textSec, display:"grid", placeItems:"center", fontSize:10, fontWeight:700, flexShrink:0 }}>{m.init}</div>
                    <div>
                      <div style={{ fontSize:12, fontWeight:600, color:DM.text }}>{m.ime} {m.priimek}</div>
                      <div style={{ fontSize:10, color:DM.textMuted }}>{m.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding:"10px 16px", fontSize:12, color:DM.textSec }}>{m.sel}</td>
                <td style={{ padding:"10px 16px", fontSize:12, color:DM.textMuted }}>{m.tip}</td>
                <td style={{ padding:"10px 16px" }}><DemoBadge status={m.status}/></td>
                <td style={{ padding:"10px 16px", fontSize:11, color:DM.textMuted }}>{m.vpisan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Plačila view ─── */
type Payment = typeof PAYMENTS[number];
function DemoPlacila() {
  const [qr, setQr] = useState<Payment | null>(null);
  const paid   = PAYMENTS.filter(p => p.status === "placano").reduce((s, p) => s + p.znesek, 0);
  const unpaid = PAYMENTS.filter(p => p.status !== "placano").reduce((s, p) => s + p.znesek, 0);
  const pct    = PAYMENTS.length ? Math.round(PAYMENTS.filter(p => p.status === "placano").length / PAYMENTS.length * 100) : 0;
  return (
    <div style={{ padding:"20px", position:"relative" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
        <div>
          <h2 style={{ fontSize:20, fontWeight:700, color:DM.text, margin:0 }}>Plačila</h2>
          <p style={{ fontSize:12, color:DM.textMuted, margin:"4px 0 0" }}>Pregled vseh članarin.</p>
        </div>
        <button style={{ fontSize:12, fontWeight:600, padding:"8px 16px", borderRadius:12, background:DM.green, color:"#fff", border:"none", cursor:"pointer" }}>
          + Novo plačilo
        </button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:14 }}>
        <DStat label="Prejeto"         value={`${paid} €`}   hint={`${PAYMENTS.filter(p=>p.status==="placano").length} plačil`}           icon="checkCircle" iconBg={DM.greenBg} iconFg={DM.green}/>
        <DStat label="Za izterjavo"    value={`${unpaid} €`} hint={`${PAYMENTS.filter(p=>p.status!=="placano").length} odprtih`}           icon="xCircle"     iconBg={DM.redBg}   iconFg={DM.red}/>
        <DStat label="Delež plačanih"  value={`${pct}%`}     hint={`${PAYMENTS.filter(p=>p.status==="placano").length} od ${PAYMENTS.length}`} icon="trending"    iconBg={DM.greenBg} iconFg={DM.green}/>
      </div>
      <div style={{ background:DM.card, border:`1px solid ${DM.border}`, borderRadius:14, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ background:"rgba(255,255,255,0.02)" }}>
              {["Član","Namen","Znesek","Rok","Status",""].map((h, i) => (
                <th key={i} style={{ textAlign:"left", padding:"8px 16px", fontSize:10, color:DM.textMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.04em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PAYMENTS.map(p => (
              <tr key={p.id} style={{ borderTop:`1px solid ${DM.border}` }}>
                <td style={{ padding:"10px 16px", fontSize:12, fontWeight:600, color:DM.text }}>{p.clan}</td>
                <td style={{ padding:"10px 16px", fontSize:11, color:DM.textSec }}>{p.namen}</td>
                <td style={{ padding:"10px 16px", fontSize:13, fontWeight:700, color:DM.text }}>{p.znesek} €</td>
                <td style={{ padding:"10px 16px", fontSize:11, color:DM.textMuted }}>{p.rok}</td>
                <td style={{ padding:"10px 16px" }}><DemoBadge status={p.status}/></td>
                <td style={{ padding:"10px 16px" }}>
                  <button onClick={() => setQr(p)}
                    style={{ fontSize:10, padding:"4px 10px", borderRadius:8, background:DM.greenBg, color:DM.green, border:`1px solid rgba(34,197,94,0.15)`, cursor:"pointer", fontWeight:600, display:"flex", alignItems:"center", gap:4 }}>
                    <DIcon name="qr" size={11}/> QR
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* QR Modal */}
      {qr && (
        <div onClick={() => setQr(null)}
          style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.5)", display:"grid", placeItems:"center", zIndex:100, backdropFilter:"blur(4px)", borderRadius:16 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background:DM.card, borderRadius:16, padding:24, width:240, border:`1px solid ${DM.border}`, boxShadow:"0 20px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <span style={{ fontSize:14, fontWeight:700, color:DM.text }}>UPN QR koda</span>
              <button onClick={() => setQr(null)} style={{ background:"none", border:"none", cursor:"pointer", color:DM.textMuted, padding:0 }}>
                <DIcon name="xMark" size={16}/>
              </button>
            </div>
            <div style={{ textAlign:"center", marginBottom:14 }}>
              <div style={{ fontSize:12, color:DM.textSec }}>{qr.clan}</div>
              <div style={{ fontSize:24, fontWeight:700, color:DM.text, margin:"4px 0" }}>{qr.znesek} €</div>
              <div style={{ fontSize:10, color:DM.textMuted }}>{qr.namen} · Sklic: {qr.sklic}</div>
            </div>
            <div style={{ width:120, height:120, margin:"0 auto 14px", background:"#fff", borderRadius:8, padding:8, display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:2 }}>
              {Array.from({ length:49 }, (_, i) => (
                <div key={i} style={{ background:[0,1,2,4,5,6,7,8,12,14,20,21,22,23,24,28,30,34,35,36,42,43,44,46,47,48].includes(i) ? DM.greenDark : "#f0f0f0", borderRadius:1 }}/>
              ))}
            </div>
            <button style={{ width:"100%", padding:"10px", borderRadius:12, background:DM.green, color:"#fff", fontSize:12, fontWeight:600, border:"none", cursor:"pointer" }}>
              Prenesi PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Toast ─── */
function DemoToast({ msg, vis }: { msg: string; vis: boolean }) {
  return (
    <div style={{ position:"absolute", bottom:12, left:12, right:12, background:DM.green, color:"#fff", padding:"8px 14px", borderRadius:12, fontSize:11, fontWeight:500, display:"flex", alignItems:"center", gap:6, transform:vis ? "translateY(0)" : "translateY(20px)", opacity:vis ? 1 : 0, transition:"all 0.35s ease", zIndex:50, boxShadow:"0 4px 20px rgba(0,0,0,0.25)", pointerEvents:"none" }}>
      <DIcon name="check" size={12}/> {msg}
    </div>
  );
}

/* ─── Main DemoApp ─── */
type View = "dashboard" | "members" | "payments";
const VIEWS: View[] = ["dashboard", "members", "payments"];
const TOAST_MSGS = ["Plačilo prejeto: Janez Novak — 30 €", "Opomnik poslan: 3 članom", "Nov član dodan: Peter Vidmar", "UPN koda prenesena"];

export default function DemoApp() {
  const [view, setView] = useState<View>("dashboard");
  const [toast, setToast] = useState({ vis: false, msg: "" });
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    let i = 0;
    const iv = setInterval(() => {
      setToast({ vis: true, msg: TOAST_MSGS[i % TOAST_MSGS.length] });
      i++;
      setTimeout(() => setToast(t => ({ ...t, vis: false })), 2800);
    }, 7000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (touched) return;
    let idx = 0;
    const iv = setInterval(() => {
      idx = (idx + 1) % 3;
      setView(VIEWS[idx]);
    }, 5000);
    return () => clearInterval(iv);
  }, [touched]);

  const nav = [
    { id: "dashboard" as View, icon: "home"  as IconName, label: "Domov" },
    { id: "members"   as View, icon: "users" as IconName, label: "Člani" },
    { id: "payments"  as View, icon: "card"  as IconName, label: "Plačila" },
  ];

  return (
    <div className="demo-frame" onClick={() => !touched && setTouched(true)} style={{ width: "100%" }}>
      {/* Browser chrome */}
      <div style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 14px", background:DM.sidebar, borderBottom:`1px solid ${DM.border}` }}>
        <div style={{ display:"flex", gap:6 }}>
          <span style={{ width:10, height:10, borderRadius:"50%", background:"#ff5f57", display:"block" }}/>
          <span style={{ width:10, height:10, borderRadius:"50%", background:"#febc2e", display:"block" }}/>
          <span style={{ width:10, height:10, borderRadius:"50%", background:"#28c840", display:"block" }}/>
        </div>
        <div style={{ flex:1, background:DM.bg, borderRadius:6, padding:"5px 14px", fontSize:11, color:DM.textMuted, border:`1px solid ${DM.border}`, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
          app.klubis.si/dashboard
        </div>
      </div>
      {/* App body */}
      <div style={{ display:"flex", height:500 }}>
        {/* Sidebar */}
        <div style={{ width:54, flexShrink:0, background:DM.sidebar, borderRight:`1px solid ${DM.border}`, display:"flex", flexDirection:"column", alignItems:"center", paddingTop:10, gap:2 }}>
          <div style={{ width:30, height:30, marginBottom:10, borderRadius:8, overflow:"hidden" }}>
            <Image src="/klubis_logo2-removebg-preview.png" alt="" width={30} height={30} style={{ objectFit:"contain" }}/>
          </div>
          {nav.map(n => (
            <button key={n.id} onClick={() => { setView(n.id); setTouched(true); }} title={n.label}
              style={{ width:38, height:38, borderRadius:10, display:"grid", placeItems:"center", background:view === n.id ? DM.greenBg : "transparent", color:view === n.id ? DM.green : DM.textMuted, border:"none", cursor:"pointer", transition:"all 0.15s" }}>
              <DIcon name={n.icon} size={18}/>
            </button>
          ))}
        </div>
        {/* Content */}
        <div style={{ flex:1, minWidth:0, overflow:"auto", background:DM.bg, position:"relative" }}>
          <div key={view} className="demo-view-enter">
            {view === "dashboard" && <DemoDashboard/>}
            {view === "members"   && <DemoClani/>}
            {view === "payments"  && <DemoPlacila/>}
          </div>
          <DemoToast msg={toast.msg} vis={toast.vis}/>
        </div>
      </div>
      {/* Interaction hint */}
      {!touched && (
        <div style={{ position:"absolute", bottom:16, left:"50%", transform:"translateX(-50%)", background:"rgba(0,0,0,0.7)", backdropFilter:"blur(8px)", color:"#fff", padding:"6px 16px", borderRadius:20, fontSize:11, fontWeight:600, display:"flex", alignItems:"center", gap:6, pointerEvents:"none", animation:"demoPulse 2s ease-in-out infinite", zIndex:60, whiteSpace:"nowrap" }}>
          Preizkusi interaktivni demo <DIcon name="arrowRight" size={12}/>
        </div>
      )}
    </div>
  );
}
