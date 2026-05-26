/* landing-sections.jsx — Klubis.si landing page sections */
const { useState, useEffect, useRef, useCallback } = React;

/* ═══ Scroll reveal hook ═══ */
const useReveal = (threshold = 0.15) => {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVis(true); obs.disconnect(); }
    }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, vis];
};

/* ═══ Reveal variants ═══ */
const revealUp = (vis, delay = 0) => ({
  opacity: vis ? 1 : 0,
  transform: vis ? 'translateY(0)' : 'translateY(32px)',
  transition: `opacity 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
});

const revealLeft = (vis, delay = 0) => ({
  opacity: vis ? 1 : 0,
  transform: vis ? 'translateX(0)' : 'translateX(-40px)',
  transition: `opacity 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
});

const revealRight = (vis, delay = 0) => ({
  opacity: vis ? 1 : 0,
  transform: vis ? 'translateX(0)' : 'translateX(40px)',
  transition: `opacity 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
});

const revealScale = (vis, delay = 0) => ({
  opacity: vis ? 1 : 0,
  transform: vis ? 'scale(1)' : 'scale(0.92)',
  filter: vis ? 'blur(0px)' : 'blur(6px)',
  transition: `opacity 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s, filter 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
});

const revealPop = (vis, delay = 0) => ({
  opacity: vis ? 1 : 0,
  transform: vis ? 'scale(1) translateY(0)' : 'scale(0.85) translateY(16px)',
  transition: `opacity 0.5s cubic-bezier(0.34,1.56,0.64,1) ${delay}s, transform 0.5s cubic-bezier(0.34,1.56,0.64,1) ${delay}s`,
});

/* ═══ Parallax hook ═══ */
const useParallax = (speed = 0.15) => {
  const ref = useRef(null);
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const fn = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const viewCenter = window.innerHeight / 2;
      setOffset((center - viewCenter) * speed);
    };
    window.addEventListener('scroll', fn, { passive: true });
    fn();
    return () => window.removeEventListener('scroll', fn);
  }, [speed]);
  return [ref, offset];
};

/* ═══ Navbar ═══ */
const LandingNavbar = ({ tweaks }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  useEffect(() => {
    const fn = () => {
      setScrolled(window.scrollY > 20);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(h > 0 ? (window.scrollY / h) * 100 : 0);
    };
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return (
    <header className={`k-nav ${scrolled ? 'k-nav--scrolled' : ''}`}>
      <div className="k-nav__progress" style={{ width: `${scrollPct}%` }}></div>
      <div className="k-nav__inner">
        <a href="#" className="k-nav__logo">
          <img src="public/klubis_logo_z_napisom.png" alt="klubis.si" style={{ height: 36 }}/>
        </a>
        <nav className="k-nav__links">
          <a href="#funkcije">Funkcionalnosti</a>
          <a href="#kako-deluje">Kako deluje</a>
          <a href="#cenik">Cenik</a>
          <a href="#" className="k-nav__cta">Prijava za člane</a>
        </nav>
        <button className="k-nav__burger" onClick={() => setOpen(!open)} aria-label="Meni">
          <DIcon name={open ? 'xMark' : 'menu'} size={22}/>
        </button>
      </div>
      {open && (
        <div className="k-nav__mobile">
          <a href="#funkcije" onClick={() => setOpen(false)}>Funkcionalnosti</a>
          <a href="#kako-deluje" onClick={() => setOpen(false)}>Kako deluje</a>
          <a href="#cenik" onClick={() => setOpen(false)}>Cenik</a>
          <a href="#" className="k-nav__cta" onClick={() => setOpen(false)}>Prijava za člane</a>
        </div>
      )}
    </header>
  );
};

/* ═══ Pilot Banner ═══ */
const PilotBanner = () => (
  <div className="k-pilot">
    <DIcon name="rocket" size={14}/>
    <span><strong>Pilot program:</strong> 1 mesec neomejenega dostopa brezplačno za nove klube. <a href="#">Pridruži se →</a></span>
  </div>
);

/* ═══ Hero ═══ */
const HeroSection = ({ tweaks }) => {
  const [ref, vis] = useReveal(0.1);
  const [pRef, pOffset] = useParallax(0.08);
  return (
    <section className="k-hero" ref={ref}>
      <div className="k-hero__inner">
        <div className="k-hero__text" style={revealLeft(vis)}>
          <p className="k-label" style={revealUp(vis, 0.05)}>Središče za športne klube</p>
          <h1 className="k-hero__h1" style={revealUp(vis, 0.1)}>
            Upravljanje kluba<br/>
            <em>*brez*</em> tajnice.
          </h1>
          <p className="k-hero__sub" style={revealUp(vis, 0.2)}>
            Zamenjajte ročno administracijo za avtomatizacijo. Vodite evidenco članov, prejemajte plačila z UPN QR kodami in pošiljajte opomnike — vse v enem sistemu za le <strong>19 €/mesec</strong>.
          </p>
          <div className="k-hero__actions" style={revealUp(vis, 0.3)}>
            <a href="#" className="k-btn k-btn--primary">Začni brezplačno preizkušnjo</a>
            <a href="#funkcije" className="k-btn k-btn--ghost">Poglej kako deluje <DIcon name="arrowRight" size={15}/></a>
          </div>
          <div className="k-hero__pills" style={revealUp(vis, 0.4)}>
            {[{n:'2 min',l:'Postavitev'},{n:'0 €',l:'Skriti stroški'},{n:'1 mes',l:'Brezplačni preizkus'}].map((s,i) => (
              <div key={s.l} className="k-pill" style={revealPop(vis, 0.45 + i * 0.07)}><strong>{s.n}</strong><span className="k-pill__sep"></span>{s.l}</div>
            ))}
          </div>
        </div>
        <div className="k-hero__demo" ref={pRef} style={{ minWidth: 0, overflow: 'hidden', ...revealScale(vis, 0.15), transform: vis ? `translateY(${pOffset}px)` : 'scale(0.92)' }}>
          <DemoApp/>
        </div>
      </div>
    </section>
  );
};

/* ═══ Features ═══ */
const features = [
  { icon: 'users', title: 'Evidenca članov', tag: 'Osnova', desc: 'Uvoz iz Excela, masovno urejanje, razvrstljiva tabela po imenu, selekciji ali statusu. Vse informacije na enem mestu.' },
  { icon: 'qr', title: 'UPN QR kode', tag: 'Plačila', desc: 'Vsak račun dobi svojo UPN QR kodo skladno s slovenskim bančnim standardom. En klik — prenos ali tisk.' },
  { icon: 'mail', title: 'Avtomatski e-opomniki', tag: 'Avtomatizacija', desc: 'Dnevni opomniki za neplačane članarine grejo ven sami. Idempotentni — brez dvojnega pošiljanja.' },
  { icon: 'layout', title: 'Članski portal', tag: 'Portal', desc: 'Člani si ogledajo plačila in prenesejo QR kode prek čarobne povezave — brez gesla, brez aplikacije.' },
  { icon: 'file', title: 'Izvoz Excel & PDF', tag: 'Poročila', desc: 'Poročila z enim klikom. Primerno za revizorje, vodstvo kluba in letne skupščine.' },
];

const FeaturesSection = () => {
  const [ref, vis] = useReveal();
  return (
    <section id="funkcije" className="k-section k-section--white" ref={ref}>
      <div className="k-container">
        <p className="k-label" style={revealLeft(vis)}>Funkcije</p>
        <h2 className="k-heading" style={revealLeft(vis, 0.05)}>
          Vse, kar klub<br/><em>resnično potrebuje.</em>
        </h2>
        <div className="k-features">
          {features.map((f, i) => (
            <div key={f.title} className={`k-feature ${i === 0 ? 'k-feature--wide' : ''}`} style={revealScale(vis, 0.1 + i * 0.08)}>
              <div className="k-feature__icon" style={revealPop(vis, 0.2 + i * 0.08)}><DIcon name={f.icon} size={18}/></div>
              <div className="k-feature__body">
                <div className="k-feature__head">
                  <h3>{f.title}</h3>
                  <span className="k-feature__tag">{f.tag}</span>
                </div>
                <p>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ═══ How it works ═══ */
const HowItWorks = () => {
  const [ref, vis] = useReveal();
  const steps = [
    { num: '01', title: 'Registrirajte klub', desc: 'Odprite račun v 2 minutah. Brez nameščanja, brez kreditne kartice. Takoj dostop do vseh funkcij.' },
    { num: '02', title: 'Dodajte člane', desc: 'Uvozite iz Excela ali dodajte ročno. Sistem samodejno razvrsti po selekcijah in vpiše v evidenco.' },
    { num: '03', title: 'Avtomatizirajte', desc: 'UPN QR kode, samodejni e-opomniki in poročila z enim klikom. Vi se ukvarjate s športom.' },
  ];
  return (
    <section id="kako-deluje" className="k-section" ref={ref}>
      <div className="k-container">
        <p className="k-label" style={revealUp(vis)}>Kako deluje</p>
        <h2 className="k-heading" style={revealUp(vis, 0.05)}>
          Trije koraki do<br/><em>urejenega kluba.</em>
        </h2>
        <div className="k-steps">
          {steps.map((s, i) => (
            <div key={s.num} className="k-step" style={revealUp(vis, 0.15 + i * 0.15)}>
              <div className="k-step__num" style={revealPop(vis, 0.2 + i * 0.15)}>{s.num}</div>
              <h3 className="k-step__title">{s.title}</h3>
              <p className="k-step__desc">{s.desc}</p>
              {i < steps.length - 1 && (
                <div className="k-step__arrow" style={{ opacity: vis ? 0.4 : 0, transition: `opacity 0.5s ease ${0.6 + i * 0.15}s` }}>
                  <DIcon name="arrowRight" size={20}/>
                </div>
              )}
            </div>
          ))}
        </div>
        {/* Animated connecting line */}
        <div className="k-steps__line" style={{ transform: vis ? 'scaleX(1)' : 'scaleX(0)', transition: 'transform 1s cubic-bezier(0.16,1,0.3,1) 0.3s' }}></div>
      </div>
    </section>
  );
};

/* ═══ Pricing ═══ */
const tiers = [
  { name:'Starter', price:'Brezplačno', note:'za vedno', members:'do 30 članov', features:['Evidenca članov','UPN QR kode','Excel izvoz','1 administrator'], cta:'Začni brezplačno', hi:false },
  { name:'Klub', price:'19 €', note:'/ mesec', members:'do 50 članov', pilot:true, features:['Vse iz Starter','Avtomatski e-opomniki','Članski portal','PDF izvoz','2 administratorja'], cta:'Začni pilot program', hi:true },
  { name:'Klub+', price:'39 €', note:'/ mesec', members:'do 150 članov', features:['Vse iz Klub','Več selekcij','Napredna poročila','5 administratorjev'], cta:'Začni z Klub+', hi:false },
  { name:'Pro', price:'79 €', note:'/ mesec', members:'150+ članov', features:['Vse iz Klub+','Neomejene selekcije','Prednostna podpora','Neomejeni administratorji'], cta:'Kontaktirajte nas', hi:false },
];

const PricingSection = () => {
  const [ref, vis] = useReveal();
  return (
    <section id="cenik" className="k-section" ref={ref}>
      <div className="k-container">
        <p className="k-label" style={revealUp(vis)}>Cenik</p>
        <h2 className="k-heading" style={revealUp(vis, 0.05)}>
          Pregleden in<br/><em>brez presenečenj.</em>
        </h2>
        {/* Pilot callout */}
        <div className="k-pilot-card" style={revealRight(vis, 0.1)}>
          <div className="k-pilot-card__icon"><DIcon name="rocket" size={18}/></div>
          <div className="k-pilot-card__text">
            <strong style={{display:'block'}}>Pilot program za nove klube</strong>
            <span>Registrirajte se in dobite <strong>1 mesec neomejenega dostopa</strong> do vseh funkcij — brez kreditne kartice, brez obvez.</span>
          </div>
          <a href="#" className="k-btn k-btn--primary k-btn--sm">Pridruži se →</a>
        </div>
        <div className="k-pricing">
          {tiers.map((t, i) => (
            <div key={t.name} className={`k-price-card ${t.hi ? 'k-price-card--hi' : ''}`} style={revealUp(vis, 0.2 + i * 0.1)}>
              {t.hi && <div className="k-price-card__badge">Priporočeno</div>}
              {t.pilot && <div className="k-price-card__pilot">1 mes brezplačno ↗</div>}
              <div className="k-price-card__name">{t.name}</div>
              <div className="k-price-card__price">
                <span className="k-price-card__amount">{t.price}</span>
                <span className="k-price-card__note">{t.note}</span>
              </div>
              <div className="k-price-card__members">{t.members}</div>
              <ul className="k-price-card__features">
                {t.features.map(f => <li key={f}><DIcon name="check" size={13}/> {f}</li>)}
              </ul>
              <a href="#" className={`k-btn ${t.hi ? 'k-btn--primary' : 'k-btn--outline'} k-btn--full`}>{t.cta}</a>
            </div>
          ))}
        </div>
        <p className="k-pricing__note" style={revealUp(vis, 0.6)}>Brez skritih stroškov. Kadarkoli odpovejte.</p>
      </div>
    </section>
  );
};

/* ═══ Final CTA ═══ */
const FinalCTA = () => {
  const [ref, vis] = useReveal();
  return (
    <section className="k-cta" ref={ref}>
      <div className="k-cta__glow" aria-hidden="true" style={{ opacity: vis ? 1 : 0, transition: 'opacity 1.2s ease 0.2s' }}></div>
      <div className="k-container k-cta__inner">
        <p className="k-label k-label--light" style={revealUp(vis)}>Pilot program</p>
        <h2 className="k-cta__h2" style={revealUp(vis, 0.1)}>
          Registrirajte klub danes,<br/><em>brezplačno za cel mesec.</em>
        </h2>
        <p className="k-cta__sub" style={revealUp(vis, 0.2)}>Neomejen dostop do vseh funkcij. Brez kreditne kartice. Brez tveganja.</p>
        <div style={revealPop(vis, 0.3)}>
          <a href="#" className="k-btn k-btn--primary k-btn--lg">Začni pilot program →</a>
        </div>
      </div>
    </section>
  );
};

/* ═══ Footer ═══ */
const LandingFooter = () => {
  const [ref, vis] = useReveal(0.1);
  return (
    <footer className="k-footer" ref={ref}>
      <div className="k-container">
        <div className="k-footer__top" style={revealUp(vis)}>
          <div>
            <a href="#" className="k-footer__logo">
              <img src="public/klubis_logo_z_napisom.png" alt="klubis.si" style={{ height: 28 }}/>
            </a>
            <p className="k-footer__desc">Upravljanje članov in članarin za vaš klub.</p>
          </div>
          <nav className="k-footer__links">
            <a href="#funkcije">Funkcije</a>
            <a href="#cenik">Cenik</a>
            <a href="#">Prijava</a>
            <a href="#">Registracija</a>
          </nav>
        </div>
        <div className="k-footer__bottom" style={revealUp(vis, 0.1)}>
          <span>© 2026 klubis.si</span>
          <span className="k-footer__gdpr"><DIcon name="shield" size={12}/> Podatki shranjeni v EU · Skladno z GDPR</span>
        </div>
      </div>
    </footer>
  );
};

/* ═══ Savings Calculator ═══ */
const SavingsCalc = () => {
  const [ref, vis] = useReveal();
  const [cost, setCost] = useState(100);
  const plan = 19;
  const saving = Math.max(0, cost - plan) * 12;
  const pct = cost > 0 ? Math.round(saving / (cost * 12) * 100) : 0;
  return (
    <section className="k-section" ref={ref}>
      <div className="k-container">
        <div className="k-calc">
          <div className="k-calc__text" style={revealLeft(vis)}>
            <p className="k-label">Kalkulator prihrankov</p>
            <h2 className="k-heading" style={revealLeft(vis, 0.1)}>Koliko vas stane<br/><em>administracija?</em></h2>
            <p className="k-calc__sub" style={revealLeft(vis, 0.2)}>Prilagodite znesek in preverite, koliko prihranite z zamenjavo ročnega dela z klubis.si.</p>
          </div>
          <div className="k-calc__card" style={revealRight(vis, 0.15)}>
            <div className="k-calc__slider-row">
              <span style={{fontSize:13,color:'var(--lp-muted)'}}>Mesečni strošek tajnice</span>
              <span style={{fontSize:22,fontWeight:700,color:'var(--lp-text)',fontVariantNumeric:'tabular-nums'}}>{cost} €</span>
            </div>
            <input type="range" min={0} max={500} step={10} value={cost} onChange={e=>setCost(+e.target.value)} className="k-calc__range"/>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'var(--lp-muted)',marginTop:4}}>
              <span>0 €</span>
              <span style={{display:'flex',alignItems:'center',gap:4}}>
                <span className="k-calc__tip">100 €+ tipično za tajnico</span> 500 €/mes
              </span>
            </div>
            <div className="k-calc__results">
              <div className="k-calc__r"><div className="k-calc__rl">Zdaj</div><div className="k-calc__rv">{cost} €</div><div className="k-calc__rn">/ mesec</div></div>
              <div className="k-calc__r k-calc__r--brand"><div className="k-calc__rl">klubis.si</div><div className="k-calc__rv">{plan} €</div><div className="k-calc__rn">/ mesec</div></div>
              <div className="k-calc__r"><div className="k-calc__rl">Prihranek</div><div className="k-calc__rv">{saving} €</div><div className="k-calc__rn">/ leto</div></div>
              <div className="k-calc__r"><div className="k-calc__rl">Čas</div><div className="k-calc__rv">{hoursPerYear}h</div><div className="k-calc__rn">/ leto</div></div>
            </div>
            {saving > 0 ? (
              <div className="k-calc__summary">Prihranite <strong>{pct}%</strong> stroškov administracije — to je <strong>{saving} €</strong> in <strong>~{hoursPerYear} ur</strong> letno.</div>
            ) : (
              <div className="k-calc__summary k-calc__summary--muted">Postavite znesek nad 19 € za prikaz prihranka.</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

Object.assign(window, { LandingNavbar, PilotBanner, HeroSection, FeaturesSection, HowItWorks, PricingSection, FinalCTA, LandingFooter, SavingsCalc, useReveal, DIcon });
