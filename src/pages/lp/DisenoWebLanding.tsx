import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight, Phone, Star, Check, MapPin, Handshake, MessageCircle,
  ShieldCheck, LayoutTemplate, Clock,
} from 'lucide-react';
import { SeoHead } from '../../components/SeoHead';
import { HeroQuoteFormEs } from '../../components/HeroQuoteFormEs';
import { testimonials } from '../../components/TestimonialsSection';
import { trackEvent } from '../../lib/analytics';
import './notebook.css';

// ─────────────────────────────────────────────────────────────────────────────
// Spanish Google Ads landing page for the "Diseño Web (ES)" ad group (/lp/diseno-web).
// Same structure, facts and tracking as /lp/web-design (WebDesignAdsLanding), written in
// Spanish for Valley business owners. noindex: paid traffic only.
// Reviews are shown as written on Google (English). The phone line is answered in English,
// so the page offers a Spanish callback through the form.
// ─────────────────────────────────────────────────────────────────────────────

const PAGE = '/lp/diseno-web';
const PHONE_TEL = '+15597853834';
const PHONE_SHOWN = '(559) 785-3834';
const SOURCE = 'Ads LP Diseno Web ES';
const REVIEWS_URL = 'https://www.google.com/maps?cid=5709723330865512710';
const MAPS_URL = 'https://www.google.com/maps/place/Boostify+USA+Web+Design+%26+SEO/@36.8250248,-119.8709754,17z/data=!3m2!1e3!4b1!4m6!3m5!1s0x809479893e14f2eb:0x4f3d031e35ffc106!8m2!3d36.8250248!4d-119.8684005!16s%2Fg%2F11cmpmyllw';
const MAP_EMBED = 'https://maps.google.com/maps?q=Boostify%20USA%20Web%20Design%20%26%20SEO%2C%206362%20N%20Figarden%20Dr%20%23118%2C%20Fresno%2C%20CA%2093722&z=14&output=embed&hl=es';

const goQuote = (where: string) => {
  trackEvent('lp_cta_click', { where, page: PAGE });
  document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
};

const callClick = (where: string) => trackEvent('lp_call_click', { where, page: PAGE });

// ─── Small drawn pieces ──────────────────────────────────────────────────────

function Scribble({ children }: { children: ReactNode }) {
  return <span className="nb-mark">{children}</span>;
}

function Tape({ className = '', tone = 'orange', rotate = -4 }: { className?: string; tone?: 'orange' | 'gray' | 'light'; rotate?: number }) {
  const t = tone === 'gray' ? 'nb-tape--gray' : tone === 'light' ? 'nb-tape--light' : '';
  return <span aria-hidden="true" className={`nb-tape ${t} ${className}`} style={{ transform: `rotate(${rotate}deg)` }} />;
}

function Stars({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <span className="inline-flex gap-0.5 text-[#FFA400]" aria-label="5 de 5 estrellas">
      {[0, 1, 2, 3, 4].map(i => <Star key={i} className={className} fill="currentColor" strokeWidth={0} />)}
    </span>
  );
}

function BigCTA({ where, dark = false }: { where: string; dark?: boolean }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative w-full sm:w-auto">
        <button type="button" onClick={() => goQuote(where)} className="nb-btn cta-shine w-full sm:w-auto px-6 md:px-12 py-4 md:py-5">
          <span className="flex flex-col items-center leading-none">
            <span className="nb-display text-[1.3rem] md:text-[1.7rem] font-extrabold tracking-[-0.025em]">Pedir mi cotización gratis</span>
            <span className="mt-2 text-[13px] md:text-sm font-semibold text-white/85">Victor le regresa la llamada en español</span>
          </span>
          <ArrowRight className="cta-arrow w-6 h-6 shrink-0" strokeWidth={2.75} />
        </button>
      </div>
      <p className={`sm:hidden mt-3.5 text-[13px] font-medium ${dark ? 'text-white/70' : 'text-gray'}`}>Desde $1,995 · 3 a 5 semanas · Sin contrato</p>
      <div className={`hidden sm:flex mt-4 flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] ${dark ? 'text-white/70' : 'text-gray'}`}>
        <span className="inline-flex items-center gap-1.5"><LayoutTemplate className="w-4 h-4 text-orange" /><b className={dark ? 'text-white' : 'text-dark'}>Precio:</b> desde $1,995</span>
        <span className={`hidden sm:block h-4 w-px ${dark ? 'bg-white/20' : 'bg-gray-light'}`} />
        <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4 text-orange" /><b className={dark ? 'text-white' : 'text-dark'}>Tiempo:</b> 3 a 5 semanas</span>
        <span className={`hidden sm:block h-4 w-px ${dark ? 'bg-white/20' : 'bg-gray-light'}`} />
        <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-orange" /><b className={dark ? 'text-white' : 'text-dark'}>Contrato:</b> ninguno</span>
      </div>
    </div>
  );
}

function Cover({ glows = 'default' }: { glows?: 'default' | 'center' }) {
  return (
    <>
      <img src="/lp/ink-cover.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" className="nb-cover__tex" />
      {glows === 'center' ? (
        <span className="hidden md:block nb-cover__glow left-1/2 -translate-x-1/2 -top-40 w-[52rem] h-[26rem] bg-orange/20" />
      ) : (
        <>
          <span className="hidden md:block nb-cover__glow -left-32 top-10 w-[34rem] h-[22rem] bg-orange/15" />
          <span className="hidden md:block nb-cover__glow -right-40 bottom-0 w-[30rem] h-[20rem] bg-[#FFA400]/10" />
        </>
      )}
      <span aria-hidden="true" className="absolute inset-0 wk-grain opacity-60 -z-[1]" />
    </>
  );
}

// ─── Page chrome ─────────────────────────────────────────────────────────────

function MobileBar() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const on = () => {
      const formOnScreen = ['quote', 'quote-final'].some(id => {
        const r = document.getElementById(id)?.getBoundingClientRect();
        return r ? r.top < window.innerHeight && r.bottom > 0 : false;
      });
      setVisible(window.scrollY > 520 && !formOnScreen);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);
  const btn = 'h-12 inline-flex items-center justify-center gap-1.5 rounded-xl text-[15px] font-bold';
  return (
    <>
      <div
        className={`md:hidden fixed inset-x-0 bottom-0 z-40 bg-dark shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.45)] transition-transform duration-300 ${visible ? 'translate-y-0' : 'translate-y-[110%]'}`}
        style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
        aria-hidden={!visible}
      >
        <div className="flex items-center gap-2 px-3 pt-2.5">
          <a href={`tel:${PHONE_TEL}`} tabIndex={visible ? 0 : -1} onClick={() => callClick('mobile_bar')} className={`${btn} px-4 border border-white/25 text-white`}>
            <Phone size={17} strokeWidth={2.5} /> Llamar
          </a>
          <button type="button" tabIndex={visible ? 0 : -1} onClick={() => goQuote('mobile_bar')} className={`${btn} nb-btn cta-shine flex-1`}>
            Pedir cotización gratis <ArrowRight size={17} strokeWidth={2.75} />
          </button>
        </div>
      </div>
      <div className="md:hidden bg-dark" style={{ height: 'calc(70px + env(safe-area-inset-bottom))' }} aria-hidden="true" />
    </>
  );
}

// ─── Sections ────────────────────────────────────────────────────────────────

function DeviceShot({ slug, alt }: { slug: string; alt: string }) {
  return (
    <img
      src={`/lp/work/${slug}.webp?v=8`}
      alt={alt}
      width={1440}
      height={1080}
      loading="lazy"
      decoding="async"
      className="w-full h-auto rounded-2xl"
    />
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-white">
      <div aria-hidden="true" className="md:hidden absolute inset-0 pointer-events-none opacity-[0.4]" style={{ backgroundImage: 'url(/hero-bg-pattern-micro.webp)', backgroundSize: '100% auto', backgroundPosition: 'center top', backgroundRepeat: 'repeat-y' }} />
      <div aria-hidden="true" className="hidden md:block absolute inset-x-0 top-0 h-[1000px] pointer-events-none opacity-[0.4]" style={{ backgroundImage: 'url(/hero-bg-pattern-micro.webp)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} />
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 35%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.7) 40%, rgba(255,255,255,0) 100%)' }} />

      {/* Top strip */}
      <div className="relative z-10 bg-dark text-white">
        <div className="max-w-6xl mx-auto px-5 py-2.5 flex items-center justify-center gap-2 text-xs font-bold tracking-[0.04em] text-center whitespace-nowrap">
          <span className="text-orange">Hablamos español</span>
          <span className="text-white/30">/</span>
          <span>Desde $1,995</span>
          <span className="hidden sm:inline text-white/30">/</span>
          <span className="hidden sm:inline">Sin contrato</span>
        </div>
      </div>

      <header className="relative z-10 max-w-6xl mx-auto px-5 lg:px-10 pt-5 flex items-center justify-between">
        <Link to="/" aria-label="Boostify USA">
          <img src="/Group-116.webp" alt="Boostify USA" width={1184} height={152} className="h-6 md:h-7 w-auto" />
        </Link>
        <a href={`tel:${PHONE_TEL}`} onClick={() => callClick('header')} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-dark ring-1 ring-dark/10 shadow-sm hover:ring-orange/40">
          <Phone className="w-4 h-4 text-orange" strokeWidth={2.5} />
          <span className="hidden sm:inline">{PHONE_SHOWN}</span><span className="sm:hidden">Llamar</span>
        </a>
      </header>

      <div className="relative z-10 max-w-6xl mx-auto px-5 lg:px-10 pt-8 md:pt-12 pb-14 md:pb-20">
        <div className="flex justify-center">
          <a href={REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 rounded-full bg-white pl-1.5 pr-4 py-1.5 ring-1 ring-dark/10 shadow-sm text-[13px]">
            <span className="inline-flex items-center gap-1 rounded-full bg-dark text-white px-2.5 py-1 text-xs font-extrabold"><Star className="w-3.5 h-3.5 text-[#FFA400]" fill="currentColor" strokeWidth={0} />5.0</span>
            <span className="font-semibold text-dark">en Google</span>
            <span className="h-4 w-px bg-gray-light" />
            <img src="/1733568683912.jpg" alt="" width={200} height={200} className="w-6 h-6 rounded-full object-cover ring-2 ring-white" />
            <span className="text-gray font-medium">En Fresno desde 2014</span>
          </a>
        </div>

        <div className="relative mt-7 text-center">
          <h1 className="nb-display font-extrabold text-[2.45rem] leading-[1.0] sm:text-6xl md:text-[4.6rem] text-dark">
            Páginas web para su negocio
            <span className="block mt-1 italic text-orange"><Scribble>hechas aquí en Fresno</Scribble></span>
          </h1>
          <p className="nb-display [text-wrap:balance] mt-4 md:mt-5 text-[1.3rem] md:text-[1.9rem] font-bold leading-tight tracking-[-0.025em] text-dark">
            con alguien que le explica <span className="nb-hl whitespace-nowrap">todo en español.</span>
          </p>
          <p className="mt-4 mx-auto max-w-[38rem] text-[16px] md:text-lg leading-relaxed text-gray font-medium">
            Páginas web a la medida desde $1,995. Nosotros la diseñamos, escribimos el contenido y la programamos. Queda lista en 3 a 5 semanas, y es de usted.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 lg:hidden">
            <button type="button" onClick={() => goQuote('hero_mobile')} className="nb-btn cta-shine w-full sm:w-auto px-7 h-14 text-[17px] font-bold">
              Pedir mi cotización gratis <ArrowRight className="cta-arrow w-5 h-5" strokeWidth={2.75} />
            </button>
            <a href={`tel:${PHONE_TEL}`} onClick={() => callClick('hero_mobile')} className="inline-flex items-center gap-2 h-14 px-6 font-bold text-dark">
              <Phone className="w-4 h-4 text-orange" strokeWidth={2.5} /> {PHONE_SHOWN}
            </a>
          </div>
        </div>

        <div className="mt-7 md:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7">
            <img src="/lp/work/hero-devices.webp?v=12" alt="La página de The Hmong Inc. en una MacBook y un iPhone, hecha por Boostify" width={1440} height={925} fetchPriority="high" decoding="async" className="relative max-w-none w-[119.5%] -m-[9.75%] h-auto" />
            <p className="mt-3 text-sm text-gray">
              <span className="font-semibold text-dark">The Hmong Inc.</span>, Fresno. En computadora y en celular. La hicimos nosotros.
            </p>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative mt-9 lg:mt-8 rounded-xl shadow-[0_30px_60px_-30px_rgba(17,17,17,0.35)]">
              <HeroQuoteFormEs formId="quote" source={SOURCE} note="Sin contrato. Desde $1,995." />
            </div>
            <div className="mt-5 flex items-center justify-center gap-2 text-sm text-gray">
              <span>¿Prefiere hablar?</span>
              <a href={`tel:${PHONE_TEL}`} onClick={() => callClick('hero_form')} className="font-bold text-dark underline decoration-orange/40 underline-offset-4 hover:text-orange">Llame al {PHONE_SHOWN}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const PROBLEMS = [
  { said: '¿A qué hora abren?', cost: 'Su página debería contestar eso. Casi nadie llama para preguntar. Se van con el siguiente resultado.' },
  { said: 'No encontré su número.', cost: 'En el celular no hay un botón para llamar, así que le llaman a otro.' },
  { said: 'El muchacho que nos hizo la página ya no contesta.', cost: 'No hay quién cambie un precio, arregle el formulario o mantenga la página funcionando.' },
];

function Problems() {
  return (
    <section className="relative bg-white py-14 md:py-28 px-5 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="text-center">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02] text-dark">
            Si su página web suena así,
            <span className="block">le está costando llamadas</span>
          </h2>
        </div>
        <div className="mt-9 md:mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7">
          {PROBLEMS.map((p, i) => (
            <div key={p.said} className="nb-wobble" style={{ ['--r' as string]: ['-1.2deg', '0.9deg', '-0.6deg'][i] }}>
              <div className="nb-sheet nb-paper nb-spiral nb-spiral--sm pl-9 pr-6 pt-9 pb-7 h-full">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-orange">Lo que oímos por teléfono</p>
                <p className="nb-display mt-3 text-[1.55rem] font-bold leading-[1.15] text-dark">"{p.said}"</p>
                <div className="nb-sticky mt-5 px-4 pt-3 pb-6">
                  <p className="nb-hand text-[1.4rem] leading-none text-orange-deep">lo que le cuesta</p>
                  <p className="mt-1.5 text-[14.5px] leading-snug text-dark/80 font-medium">{p.cost}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const WORK = [
  { slug: 'apex-films', name: 'Apex Films', what: 'Polarizado y protección de pintura', city: 'Fresno' },
  { slug: 'triple-c-pressure-washing', name: 'Triple C Pressure Washing', what: 'Lavado a presión de casas y negocios', city: 'Fresno' },
  { slug: 'pro-one-design', name: 'Pro One Design', what: 'Tienda en línea de suspensiones, con buscador por modelo', city: 'Madera' },
  { slug: 'sequoia-air-co', name: 'Sequoia Air Co.', what: 'Aire acondicionado y calefacción: nombre, logo y página nuevos', city: 'Fresno' },
  { slug: 'green-and-clean', name: 'Green & Clean', what: 'Contratista general y jardinería', city: 'Selma' },
  { slug: 'fresno-management-company', name: 'Fresno Management Company', what: 'Administración de propiedades', city: 'Fresno' },
];

function Work() {
  return (
    <section id="work" className="nb-cover scroll-mt-4 py-14 md:py-28 px-5">
      <Cover />
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02]">Páginas que hemos hecho para negocios del Valle</h2>
        </div>
        <ul className="mt-9 md:mt-12 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-10 md:gap-x-8 md:gap-y-14">
          {WORK.map(w => (
            <li key={w.slug}>
              <DeviceShot slug={w.slug} alt={`La página de ${w.name} en un iPad`} />
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <h3 className="font-extrabold text-[1.1rem] md:text-xl">{w.name}</h3>
                <span className="shrink-0 text-sm text-white/50">{w.city}</span>
              </div>
              <p className="mt-1 text-[15px] text-white/65">{w.what}</p>
            </li>
          ))}
        </ul>
        <div className="mt-12 md:mt-16"><BigCTA where="after_work" dark /></div>
      </div>
    </section>
  );
}

const LOCAL_NOTES = [
  { icon: MessageCircle, t: 'Hablamos español', b: 'Victor, el dueño, habla español. Puede llevar su proyecto en español de principio a fin.', tone: 'orange' },
  { icon: MapPin, t: 'Pase a la oficina', b: '6362 N Figarden Dr. #118, cerca de Herndon y Bullard. Puede llegar sin cita.', tone: 'white' },
  { icon: Handshake, t: 'O vamos con usted', b: 'Nos vemos en su negocio, en su oficina o donde esté trabajando.', tone: 'white' },
  { icon: ShieldCheck, t: 'Sin contrato', b: 'Usted es dueño de su página. Si algún día se va, se la lleva.', tone: 'orange' },
] as const;

function Local() {
  return (
    <section id="local" className="nb-paper nb-grain relative scroll-mt-4 py-14 md:py-28 px-5 overflow-hidden">
      <span className="nb-binding hidden lg:block" />
      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center">
        <div className="md:hidden order-2">
          <div className="flex items-center gap-3">
            <img src="/1733568683912.jpg" alt="Victor Joaquin, fundador de Boostify USA" width={200} height={200} loading="lazy" className="w-14 h-14 rounded-full object-cover ring-2 ring-white shadow" />
            <p className="text-[15px] leading-snug"><span className="block font-extrabold text-dark">Victor Joaquin, fundador</span><span className="text-gray">En Fresno desde 2014</span></p>
          </div>
          <div className="mt-5 overflow-hidden rounded-2xl ring-1 ring-dark/10 h-52 bg-[#eef0f3]">
            <iframe title="La oficina de Boostify USA en Google Maps" src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="w-full h-full border-0" />
          </div>
        </div>
        <div className="hidden md:block lg:col-span-5 relative min-h-[480px]">
          <figure className="absolute left-0 md:left-4 top-2 w-[58%] max-w-[250px] bg-white p-3 pb-12 shadow-[0_24px_40px_-18px_rgba(17,17,17,0.45)] rotate-[-5deg] z-10">
            <Tape className="-top-3 left-1/2 -translate-x-1/2" rotate={-4} />
            <img src="/1733568683912.jpg" alt="Victor Joaquin, fundador de Boostify USA" width={200} height={200} loading="lazy" className="w-full aspect-square object-cover" />
            <figcaption className="nb-hand absolute bottom-2 left-0 right-0 text-center text-[1.35rem] text-dark">Victor, fundador</figcaption>
          </figure>
          <figure className="absolute right-0 top-24 md:top-28 w-[62%] max-w-[290px] bg-white p-3 pb-12 shadow-[0_24px_40px_-18px_rgba(17,17,17,0.45)] rotate-[4deg]">
            <Tape className="-top-3 right-8" tone="gray" rotate={6} />
            <div className="aspect-[4/3.4] overflow-hidden bg-[#eef0f3]">
              <iframe
                title="La oficina de Boostify USA en Google Maps"
                src={MAP_EMBED}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0 grayscale-[35%] contrast-[1.05]"
              />
            </div>
            <figcaption className="nb-hand absolute bottom-2 left-0 right-0 text-center text-[1.25rem] text-dark">6362 N Figarden Dr. #118</figcaption>
          </figure>
          <div className="nb-sticky absolute left-0 -bottom-2 w-44 px-4 pt-3 pb-6 rotate-[-3deg] z-20">
            <p className="nb-hand text-[1.5rem] leading-none text-orange-deep">en Fresno</p>
            <p className="nb-display text-[1.7rem] font-extrabold leading-none mt-1">desde 2014</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02] text-dark">
            Trabaje con alguien
            <span className="block">que puede ver en persona</span>
          </h2>
          <p className="mt-6 text-lg text-gray font-medium leading-relaxed max-w-[36rem]">
            Casi todos los que nos llaman quieren a alguien de aquí: que conteste, con quien sentarse a platicar y que siga aquí el próximo año. Somos un negocio familiar de tres personas y no subcontratamos nada del trabajo.
          </p>
          <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {LOCAL_NOTES.map(({ icon: I, t, b, tone }) => (
              <div key={t} className={`nb-sticky ${tone === 'white' ? 'nb-sticky--white' : ''} px-5 pt-4 pb-7`}>
                <div className="flex items-center gap-2.5">
                  <span className="grid place-items-center w-8 h-8 rounded-lg bg-white/70 text-orange ring-1 ring-dark/5"><I className="w-4 h-4" strokeWidth={2.4} /></span>
                  <p className="font-extrabold text-dark">{t}</p>
                </div>
                <p className="mt-2 text-[14.5px] leading-snug text-dark/75 font-medium">{b}</p>
              </div>
            ))}
          </div>
          <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 font-bold text-dark hover:text-orange">
            <MapPin className="w-4 h-4 text-orange" /> <span className="border-b-2 border-dark/15 pb-0.5">Ver la oficina en Google Maps</span>
          </a>
        </div>
      </div>
    </section>
  );
}

const CUSTOM = { name: 'Página a la medida', price: '$1,995', unit: 'desde', who: 'para competir en Google y conseguir clientes', points: ['La diseñamos, escribimos y programamos', 'Perfil de Google Business y schema completo', 'Carga en menos de 2 segundos en el celular', 'Lista en 3 a 5 semanas'] };

function Prices() {
  return (
    <section id="prices" className="nb-paper nb-grain relative scroll-mt-4 py-14 md:py-28 px-5 overflow-hidden">
      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="text-center">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02] text-dark">
            Nuestros precios, a la vista antes de llamar
          </h2>
          <p className="mt-5 text-gray text-lg font-medium">Los mismos números que Victor le da por teléfono.</p>
        </div>
        <div className="mt-9 md:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 relative">
            <span className="absolute z-20 -top-3.5 left-7 rounded-full bg-orange px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-white shadow">La que más eligen</span>
            <div className="nb-cover relative h-full rounded-[14px] p-7 pt-9 shadow-[0_40px_70px_-30px_rgba(232,89,12,0.55)] ring-2 ring-orange">
              <Cover glows="center" />
              <div className="flex flex-col h-full">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-orange">{CUSTOM.name}</p>
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="text-sm font-semibold text-white/60">{CUSTOM.unit}</span>
                  <span className="nb-display text-[3.2rem] font-extrabold leading-none tracking-[-0.045em] text-white">{CUSTOM.price}</span>
                </p>
                <p className="nb-hand mt-2 text-[1.35rem] leading-tight text-[#FFB067]">{CUSTOM.who}</p>
                <ul className="mt-5 space-y-2.5 flex-1">
                  {CUSTOM.points.map(pt => (
                    <li key={pt} className="flex gap-2.5 text-[15px] font-medium text-white/85">
                      <Check className="w-4 h-4 mt-1 shrink-0 text-orange" strokeWidth={3} /> {pt}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => goQuote('price_custom')} className="mt-7 h-12 rounded-xl font-bold inline-flex items-center justify-center gap-2 nb-btn">
                  Pedir cotización <ArrowRight className="w-4 h-4" strokeWidth={2.75} />
                </button>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <h3 className="nb-display text-[1.35rem] md:text-2xl font-extrabold text-dark">Todas las páginas incluyen</h3>
            <ul className="mt-5 space-y-3.5">
              {[
                'Usted es dueño del dominio, el hosting, el código y el contenido. Si se va, se lo lleva todo.',
                'Cada página vieja recibe una redirección 301 antes del lanzamiento, para que no pierda su lugar en Google.',
                'Sin contrato.',
              ].map(t => (
                <li key={t} className="flex gap-3 text-[16px] font-medium text-dark/80">
                  <Check className="w-5 h-5 mt-0.5 shrink-0 text-orange" strokeWidth={3} /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-xl bg-white p-5 ring-1 ring-dark/10">
              <p className="font-bold text-dark">¿Todavía no quiere algo a la medida? Plantilla desde $649, lista en más o menos una semana.</p>
              <p className="mt-1.5 text-[15px] text-gray font-medium">Planes de mantenimiento de $99, $249 o $595 al mes. Puede cancelar el mes que quiera.</p>
            </div>
          </div>
        </div>
        <p className="nb-hand mt-10 text-center text-[1.6rem] text-dark/70">
          ¿No sabe cuál necesita? Victor le dice en la llamada.
        </p>
      </div>
    </section>
  );
}

function Proof() {
  return (
    <section className="relative bg-white py-14 md:py-28 px-5 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="text-center">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02] text-dark">
            Lo que dicen nuestros clientes
          </h2>
          <p className="mt-4 text-gray font-medium">Reseñas de Google, tal como las escribieron (en inglés).</p>
        </div>

        <div className="mt-9 md:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-7 items-start">
          <a href={REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="lg:col-span-3 nb-cover rounded-2xl p-7 text-center block group">
            <Cover glows="center" />
            <p className="nb-display text-[4.2rem] font-extrabold leading-none tracking-[-0.05em]">5.0</p>
            <div className="mt-2"><Stars className="w-5 h-5" /></div>
            <p className="mt-2 text-white/70 font-semibold">de calificación en Google</p>
            <p className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-orange group-hover:underline">Ver las reseñas <ArrowRight className="w-4 h-4" /></p>
          </a>
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((r, i) => (
              <figure key={r.author} lang="en" className="nb-sticky nb-sticky--white px-5 pt-6 pb-9 relative" style={{ transform: `rotate(${[-1.4, 1.1, -0.7][i]}deg)` }}>
                <Stars className="w-4 h-4" />
                <blockquote className="mt-3 text-[15px] leading-relaxed text-dark/85 font-medium">"{r.quote}"</blockquote>
                <figcaption className="mt-4">
                  <span className="block font-extrabold text-dark">{r.author}</span>
                  <span className="block text-xs text-gray" lang="es">Reseña en Google</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="mt-12 md:mt-20">
          <h3 className="nb-display text-[1.35rem] md:text-2xl font-extrabold text-dark">Con quién más hemos trabajado</h3>
          <ul className="mt-5 grid grid-cols-1 md:grid-cols-3 rounded-2xl bg-white ring-1 ring-dark/[0.08] divide-y md:divide-y-0 md:divide-x divide-dark/[0.08]">
            {[
              { src: '/logos/google-partner.webp', alt: 'Google Partner', w: 440, h: 220, cls: 'h-11', t: 'Somos agencia Google Partner.' },
              { src: '/logos/fresno-state.webp', alt: 'Fresno State', w: 400, h: 85, cls: 'h-6', t: 'Hicimos la página de noticias de Fresno State y capacitamos a su personal.' },
              { src: '/logos/sba.svg', alt: 'U.S. Small Business Administration', w: 250, h: 70, cls: 'h-8', t: 'Nos invitaron a hablar de SEO e inteligencia artificial para negocios locales.' },
            ].map(c => (
              <li key={c.alt} className="flex items-center gap-5 md:flex-col md:items-start md:gap-4 p-5 md:p-7">
                <span className="flex h-12 w-28 md:w-auto shrink-0 items-center">
                  <img src={c.src} alt={c.alt} width={c.w} height={c.h} loading="lazy" className={`${c.cls} w-auto max-w-full object-contain mix-blend-multiply`} />
                </span>
                <span className="text-[15px] leading-snug font-medium text-dark/80">{c.t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const FAQS: { q: string; a: ReactNode }[] = [
  { q: '¿Cuánto cuesta una página web?', a: <>Las páginas a la medida empiezan en <span className="nb-hl">$1,995</span>. Si todavía no quiere algo a la medida, una plantilla cuesta $649, en un solo pago. Los planes de mantenimiento son de $99, $249 o $595 al mes, y puede cancelar el mes que quiera.</> },
  { q: '¿Me atienden en español?', a: <>Sí. <span className="nb-hl">Victor habla español</span> y puede llevar todo en español: la llamada, la junta y los cambios. Deje sus datos en el formulario y él le llama.</> },
  { q: '¿La página es mía?', a: <>Sí. Si algún día se va, <span className="nb-hl">se lleva todo</span>: el dominio, el hosting, el código, el contenido y las estadísticas, sin costo.</> },
  { q: '¿Una página nueva me baja en Google?', a: <>No, si se hace bien. Cada página vieja recibe una <span className="nb-hl">redirección 301 antes del lanzamiento</span>, y revisamos Search Console por dos semanas después.</> },
  { q: '¿Tenemos que vernos en persona?', a: <>Solo si usted quiere. Pase a la oficina en <span className="nb-hl">6362 N Figarden Dr. #118</span>, vamos a su negocio, o hacemos todo por teléfono.</> },
];

function Faq() {
  const [i, setI] = useState(0);
  return (
    <section id="faq" className="nb-paper nb-grain relative scroll-mt-4 py-14 md:py-28 px-5 overflow-hidden">
      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-5">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02] text-dark">
            Antes de llamar
          </h2>
          <div className="mt-8 grid gap-2.5" role="tablist" aria-label="Preguntas">
            {FAQS.map((f, n) => (
              <button
                key={f.q}
                type="button"
                role="tab"
                aria-selected={i === n}
                onClick={() => setI(n)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-left font-bold transition-all ${
                  i === n ? 'bg-dark text-white shadow-[0_16px_30px_-14px_rgba(17,17,17,0.6)] translate-x-1' : 'bg-white text-dark ring-1 ring-dark/10 hover:ring-orange/40'
                }`}
              >
                <span className={`text-xs font-extrabold ${i === n ? 'text-orange' : 'text-gray'}`}>0{n + 1}</span>
                <span className="flex-1">{f.q}</span>
                <ArrowRight className={`w-4 h-4 ${i === n ? 'text-orange' : 'text-gray/50'}`} />
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-7 lg:sticky lg:top-10">
          <div className="nb-sheet nb-paper nb-spiral pl-12 pr-7 md:pr-10 pt-10 pb-9 min-h-[320px]" role="tabpanel">
            <span aria-hidden="true" className="absolute right-8 -top-1 w-7 h-12 bg-orange [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]" />
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-orange">Pregunta 0{i + 1}</p>
            <h3 className="nb-display mt-3 text-[1.9rem] md:text-[2.3rem] font-extrabold leading-[1.08] text-dark">{FAQS[i].q}</h3>
            <p className="mt-5 text-lg leading-relaxed text-dark/75 font-medium">{FAQS[i].a}</p>
            <div className="mt-8 pt-5 border-t border-dashed border-dark/15 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button type="button" onClick={() => goQuote('faq')} className="inline-flex items-center gap-2 font-extrabold text-orange hover:underline">
                Pedir mi cotización gratis <ArrowRight className="w-4 h-4" strokeWidth={2.75} />
              </button>
              <span className="inline-flex items-center gap-1.5 text-sm text-gray"><ShieldCheck className="w-4 h-4" /> Sin contrato</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="relative bg-white py-16 md:py-24 px-5">
      <div className="max-w-6xl mx-auto">
        <div className="nb-cover rounded-[28px] px-6 md:px-12 py-12 md:py-14 shadow-[0_50px_90px_-40px_rgba(17,17,17,0.7)]">
          <Cover />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="nb-hand text-[1.6rem] text-[#FFB067] rotate-[-2deg]">una llamada, un precio, sin presión</p>
              <h2 className="nb-display mt-2 text-[2.3rem] md:text-[3.5rem] font-extrabold leading-[1.0]">
                Sepa cuánto <span className="text-orange">costaría su página</span>
              </h2>
              <p className="mt-5 text-lg text-white/70 font-medium max-w-[32rem]">
                Mande el formulario y Victor le llama en unas horas con un precio, en español. O llame ahora.
              </p>
              <a href={`tel:${PHONE_TEL}`} onClick={() => callClick('final')} className="mt-7 inline-flex items-center gap-3 nb-display text-[1.7rem] md:text-[2rem] font-extrabold hover:text-orange">
                <span className="grid place-items-center w-12 h-12 rounded-full bg-white/10 ring-1 ring-white/15"><Phone className="w-5 h-5 text-orange" strokeWidth={2.5} /></span>
                {PHONE_SHOWN}
              </a>
              <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/60">
                <span className="inline-flex items-center gap-1.5"><Stars className="w-3.5 h-3.5" /> 5.0 en Google</span>
                <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 text-orange" /> 6362 N Figarden Dr. #118, Fresno</span>
              </div>
            </div>
            <div className="lg:col-span-5 relative">
              <div className="rounded-2xl bg-white/[0.06] ring-1 ring-white/10 p-4 pt-12">
                <HeroQuoteFormEs formId="quote-final" source={SOURCE} note="Desde $1,995. Sin contrato." cta="Pedir cotización" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LpFooter() {
  return (
    <footer className="bg-dark text-white/60 px-5 py-10 text-sm">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">
        <img src="/Group-116-white.webp" alt="Boostify USA" width={1184} height={152} loading="lazy" className="h-6 w-auto opacity-90" />
        <p className="text-center">Boostify USA Web Design &amp; SEO · 6362 N Figarden Dr. #118, Fresno, CA 93722 · <a href={`tel:${PHONE_TEL}`} className="text-white hover:text-orange">{PHONE_SHOWN}</a></p>
        <div className="flex gap-4">
          <Link to="/privacy" className="hover:text-white">Privacidad</Link>
          <Link to="/terms" className="hover:text-white">Términos</Link>
        </div>
      </div>
    </footer>
  );
}

export function DisenoWebLanding() {
  return (
    <div lang="es" className="nb-root min-h-screen bg-white selection:bg-orange selection:text-white">
      <SeoHead
        title="Diseño de Páginas Web en Fresno desde $1,995 | Boostify USA"
        description="Páginas web para negocios del Valle, hechas en Fresno por un equipo local. Precios a la vista, sin contrato, y la página es de usted. Hablamos español."
        canonicalUrl={PAGE}
        noIndex
      />
      <Helmet htmlAttributes={{ lang: 'es' }}>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..800&family=Caveat:wght@500..700&display=swap" />
      </Helmet>
      <Hero />
      <Problems />
      <Work />
      <Local />
      <Prices />
      <Proof />
      <Faq />
      <FinalCta />
      <LpFooter />
      <MobileBar />
    </div>
  );
}
