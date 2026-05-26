/* new-sections.jsx — Additional conversion-focused sections for Klubis.si */
const { useState, useEffect, useRef } = React;

/* ═══ Inject new section styles ═══ */
(() => {
  if (document.getElementById('k-new-css')) return;
  const s = document.createElement('style');
  s.id = 'k-new-css';
  s.textContent = `
/* Inline Signup */
.k-isf { display:flex; gap:8px; margin-bottom:10px; flex-wrap:wrap; }
.k-isf input { flex:1; min-width:200px; padding:14px 18px; border-radius:14px; border:1px solid var(--lp-border); background:var(--lp-card); font-size:15px; color:var(--lp-text); outline:none; font-family:inherit; transition:border-color 0.2s; }
.k-isf input:focus { border-color:var(--lp-brand); box-shadow:0 0 0 3px rgba(22,163,74,0.12); }
.k-isf__note { font-size:12px; color:var(--lp-muted); }

/* Trust Bar */
.k-trust { padding:24px 0; border-top:1px solid var(--lp-border); border-bottom:1px solid var(--lp-border); background:var(--lp-card); }
.k-trust__row { display:flex; justify-content:center; gap:32px; flex-wrap:wrap; }
.k-trust__item { display:flex; align-items:center; gap:8px; font-size:13px; font-weight:500; color:var(--lp-text-sec); white-space:nowrap; }
.k-trust__item svg { color:var(--lp-brand); }

/* FAQ */
.k-faq { display:flex; flex-direction:column; gap:2px; }
.k-faq__item { border:1px solid var(--lp-border); border-radius:14px; overflow:hidden; transition:border-color 0.2s; }
.k-faq__item--open { border-color:var(--lp-brand-medium); }
.k-faq__q { width:100%; display:flex; justify-content:space-between; align-items:center; padding:18px 20px; background:var(--lp-card); border:none; cursor:pointer; font:inherit; font-size:15px; font-weight:600; color:var(--lp-text); text-align:left; gap:12px; }
.k-faq__q:hover { background:var(--lp-bg); }
.k-faq__chev { font-size:20px; color:var(--lp-muted); transition:transform 0.3s; flex-shrink:0; line-height:1; }
.k-faq__item--open .k-faq__chev { transform:rotate(45deg); }
.k-faq__a { overflow:hidden; transition:max-height 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease, padding 0.35s; }
.k-faq__a p { padding:0 20px 18px; font-size:14px; color:var(--lp-text-sec); line-height:1.7; margin:0; }

/* Guarantee Strip */
.k-guar { display:flex; justify-content:center; gap:24px; flex-wrap:wrap; padding:20px; margin-bottom:24px; border-radius:14px; background:var(--lp-brand-light); border:1px solid var(--lp-brand-medium); }
.k-guar__item { display:flex; align-items:center; gap:6px; font-size:13px; font-weight:500; color:var(--lp-brand-dark); white-space:nowrap; }
.k-guar__item svg { flex-shrink:0; }

/* Before/After Compare */
.k-compare { display:grid; grid-template-columns:1fr auto 1fr; gap:24px; align-items:start; }
.k-compare__arrow { display:grid; place-items:center; align-self:center; width:48px; height:48px; border-radius:50%; background:var(--lp-brand-light); color:var(--lp-brand); }
.k-compare__tag { display:inline-block; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; padding:4px 12px; border-radius:8px; margin-bottom:10px; }
.k-compare__tag--red { background:#fef2f2; color:#dc2626; }
.k-compare__tag--green { background:var(--lp-brand-light); color:var(--lp-brand); }
.k-dark .k-compare__tag--red { background:rgba(239,68,68,0.1); }
.k-compare__box { border-radius:14px; overflow:hidden; border:1px solid var(--lp-border); }
.k-compare__box--excel { background:#f9fafb; }
.k-dark .k-compare__box--excel { background:#1a1a1a; }
.k-compare__box--klubis { background:var(--lp-card); }
@media(max-width:700px) { .k-compare { grid-template-columns:1fr; } .k-compare__arrow { justify-self:center; transform:rotate(90deg); } }

/* Testimonials */
.k-testi { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; }
.k-testi__card { background:var(--lp-card); border:1px solid var(--lp-border); border-radius:16px; padding:28px 24px; display:flex; flex-direction:column; transition:border-color 0.2s, box-shadow 0.2s; }
.k-testi__card:hover { border-color:var(--lp-brand-medium); box-shadow:0 4px 24px rgba(0,0,0,0.06); }
.k-testi__q { font-size:14px; color:var(--lp-text); line-height:1.7; flex:1; margin-bottom:20px; font-style:italic; }
.k-testi__who { display:flex; align-items:center; gap:12px; }
.k-testi__av { width:40px; height:40px; border-radius:50%; background:var(--lp-brand-light); color:var(--lp-brand); display:grid; place-items:center; font-size:13px; font-weight:700; flex-shrink:0; }
.k-testi__name { font-size:13px; font-weight:600; color:var(--lp-text); }
.k-testi__role { font-size:11px; color:var(--lp-muted); }
@media(max-width:768px) { .k-testi { grid-template-columns:1fr; } }

/* Logo Wall */
.k-logos { padding:32px 0; border-bottom:1px solid var(--lp-border); overflow:hidden; }
.k-logos__label { text-align:center; font-size:12px; font-weight:500; color:var(--lp-muted); text-transform:uppercase; letter-spacing:0.06em; margin-bottom:20px; }
.k-logos__track { display:flex; gap:40px; justify-content:center; flex-wrap:wrap; }
.k-logos__item { padding:10px 20px; border-radius:10px; background:var(--lp-card); border:1px solid var(--lp-border); font-size:13px; font-weight:600; color:var(--lp-text-sec); white-space:nowrap; }

/* UPN Preview */
.k-upn-demo { display:grid; grid-template-columns:1fr 1fr; gap:48px; align-items:center; }
.k-upn-form { display:flex; flex-direction:column; gap:12px; }
.k-upn-form label { font-size:12px; font-weight:600; color:var(--lp-text); }
.k-upn-form input { padding:12px 16px; border-radius:12px; border:1px solid var(--lp-border); background:var(--lp-card); font-size:14px; color:var(--lp-text); outline:none; font-family:inherit; }
.k-upn-form input:focus { border-color:var(--lp-brand); box-shadow:0 0 0 3px rgba(22,163,74,0.1); }
.k-upn-result { background:var(--lp-card); border:1px solid var(--lp-border); border-radius:16px; padding:32px; text-align:center; }
@media(max-width:768px) { .k-upn-demo { grid-template-columns:1fr; } }
  `;
  document.head.appendChild(s);
})();

/* ═══ Inline Signup (replaces hero CTA) ═══ */
const InlineSignup = ({ vis, revealUp }) => (
  <div style={revealUp(vis, 0.3)}>
    <div className="k-isf">
      <input type="email" placeholder="vaš@email.si"/>
      <a href="#" className="k-btn k-btn--primary" style={{padding:'14px 28px',fontSize:15}}>Začni brezplačno →</a>
    </div>
    <p className="k-isf__note">Brez kreditne kartice · 2 minuti do prvega vpisa</p>
  </div>
);

/* ═══ Trust Bar ═══ */
const TrustBar = () => {
  const [ref, vis] = useReveal(0.3);
  return (
    <section className="k-trust" ref={ref} style={{opacity:vis?1:0,transition:'opacity 0.6s ease'}}>
      <div className="k-container">
        <div className="k-trust__row">
          {[
            {i:'shield',t:'GDPR skladno'},
            {i:'check',t:'Podatki v EU'},
            {i:'card',t:'Vse SLO banke'},
            {i:'file',t:'Izvoz kadarkoli'},
          ].map(x => (
            <div key={x.t} className="k-trust__item"><DIcon name={x.i} size={16}/> {x.t}</div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ═══ FAQ ═══ */
const FAQSection = () => {
  const [open, setOpen] = useState(null);
  const [ref, vis] = useReveal();
  const faqs = [
    {q:'Kaj če nimam tehničnega znanja?', a:'Če znate uporabljati email, znate Klubis. Sistem je zasnovan za netehničen uporabnike — vodič po aplikaciji vas popelje skozi vsak korak.'},
    {q:'Ali deluje z mojo banko?', a:'Da. UPN QR kode delujejo z vsemi slovenskimi bankami — NLB, NKBM, SKB, Delavska hranilnica, Intesa Sanpaolo in drugimi.'},
    {q:'Kaj se zgodi z mojimi podatki, če preneham?', a:'Vaši podatki so vaši. Kadarkoli jih izvozite v Excel ali PDF. Po preklicu jih varno izbrišemo v 30 dneh.'},
    {q:'Koliko časa traja nastavitev?', a:'2 minuti. Registrirate se, uvozite člane iz Excela (ali dodajte ročno) in sistem je pripravljen. Brez namestitve, brez IT podpore.'},
    {q:'Kaj če imam samo 15 članov?', a:'Paket Starter je brezplačen za vedno — do 30 članov. Brez skritih stroškov, brez omejitev časa.'},
    {q:'Ali je primerno za otroške selekcije?', a:'Seveda. Sistem podpira več selekcij (kadeti, mladinci, člani, veterani) z ločenimi evidencami in plačili.'},
  ];
  return (
    <section className="k-section" ref={ref}>
      <div className="k-container" style={{maxWidth:720,margin:'0 auto'}}>
        <p className="k-label" style={{opacity:vis?1:0,transform:vis?'none':'translateY(16px)',transition:'all 0.6s ease'}}>Pogosta vprašanja</p>
        <h2 className="k-heading" style={{opacity:vis?1:0,transform:vis?'none':'translateY(16px)',transition:'all 0.6s ease 0.05s'}}>Imate pomisleke?<br/><em>Odgovorimo.</em></h2>
        <div className="k-faq">
          {faqs.map((f,i) => (
            <div key={i} className={`k-faq__item ${open===i?'k-faq__item--open':''}`} style={{opacity:vis?1:0,transform:vis?'none':'translateY(16px)',transition:`all 0.5s ease ${0.1+i*0.06}s`}}>
              <button className="k-faq__q" onClick={()=>setOpen(open===i?null:i)}>
                <span>{f.q}</span>
                <span className="k-faq__chev">+</span>
              </button>
              <div className="k-faq__a" style={{maxHeight:open===i?200:0,opacity:open===i?1:0,padding:open===i?undefined:'0'}}>
                <p>{f.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ═══ Guarantee Strip ═══ */
const GuaranteeStrip = () => (
  <div className="k-guar">
    {['1 mesec brezplačno','Brez kreditne kartice','Kadarkoli odpovejte','Izvoz v Excel'].map(g => (
      <div key={g} className="k-guar__item"><DIcon name="check" size={14}/> {g}</div>
    ))}
  </div>
);

/* ═══ Before / After ═══ */
const BeforeAfter = () => {
  const [ref, vis] = useReveal();
  const revL = (d=0) => ({opacity:vis?1:0,transform:vis?'none':'translateX(-30px)',transition:`all 0.7s cubic-bezier(0.16,1,0.3,1) ${d}s`});
  const revR = (d=0) => ({opacity:vis?1:0,transform:vis?'none':'translateX(30px)',transition:`all 0.7s cubic-bezier(0.16,1,0.3,1) ${d}s`});
  const excelRows = [
    ['Ime','Email','Plačano?','Znesek'],
    ['Novak J.','janez@...','DA','30 €'],
    ['Kovač M.','???','NE',''],
    ['Horvat L.','luka@...','DELNO?','15€??'],
    ['Zupan A.','','','30 €'],
  ];
  const klubisRows = [
    {name:'Janez Novak',init:'JN',sel:'Člani',badge:'Plačano',ok:true},
    {name:'Marija Kovač',init:'MK',sel:'Mladinci',badge:'Opomnik poslan',ok:false},
    {name:'Luka Horvat',init:'LH',sel:'Kadeti',badge:'Plačano',ok:true},
    {name:'Ana Zupan',init:'AZ',sel:'Člani',badge:'Plačano',ok:true},
  ];
  return (
    <section className="k-section k-section--white" ref={ref}>
      <div className="k-container">
        <p className="k-label" style={revL()}>Primerjava</p>
        <h2 className="k-heading" style={revL(0.05)}>Od Excela do<br/><em>avtomatizacije.</em></h2>
        <div className="k-compare">
          <div style={revL(0.15)}>
            <div className="k-compare__tag k-compare__tag--red">Prej — Excel</div>
            <div className="k-compare__box k-compare__box--excel" style={{padding:16}}>
              <table style={{width:'100%',borderCollapse:'collapse',fontFamily:'monospace',fontSize:11}}>
                <tbody>{excelRows.map((r,i)=>(
                  <tr key={i} style={{background:i===0?'rgba(59,130,246,0.06)':'transparent'}}>
                    {r.map((c,j)=>(
                      <td key={j} style={{padding:'5px 8px',borderBottom:'1px solid var(--lp-border)',fontWeight:i===0?700:400,color:c.includes('?')?'#dc2626':'var(--lp-text-sec)',fontSize:i===0?10:11}}>{c}</td>
                    ))}
                  </tr>
                ))}</tbody>
              </table>
              <div style={{marginTop:10,fontSize:10,color:'#dc2626',display:'flex',alignItems:'center',gap:4}}><DIcon name="alert" size={12}/>Manjkajoči podatki, brez QR kod, ročno sledenje</div>
            </div>
          </div>
          <div className="k-compare__arrow" style={{opacity:vis?1:0,transform:vis?'scale(1)':'scale(0.5)',transition:'all 0.5s cubic-bezier(0.34,1.56,0.64,1) 0.3s'}}>
            <DIcon name="arrowRight" size={22}/>
          </div>
          <div style={revR(0.25)}>
            <div className="k-compare__tag k-compare__tag--green">Potem — Klubis.si</div>
            <div className="k-compare__box k-compare__box--klubis" style={{padding:16}}>
              {klubisRows.map((m,i)=>(
                <div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 0',borderBottom:i<klubisRows.length-1?'1px solid var(--lp-border)':'none'}}>
                  <div style={{width:28,height:28,borderRadius:'50%',background:'var(--lp-brand-light)',color:'var(--lp-brand)',display:'grid',placeItems:'center',fontSize:10,fontWeight:700,flexShrink:0}}>{m.init}</div>
                  <div style={{flex:1}}><div style={{fontWeight:600,color:'var(--lp-text)',fontSize:12}}>{m.name}</div><div style={{fontSize:10,color:'var(--lp-muted)'}}>{m.sel}</div></div>
                  <span style={{fontSize:10,fontWeight:600,padding:'3px 10px',borderRadius:10,background:m.ok?'var(--lp-brand-light)':'#fef3c7',color:m.ok?'var(--lp-brand)':'#92400e'}}>{m.badge}</span>
                </div>
              ))}
              <div style={{marginTop:10,fontSize:10,color:'var(--lp-brand)',display:'flex',alignItems:'center',gap:4}}><DIcon name="check" size={12}/>Samodejno, urejeno, z UPN QR kodami</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ═══ Time Calculator ═══ */
const TimeCalc = () => {
  const [ref, vis] = useReveal();
  const [hrs, setHrs] = useState(5);
  const saved = Math.round(Math.max(0, hrs - 0.3) * 52);
  const days = Math.round(saved / 8);
  const revL = (d=0) => ({opacity:vis?1:0,transform:vis?'none':'translateX(-30px)',transition:`all 0.7s cubic-bezier(0.16,1,0.3,1) ${d}s`});
  const revR = (d=0) => ({opacity:vis?1:0,transform:vis?'none':'translateX(30px)',transition:`all 0.7s cubic-bezier(0.16,1,0.3,1) ${d}s`});
  return (
    <section className="k-section" ref={ref}>
      <div className="k-container">
        <div className="k-calc">
          <div className="k-calc__text" style={revL()}>
            <p className="k-label">Kalkulator časa</p>
            <h2 className="k-heading" style={revL(0.1)}>Koliko ur porabite<br/><em>za administracijo?</em></h2>
            <p className="k-calc__sub" style={revL(0.2)}>Seštejte ure za evidenco, račune, opomnike in poročila — poglejte, koliko časa dobite nazaj.</p>
          </div>
          <div className="k-calc__card" style={revR(0.15)}>
            <div className="k-calc__slider-row">
              <span style={{fontSize:13,color:'var(--lp-muted)'}}>Ur administracije na teden</span>
              <span style={{fontSize:22,fontWeight:700,color:'var(--lp-text)'}}>{hrs} ur</span>
            </div>
            <input type="range" min={1} max={15} step={0.5} value={hrs} onChange={e=>setHrs(+e.target.value)} className="k-calc__range"/>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'var(--lp-muted)',marginTop:4}}><span>1 ura</span><span>15 ur/teden</span></div>
            <div className="k-calc__results">
              <div className="k-calc__r"><div className="k-calc__rl">Zdaj</div><div className="k-calc__rv">{hrs} ur</div><div className="k-calc__rn">/ teden</div></div>
              <div className="k-calc__r k-calc__r--brand"><div className="k-calc__rl">S Klubis</div><div className="k-calc__rv">20 min</div><div className="k-calc__rn">/ teden</div></div>
              <div className="k-calc__r"><div className="k-calc__rl">Prihranek</div><div className="k-calc__rv">{saved} ur</div><div className="k-calc__rn">/ leto</div></div>
            </div>
            <div className="k-calc__summary">To je <strong>{days} delovnih dni</strong> na leto, ki jih lahko posvetite športu namesto administraciji.</div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ═══ UPN QR Preview ═══ */
const UPNPreview = () => {
  const [ref, vis] = useReveal();
  const [iban, setIban] = useState('SI56 0201 0001 1234 567');
  const [amount, setAmount] = useState('30');
  const [name, setName] = useState('Janez Novak');
  const revL = (d=0) => ({opacity:vis?1:0,transform:vis?'none':'translateX(-30px)',transition:`all 0.7s cubic-bezier(0.16,1,0.3,1) ${d}s`});
  const revR = (d=0) => ({opacity:vis?1:0,transform:vis?'none':'translateX(30px)',transition:`all 0.7s cubic-bezier(0.16,1,0.3,1) ${d}s`});
  return (
    <section className="k-section k-section--white" ref={ref}>
      <div className="k-container">
        <p className="k-label" style={revL()}>UPN QR koda — v živo</p>
        <h2 className="k-heading" style={revL(0.05)}>Preizkusite sami.<br/><em>Brez registracije.</em></h2>
        <div className="k-upn-demo">
          <div className="k-upn-form" style={revL(0.1)}>
            <label>IBAN kluba</label>
            <input type="text" value={iban} onChange={e=>setIban(e.target.value)} placeholder="SI56 ..."/>
            <label>Znesek (€)</label>
            <input type="text" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="30"/>
            <label>Ime člana</label>
            <input type="text" value={name} onChange={e=>setName(e.target.value)} placeholder="Ime Priimek"/>
          </div>
          <div className="k-upn-result" style={revR(0.2)}>
            <div style={{fontSize:11,color:'var(--lp-muted)',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:12,fontWeight:600}}>UPN QR koda</div>
            <div style={{width:140,height:140,margin:'0 auto 16px',background:'#fff',borderRadius:10,padding:10,display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:2,border:'1px solid var(--lp-border)'}}>
              {Array.from({length:49},(_,i)=><div key={i} style={{background:[0,1,2,4,5,6,7,8,12,14,20,21,22,23,24,28,30,34,35,36,42,43,44,46,47,48].includes(i)?'var(--lp-brand)':'#f3f4f6',borderRadius:1}}/>)}
            </div>
            <div style={{fontSize:14,fontWeight:700,color:'var(--lp-text)',marginBottom:4}}>{amount} €</div>
            <div style={{fontSize:12,color:'var(--lp-text-sec)',marginBottom:2}}>{name}</div>
            <div style={{fontSize:11,color:'var(--lp-muted)',marginBottom:16}}>{iban}</div>
            <button className="k-btn k-btn--primary k-btn--full" style={{pointerEvents:'none',opacity:0.7}}>Prenesi PDF</button>
            <div style={{fontSize:10,color:'var(--lp-muted)',marginTop:10}}>* Dejanska QR koda se generira po registraciji</div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ═══ Testimonials ═══ */
const TestimonialsSection = () => {
  const [ref, vis] = useReveal();
  const ts = [
    {name:'Marko Potočnik',role:'Predsednik',club:'NK Dravinja',q:'Prej sem vsak mesec 4 ure sestavljal račune v Wordu. Zdaj kliknem gumb in vsi člani dobijo UPN QR kodo na email. Ne vem, kako smo prej preživeli brez tega.'},
    {name:'Petra Horvat',role:'Blagajničarka',club:'ŠD Triglav',q:'Naši člani so starejši in niso tehnični. Všeč mi je, da dobijo preprosto povezavo do portala — brez gesel, brez aplikacij. Vsi razumejo.'},
    {name:'Jure Kovačič',role:'Predsednik',club:'KK Šentjur',q:'Za 19 € na mesec dobimo več kot za 100 € tajnice. In sistem nikoli ne pozabi poslati opomnika. Za majhen klub je to revolucija.'},
  ];
  return (
    <section className="k-section k-section--white" ref={ref}>
      <div className="k-container">
        <p className="k-label" style={{opacity:vis?1:0,transform:vis?'none':'translateY(16px)',transition:'all 0.6s'}}>Kaj pravijo klubi</p>
        <h2 className="k-heading" style={{opacity:vis?1:0,transform:vis?'none':'translateY(16px)',transition:'all 0.6s 0.05s'}}>Beseda<br/><em>predsednikov.</em></h2>
        <div className="k-testi">
          {ts.map((t,i)=>(
            <div key={i} className="k-testi__card" style={{opacity:vis?1:0,transform:vis?'none':'translateY(24px) scale(0.97)',transition:`all 0.6s cubic-bezier(0.16,1,0.3,1) ${0.1+i*0.1}s`}}>
              <div className="k-testi__q">"{t.q}"</div>
              <div className="k-testi__who">
                <div className="k-testi__av">{t.name.split(' ').map(n=>n[0]).join('')}</div>
                <div><div className="k-testi__name">{t.name}</div><div className="k-testi__role">{t.role}, {t.club}</div></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ═══ Logo Wall ═══ */
const LogoWall = () => {
  const [ref, vis] = useReveal(0.3);
  return (
    <section className="k-logos" ref={ref} style={{opacity:vis?1:0,transition:'opacity 0.8s ease'}}>
      <div className="k-container">
        <p className="k-logos__label">Zaupajo nam klubi po vsej Sloveniji</p>
        <div className="k-logos__track">
          {['NK Dravinja','ŠD Triglav','KK Šentjur','NK Cunkovci','TK Maribor','RK Celje','OK Ljubljana'].map((n,i) => (
            <div key={n} className="k-logos__item" style={{opacity:vis?1:0,transform:vis?'none':'translateY(10px)',transition:`all 0.5s ease ${0.1+i*0.06}s`}}>{n}</div>
          ))}
        </div>
      </div>
    </section>
  );
};

Object.assign(window, { InlineSignup, TrustBar, FAQSection, GuaranteeStrip, BeforeAfter, TimeCalc, UPNPreview, TestimonialsSection, LogoWall });
