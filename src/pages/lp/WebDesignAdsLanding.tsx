import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight, Phone, Star, Check, X, MapPin, Handshake, UtensilsCrossed, Send, PhoneCall,
  PenTool, Rocket, KeyRound, Smartphone, LayoutTemplate, Clock, ShieldCheck,
} from 'lucide-react';
import { SeoHead } from '../../components/SeoHead';
import { HeroQuoteForm } from '../../components/HeroQuoteForm';
import { testimonials } from '../../components/TestimonialsSection';
import { portfolio, host, type PortfolioItem } from '../../data/portfolio';
import { BrowserFrame, PhoneFrame, PhoneScroll, ScrollShot } from '../../components/work/Frames';
import { trackEvent } from '../../lib/analytics';
import './notebook.css';

// ─────────────────────────────────────────────────────────────────────────────
// Google Ads landing page for the "Web Design Fresno" ad group (/lp/web-design).
// noindex: it exists for paid traffic and should not compete with / or /web-design.
// Every fact on it comes from the live site: prices and timelines (HomePageV2 tiers,
// WebDesignPage), the office and the walk-in line (HomePageV2 "Where we work"),
// reviews (TestimonialsSection), credentials (TrustBadges / AboutPage).
// ─────────────────────────────────────────────────────────────────────────────

const PHONE_TEL = '+15597853834';
const PHONE_SHOWN = '(559) 785-3834';
const SOURCE = 'Ads LP Web Design Fresno';
const REVIEWS_URL = 'https://www.google.com/maps?cid=5709723330865512710';
const MAPS_URL = 'https://www.google.com/maps/place/Boostify+USA+Web+Design+%26+SEO/@36.8250248,-119.8709754,17z/data=!3m2!1e3!4b1!4m6!3m5!1s0x809479893e14f2eb:0x4f3d031e35ffc106!8m2!3d36.8250248!4d-119.8684005!16s%2Fg%2F11cmpmyllw';
const MAP_EMBED = 'https://maps.google.com/maps?q=Boostify%20USA%20Web%20Design%20%26%20SEO%2C%206362%20N%20Figarden%20Dr%20%23118%2C%20Fresno%2C%20CA%2093722&z=14&output=embed';

const bySlug = (slug: string) => portfolio.find(p => p.slug === slug) as PortfolioItem;

const goQuote = (where: string) => {
  trackEvent('lp_cta_click', { where, page: '/lp/web-design' });
  document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
};

function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold });
    io.observe(el); return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}

// ─── Small drawn pieces ──────────────────────────────────────────────────────

/** Two quick marker strokes under a phrase, in the logo's amber. */
function Scribble({ children }: { children: ReactNode }) {
  // A background image, not an overlay, so the stroke follows the text when it wraps on a phone.
  return <span className="nb-mark">{children}</span>;
}

/** A hand-drawn arrow for handwritten notes. */
function HandArrow({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 50" className={`${className} ${flip ? '-scale-x-100' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8 C 22 40, 48 44, 70 30" />
      <path d="M58 26 L 71 29 L 64 40" />
    </svg>
  );
}

function Tape({ className = '', tone = 'orange', rotate = -4 }: { className?: string; tone?: 'orange' | 'gray' | 'light'; rotate?: number }) {
  const t = tone === 'gray' ? 'nb-tape--gray' : tone === 'light' ? 'nb-tape--light' : '';
  return <span aria-hidden="true" className={`nb-tape ${t} ${className}`} style={{ transform: `rotate(${rotate}deg)` }} />;
}

function Stars({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <span className="inline-flex gap-0.5 text-[#FFA400]" aria-label="5 out of 5 stars">
      {[0, 1, 2, 3, 4].map(i => <Star key={i} className={className} fill="currentColor" strokeWidth={0} />)}
    </span>
  );
}

/** The repeated call to action: one big button, the facts that make it safe to press. */
function BigCTA({ where, dark = false }: { where: string; dark?: boolean }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative w-full sm:w-auto">
        <button type="button" onClick={() => goQuote(where)} className="nb-btn cta-shine w-full sm:w-auto px-6 md:px-12 py-4 md:py-5">
          <span className="flex flex-col items-center leading-none">
            <span className="nb-display text-[1.3rem] md:text-[1.7rem] font-extrabold tracking-[-0.025em]">Get my free website quote</span>
            <span className="mt-2 text-[13px] md:text-sm font-semibold text-white/85">Victor calls you back within a few hours</span>
          </span>
          <ArrowRight className="cta-arrow w-6 h-6 shrink-0" strokeWidth={2.75} />
        </button>
      </div>
      <p className={`sm:hidden mt-3.5 text-[13px] font-medium ${dark ? 'text-white/70' : 'text-gray'}`}>From $1,995 · 3 to 5 weeks · No contract</p>
      <div className={`hidden sm:flex mt-4 flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] ${dark ? 'text-white/70' : 'text-gray'}`}>
        <span className="inline-flex items-center gap-1.5"><LayoutTemplate className="w-4 h-4 text-orange" /><b className={dark ? 'text-white' : 'text-dark'}>Price:</b> from $1,995</span>
        <span className={`hidden sm:block h-4 w-px ${dark ? 'bg-white/20' : 'bg-gray-light'}`} />
        <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4 text-orange" /><b className={dark ? 'text-white' : 'text-dark'}>Timeline:</b> 3 to 5 weeks</span>
        <span className={`hidden sm:block h-4 w-px ${dark ? 'bg-white/20' : 'bg-gray-light'}`} />
        <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-orange" /><b className={dark ? 'text-white' : 'text-dark'}>Contract:</b> none</span>
      </div>
    </div>
  );
}

/** Dark notebook-cover backdrop: the leather texture plus two orange glows. */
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

/** Real Google reviews, one at a time, bottom-left on larger screens. */
function ReviewToast() {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), 3500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!shown || closed) return;
    const t = setInterval(() => setI(n => (n + 1) % testimonials.length), 9000);
    return () => clearInterval(t);
  }, [shown, closed]);
  if (!shown || closed) return null;
  const r = testimonials[i];
  const short = r.quote.length > 110 ? r.quote.slice(0, r.quote.lastIndexOf(' ', 106)) + '...' : r.quote;
  return (
    <div key={i} className="nb-toast hidden xl:flex fixed left-5 bottom-5 z-40 w-[340px] gap-3 rounded-2xl bg-white p-4 pr-8 shadow-[0_24px_50px_-18px_rgba(17,17,17,0.45)] ring-1 ring-dark/5">
      <span className="grid place-items-center w-10 h-10 shrink-0 rounded-full bg-orange/10 text-orange text-sm font-extrabold">
        {r.author.split(' ').map(w => w[0]).slice(0, 2).join('')}
      </span>
      <div className="min-w-0">
        <Stars className="w-3.5 h-3.5" />
        <p className="mt-1 text-[13.5px] font-bold leading-snug text-dark">"{short}"</p>
        <p className="mt-1.5 text-xs text-gray">{r.author} <span className="mx-1">·</span> <span className="inline-flex items-center gap-1 text-green-700"><Check className="w-3 h-3" strokeWidth={3} />Google review</span></p>
      </div>
      <button type="button" aria-label="Close" onClick={() => setClosed(true)} className="absolute right-2.5 top-2.5 p-1 text-gray/60 hover:text-dark"><X className="w-3.5 h-3.5" /></button>
    </div>
  );
}

/** Phone bar: call, or jump to the form. Steps aside while a form is on screen. */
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
          <a href={`tel:${PHONE_TEL}`} tabIndex={visible ? 0 : -1} onClick={() => trackEvent('lp_call_click', { where: 'mobile_bar' })} className={`${btn} px-4 border border-white/25 text-white`}>
            <Phone size={17} strokeWidth={2.5} /> Call
          </a>
          <button type="button" tabIndex={visible ? 0 : -1} onClick={() => goQuote('mobile_bar')} className={`${btn} nb-btn cta-shine flex-1`}>
            Get my free quote <ArrowRight size={17} strokeWidth={2.75} />
          </button>
        </div>
      </div>
      <div className="md:hidden bg-dark" style={{ height: 'calc(70px + env(safe-area-inset-bottom))' }} aria-hidden="true" />
    </>
  );
}

// ─── Sections ────────────────────────────────────────────────────────────────

/** Shots.so-style device shot, 4:3: Victor's July originals where current, new studio shots of the live sites elsewhere. */
function DeviceShot({ slug, alt, eager = false }: { slug: string; alt: string; eager?: boolean }) {
  return (
    <img
      src={`/lp/work/${slug}.webp?v=8`}
      alt={alt}
      width={1440}
      height={1080}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className="w-full h-auto rounded-2xl"
    />
  );
}

function Hero() {
  const hero = bySlug('the-hmong-inc');
  const [ref, inView] = useInView<HTMLDivElement>(0.2);
  return (
    <section className="relative overflow-hidden bg-white">
      {/* Same backdrop as the homepage hero: the Valley topographic pattern under a white fade. */}
      {/* Phones: the homepage's desktop topo, scaled so the whole pattern spans the screen as it does on desktop. */}
      <div aria-hidden="true" className="md:hidden absolute inset-0 pointer-events-none opacity-[0.4]" style={{ backgroundImage: 'url(/hero-bg-pattern-micro.webp)', backgroundSize: '100% auto', backgroundPosition: 'center top', backgroundRepeat: 'repeat-y' }} />
      <div aria-hidden="true" className="hidden md:block absolute inset-x-0 top-0 h-[1000px] pointer-events-none opacity-[0.4]" style={{ backgroundImage: 'url(/hero-bg-pattern-micro.webp)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} />
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 35%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.7) 40%, rgba(255,255,255,0) 100%)' }} />

      {/* Top strip */}
      <div className="relative z-10 bg-dark text-white">
        <div className="max-w-6xl mx-auto px-5 py-2.5 flex items-center justify-center gap-2 text-xs font-bold tracking-[0.04em] text-center whitespace-nowrap">
          <span className="hidden sm:inline text-orange">Fresno web design</span>
          <span className="hidden sm:inline text-white/30">/</span>
          <span>Custom sites from $1,995</span>
          <span className="sm:hidden text-white/30">/</span>
          <span className="sm:hidden">No contract</span>
          <span className="hidden sm:inline text-white/30">/</span>
          <span className="hidden sm:inline">Template sites from $649</span>
          <span className="hidden md:inline text-white/30">/</span>
          <span className="hidden md:inline">No contract</span>
        </div>
      </div>

      {/* Header: logo and phone, nothing to wander off to */}
      <header className="relative z-10 max-w-6xl mx-auto px-5 lg:px-10 pt-5 flex items-center justify-between">
        <Link to="/" aria-label="Boostify USA home">
          <img src="/Group-116.webp" alt="Boostify USA" width={1184} height={152} className="h-6 md:h-7 w-auto" />
        </Link>
        <a href={`tel:${PHONE_TEL}`} onClick={() => trackEvent('lp_call_click', { where: 'header' })} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-dark ring-1 ring-dark/10 shadow-sm hover:ring-orange/40">
          <Phone className="w-4 h-4 text-orange" strokeWidth={2.5} />
          <span className="hidden sm:inline">{PHONE_SHOWN}</span><span className="sm:hidden">Call</span>
        </a>
      </header>

      <div className="relative z-10 max-w-6xl mx-auto px-5 lg:px-10 pt-8 md:pt-12 pb-14 md:pb-20">
        {/* Rating pill */}
        <div className="flex justify-center">
          <a href={REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 rounded-full bg-white pl-1.5 pr-4 py-1.5 ring-1 ring-dark/10 shadow-sm text-[13px]">
            <span className="inline-flex items-center gap-1 rounded-full bg-dark text-white px-2.5 py-1 text-xs font-extrabold"><Star className="w-3.5 h-3.5 text-[#FFA400]" fill="currentColor" strokeWidth={0} />5.0</span>
            <span className="font-semibold text-dark">on Google</span>
            <span className="h-4 w-px bg-gray-light" />
            <img src="/1733568683912.jpg" alt="" width={200} height={200} className="w-6 h-6 rounded-full object-cover ring-2 ring-white" />
            <span className="text-gray font-medium">Fresno since 2014</span>
          </a>
        </div>

        {/* Headline */}
        <div className="relative mt-7 text-center">
          <h1 className="nb-display font-extrabold text-[2.45rem] leading-[1.0] sm:text-6xl md:text-[4.6rem] text-dark">
            Fresno web design
            <span className="block mt-1 italic text-orange"><Scribble>built to bring in calls</Scribble></span>
          </h1>
          <p className="nb-display [text-wrap:balance] mt-4 md:mt-5 text-[1.3rem] md:text-[1.9rem] font-bold leading-tight tracking-[-0.025em] text-dark">
            by a local team you can <span className="nb-hl whitespace-nowrap">meet in person.</span>
          </p>
          <p className="mt-4 mx-auto max-w-[38rem] text-[16px] md:text-lg leading-relaxed text-gray font-medium">
            Custom websites from $1,995, designed, written and coded for you. Live in 3 to 5 weeks, and yours to keep.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 lg:hidden">
            <button type="button" onClick={() => goQuote('hero_mobile')} className="nb-btn cta-shine w-full sm:w-auto px-7 h-14 text-[17px] font-bold">
              Get my free quote <ArrowRight className="cta-arrow w-5 h-5" strokeWidth={2.75} />
            </button>
            <a href={`tel:${PHONE_TEL}`} onClick={() => trackEvent('lp_call_click', { where: 'hero_mobile' })} className="inline-flex items-center gap-2 h-14 px-6 font-bold text-dark">
              <Phone className="w-4 h-4 text-orange" strokeWidth={2.5} /> {PHONE_SHOWN}
            </a>
          </div>
        </div>

        {/* Stage: a real client site on desktop and phone, the quote form beside it */}
        <div className="mt-7 md:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div ref={ref} className="lg:col-span-7">
            {/* The devices sit on the page itself (transparent, nothing cropped): phone in front on small screens, side by side on wider ones. */}
            <img src="/lp/work/hero-devices.webp?v=12" alt="The Hmong Inc. website on a MacBook and an iPhone, built by Boostify" width={1440} height={925} fetchPriority="high" decoding="async" className="relative max-w-none w-[119.5%] -m-[9.75%] h-auto" />
            <p className="mt-3 text-sm text-gray">
              <span className="font-semibold text-dark">The Hmong Inc.</span>, Fresno. On a laptop and a phone. Built by us.
            </p>
          </div>

          {/* Quote form on a taped notepad */}
          <div className="lg:col-span-5 relative">
            <div className="relative">
              <div className="relative mt-9 lg:mt-8 rounded-xl shadow-[0_30px_60px_-30px_rgba(17,17,17,0.35)]">
                <HeroQuoteForm formId="quote" source={SOURCE} />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-center gap-2 text-sm text-gray">
              <span>Rather talk?</span>
              <a href={`tel:${PHONE_TEL}`} onClick={() => trackEvent('lp_call_click', { where: 'hero_form' })} className="font-bold text-dark underline decoration-orange/40 underline-offset-4 hover:text-orange">Call {PHONE_SHOWN}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const PROBLEMS = [
  { said: 'What are your hours?', cost: 'Your site should already tell them. Some people call to ask. The rest pick the next result.' },
  { said: "I couldn't find your number.", cost: "On a phone the number isn't a button, so they hit back and call someone else." },
  { said: 'Our web guy stopped answering.', cost: 'Nobody to change a price, fix the form, or tell you if the site still works.' },
];

function Problems() {
  return (
    <section className="relative bg-white py-14 md:py-28 px-5 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="text-center">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02] text-dark">
            If your website sounds like this,
            <span className="block">it's costing you calls</span>
          </h2>
          <p className="mt-4 mx-auto max-w-xl text-gray text-[17px] md:text-lg font-medium">Things we hear on the first call, almost word for word.</p>
        </div>
        <div className="mt-9 md:mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7">
          {PROBLEMS.map((p, i) => (
            <div key={p.said} className="nb-wobble" style={{ ['--r' as string]: ['-1.2deg', '0.9deg', '-0.6deg'][i] }}>
              <div className="nb-sheet nb-paper nb-spiral nb-spiral--sm pl-9 pr-6 pt-9 pb-7 h-full">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-orange">Heard on a call</p>
                <p className="nb-display mt-3 text-[1.55rem] font-bold leading-[1.15] text-dark">"{p.said}"</p>
                <div className="nb-sticky mt-5 px-4 pt-3 pb-6">
                  <p className="nb-hand text-[1.4rem] leading-none text-orange-deep">what it costs you</p>
                  <p className="mt-1.5 text-[14.5px] leading-snug text-dark/80 font-medium">{p.cost}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 md:mt-16"><BigCTA where="after_problems" /></div>
      </div>
    </section>
  );
}

// Our work: Victor's Shots.so originals (FMC, Barmaids, DarkSigma Atlas) mixed with new studio shots of the live sites.
const WORK = [
  { slug: 'pro-one-design', name: 'Pro One Design', what: 'Suspension parts store with a fit finder', city: 'Madera' },
  { slug: 'apex-films', name: 'Apex Films', what: 'Window tint and paint protection', city: 'Fresno' },
  { slug: 'sequoia-air-co', name: 'Sequoia Air Co.', what: 'HVAC: new name, logo and website', city: 'Fresno' },
  { slug: 'green-and-clean', name: 'Green & Clean', what: 'General contractor and landscaping', city: 'Selma' },
  { slug: 'darksigma', name: 'DarkSigma', what: 'Research technology company', city: 'Fresno' },
  { slug: 'triple-c-pressure-washing', name: 'Triple C Pressure Washing', what: 'Exterior cleaning', city: 'Fresno' },
  { slug: 'tcd-tech', name: 'TCD Tech', what: 'Tesla programming and diagnostics', city: 'Seattle' },
  { slug: 'fresno-management-company', name: 'Fresno Management Company', what: 'Property management', city: 'Fresno' },
  { slug: 'darksigma-atlas', name: 'DarkSigma Atlas', what: 'A research search app', city: 'Fresno' },
  { slug: 'barmaids-mobile-bar', name: 'Barmaids', what: 'Mobile bar service', city: 'Fresno' },
]

function Work() {
  return (
    <section id="work" className="nb-cover scroll-mt-4 py-14 md:py-28 px-5">
      <Cover />
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02]">Some of the sites we've built</h2>
          <p className="mt-4 text-white/70 text-[17px] md:text-lg font-medium">Built for businesses here in the Valley and a few beyond it.</p>
        </div>
        <ul className="mt-9 md:mt-12 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-10 md:gap-x-8 md:gap-y-14">
          {WORK.map(w => (
            <li key={w.slug}>
              <DeviceShot slug={w.slug} alt={`${w.name} website on an iPad`} />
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
  { icon: MapPin, t: 'Stop by the office', b: '6362 N Figarden Dr. #118, near Herndon and Bullard. Walk-ins are welcome.', tone: 'orange' },
  { icon: Handshake, t: 'Or we come to you', b: 'We meet at your shop, your office or your job site.', tone: 'white' },
  { icon: UtensilsCrossed, t: 'Talk it over at lunch', b: 'Rather go over the plan across a table? Say so on the call.', tone: 'white' },
  { icon: Phone, t: 'One number, one person', b: `Call ${PHONE_SHOWN} and you get Victor, not a call center.`, tone: 'orange' },
] as const;

function Local() {
  return (
    <section id="local" className="nb-paper nb-grain relative scroll-mt-4 py-14 md:py-28 px-5 overflow-hidden">
      <span className="nb-binding hidden lg:block" />
      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center">
        {/* Phones: founder row and a full-width map. The polaroid collage is for wide screens. */}
        <div className="md:hidden order-2">
          <div className="flex items-center gap-3">
            <img src="/1733568683912.jpg" alt="Victor Joaquin, founder of Boostify USA" width={200} height={200} loading="lazy" className="w-14 h-14 rounded-full object-cover ring-2 ring-white shadow" />
            <p className="text-[15px] leading-snug"><span className="block font-extrabold text-dark">Victor Joaquin, founder</span><span className="text-gray">In Fresno since 2014</span></p>
          </div>
          <div className="mt-5 overflow-hidden rounded-2xl ring-1 ring-dark/10 h-52 bg-[#eef0f3]">
            <iframe title="Boostify USA office on Google Maps" src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="w-full h-full border-0" />
          </div>
        </div>
        {/* Collage: the founder, the office on a real map */}
        <div className="hidden md:block lg:col-span-5 relative min-h-[480px]">
          <figure className="absolute left-0 md:left-4 top-2 w-[58%] max-w-[250px] bg-white p-3 pb-12 shadow-[0_24px_40px_-18px_rgba(17,17,17,0.45)] rotate-[-5deg] z-10">
            <Tape className="-top-3 left-1/2 -translate-x-1/2" rotate={-4} />
            <img src="/1733568683912.jpg" alt="Victor Joaquin, founder of Boostify USA" width={200} height={200} loading="lazy" className="w-full aspect-square object-cover" />
            <figcaption className="nb-hand absolute bottom-2 left-0 right-0 text-center text-[1.35rem] text-dark">Victor, founder</figcaption>
          </figure>
          <figure className="absolute right-0 top-24 md:top-28 w-[62%] max-w-[290px] bg-white p-3 pb-12 shadow-[0_24px_40px_-18px_rgba(17,17,17,0.45)] rotate-[4deg]">
            <Tape className="-top-3 right-8" tone="gray" rotate={6} />
            <div className="aspect-[4/3.4] overflow-hidden bg-[#eef0f3]">
              <iframe
                title="Boostify USA office on Google Maps"
                src={MAP_EMBED}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0 grayscale-[35%] contrast-[1.05]"
              />
            </div>
            <figcaption className="nb-hand absolute bottom-2 left-0 right-0 text-center text-[1.25rem] text-dark">6362 N Figarden Dr. #118</figcaption>
          </figure>
          <div className="nb-sticky absolute left-0 -bottom-2 w-44 px-4 pt-3 pb-6 rotate-[-3deg] z-20">
            <p className="nb-hand text-[1.5rem] leading-none text-orange-deep">in Fresno</p>
            <p className="nb-display text-[1.7rem] font-extrabold leading-none mt-1">since 2014</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02] text-dark">
            Hire someone
            <span className="block">you can look in the eye</span>
          </h2>
          <p className="mt-6 text-lg text-gray font-medium leading-relaxed max-w-[36rem]">
            Most people who call us say the same thing: they want someone local. Someone who picks up, who they can sit across from, and who will still be here next year. Even if they never stop by, knowing they can is the point.
          </p>
          <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {LOCAL_NOTES.map(({ icon: I, t, b, tone }, i) => (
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
            <MapPin className="w-4 h-4 text-orange" /> <span className="border-b-2 border-dark/15 pb-0.5">Open the office in Google Maps</span>
          </a>
        </div>
      </div>
    </section>
  );
}

const SWAPS = [
  { before: 'Pinch and zoom to find the number.', after: 'The number is a button.', why: 'Most visitors are on phones.' },
  { before: 'Email the web guy to change your hours.', after: 'Change hours, prices and photos yourself.', why: 'Stale hours cost you calls.' },
  { before: 'A rebuild that wipes out your Google rankings.', after: 'Every old page redirected before launch.', why: '301 redirects keep the rankings you have.' },
  { before: 'The developer holds your domain.', after: 'You own the domain, hosting, code and content.', why: 'Leave any time and take all of it.' },
];

function BeforeAfter() {
  return (
    <section className="relative bg-white py-14 md:py-28 px-5 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="text-center">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02] text-dark">
            Your website now,
            <span className="block">and after we rebuild it</span>
          </h2>
        </div>
        <div className="mt-9 md:mt-14 relative grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-0 items-stretch">
          {/* Before: lined school paper, crossed out */}
          <div className="nb-sheet nb-lined lg:rotate-[-1.5deg] lg:mr-[-10px] pl-6 md:pl-[74px] pr-6 md:pr-10 pt-8 pb-9 overflow-hidden">
            <p className="nb-hand hidden md:block absolute right-6 top-5 text-[1.45rem] text-orange rotate-[-4deg]">sound familiar?</p>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-gray">Before</p>
            <p className="nb-display mt-1 text-[1.5rem] md:text-[1.6rem] font-extrabold leading-tight text-dark/70">Most sites we're asked to fix</p>
            <ul className="mt-6 space-y-[18px]">
              {SWAPS.map(s => (
                <li key={s.before} className="relative flex gap-3 md:block">
                  <X className="md:absolute md:-left-[46px] mt-0.5 shrink-0 w-5 h-5 text-orange" strokeWidth={3} />
                  <p className="font-semibold leading-snug text-dark/60">{s.before}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* After: the dark notebook */}
          <div className="nb-cover nb-spiral nb-spiral--dark rounded-[14px] lg:rotate-[1.2deg] lg:ml-[-10px] pl-6 md:pl-12 pr-6 md:pr-10 pt-8 pb-9 shadow-[0_40px_70px_-30px_rgba(17,17,17,0.6)]">
            <Cover />
            <span className="hidden lg:grid absolute left-1/2 lg:left-0 top-[-22px] lg:top-1/2 -translate-x-1/2 lg:-translate-y-1/2 z-20 place-items-center w-14 h-14 rounded-full bg-white text-dark nb-display font-extrabold shadow-lg ring-1 ring-dark/5">vs</span>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-orange">After</p>
            <p className="nb-display text-[1.6rem] font-extrabold">Built by Boostify</p>
            <ul className="mt-6 divide-y divide-white/10">
              {SWAPS.map(s => (
                <li key={s.after} className="flex gap-3 py-3.5 first:pt-0">
                  <span className="mt-0.5 grid place-items-center w-6 h-6 shrink-0 rounded-full bg-[#FFA400]/90 text-dark"><Check className="w-3.5 h-3.5" strokeWidth={3.5} /></span>
                  <span>
                    <span className="block font-extrabold">{s.after}</span>
                    <span className="block text-sm text-white/60">{s.why}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const TIERS = [
  { name: 'Template build', price: '$649', unit: 'one time', who: 'up this month, nothing custom', points: ['Up to 5 pages', 'Mobile, SSL and basic schema', 'Live in about a week'] },
  { name: 'Custom build', price: '$1,995', unit: 'starting', who: 'competes on Google, brings in work', points: ['Designed and coded for you', 'Full schema and Google Business Profile setup', 'Live in 3 to 5 weeks'], featured: true },
  { name: 'Care plan', price: '$99', unit: 'per month', who: 'no update or backup worries', points: ['Content changes on request', 'Uptime and form monitoring', 'Cancel any month'] },
];

function Prices() {
  return (
    <section id="prices" className="nb-paper nb-grain relative scroll-mt-4 py-14 md:py-28 px-5 overflow-hidden">
      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="text-center">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02] text-dark">
            Our prices, printed before any call
          </h2>
          <p className="mt-5 text-gray text-lg font-medium">The same numbers Victor quotes on the phone.</p>
        </div>
        <div className="mt-9 md:mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7 items-stretch">
          {TIERS.map((t, i) => (
            <div key={t.name} className={`relative ${t.featured ? 'md:-mt-4' : ''}`}>
              {t.featured ? (
                <div className="nb-cover relative h-full rounded-[14px] p-7 pt-9 shadow-[0_40px_70px_-30px_rgba(232,89,12,0.55)] ring-2 ring-orange">
                  <Cover glows="center" />
                  <TierBody t={t} dark />
                </div>
              ) : (
                <div className="nb-sheet h-full p-7 pt-9" style={{ transform: `rotate(${i === 0 ? -1 : 1}deg)` }}>
                  <TierBody t={t} />
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="nb-hand mt-10 text-center text-[1.6rem] text-dark/70">
          Not sure which one you need? Victor will tell you on the call.
        </p>
      </div>
    </section>
  );
}

function TierBody({ t, dark = false }: { t: typeof TIERS[number]; dark?: boolean }) {
  return (
    <div className="flex flex-col h-full">
      <p className={`text-xs font-extrabold uppercase tracking-[0.16em] ${dark ? 'text-orange' : 'text-gray'}`}>{t.name}</p>
      <p className="mt-3 flex items-baseline gap-2">
        <span className={`nb-display text-[3.2rem] font-extrabold leading-none tracking-[-0.045em] ${dark ? 'text-white' : 'text-dark'}`}>{t.price}</span>
        <span className={`text-sm font-semibold ${dark ? 'text-white/60' : 'text-gray'}`}>{t.unit}</span>
      </p>
      <p className={`nb-hand mt-2 text-[1.35rem] leading-tight ${dark ? 'text-[#FFB067]' : 'text-orange'}`}>{t.who}</p>
      <ul className="mt-5 space-y-2.5 flex-1">
        {t.points.map(pt => (
          <li key={pt} className={`flex gap-2.5 text-[15px] font-medium ${dark ? 'text-white/85' : 'text-dark/80'}`}>
            <Check className="w-4 h-4 mt-1 shrink-0 text-orange" strokeWidth={3} /> {pt}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => goQuote(`price_${t.name}`)} className={`mt-7 h-12 rounded-xl font-bold inline-flex items-center justify-center gap-2 ${dark ? 'nb-btn' : 'bg-dark text-white hover:bg-black'}`}>
        Get a quote <ArrowRight className="w-4 h-4" strokeWidth={2.75} />
      </button>
    </div>
  );
}

const STEPS = [
  { icon: Send, when: 'Today', t: 'Send the form or call', b: 'Tell us what you do and what the site needs to do. It takes a minute.' },
  { icon: PhoneCall, when: 'Within a few hours', t: 'Victor calls with a price', b: 'A straight number on the first call, from the price list on this page.' },
  { icon: Handshake, when: 'When it suits you', t: 'Meet in person if you want', b: 'At our office on Figarden, at your shop, or over the phone.' },
  { icon: PenTool, when: '3 to 5 weeks', t: 'We write, design and build it', b: 'You see it and ask for changes before it goes live.' },
  { icon: Rocket, when: 'Launch', t: 'Go live without losing Google', b: 'Old pages get 301 redirects, and we watch Search Console for two weeks.' },
];

function Process() {
  return (
    <section id="process" className="nb-cover scroll-mt-4 py-14 md:py-28 px-5">
      <Cover glows="center" />
      <div className="max-w-6xl mx-auto">
        <div className="text-center">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02]">
            Here's what happens next
          </h2>
          <p className="mt-4 mx-auto max-w-xl text-white/70 text-[17px] md:text-lg font-medium">You stay in control the whole way. No contract, and if you ever leave, you take everything with you.</p>
        </div>
        <ol className="mt-9 md:mt-14 relative grid grid-cols-1 md:grid-cols-5 gap-0 md:gap-4">
          <span aria-hidden="true" className="hidden md:block absolute left-[10%] right-[10%] top-[27px] border-t-2 border-dashed border-white/15" />
          {STEPS.map(({ icon: I, when, t, b }, i) => (
            <li key={t} className="relative flex md:block gap-4 md:rounded-2xl md:bg-white/[0.05] md:ring-1 md:ring-white/10 md:p-5 md:pt-4">
              {i < STEPS.length - 1 && <span aria-hidden="true" className="md:hidden absolute left-[21px] top-12 bottom-[-12px] border-l-2 border-dashed border-white/15" />}
              <span className="relative z-10 grid place-items-center w-11 h-11 shrink-0 rounded-full bg-orange nb-display text-lg font-extrabold text-white">{i + 1}</span>
              <div className="pb-6 md:pb-0">
                <p className="mt-1 md:mt-4 text-xs font-extrabold uppercase tracking-[0.14em] text-orange">{when}</p>
                <p className="mt-1.5 flex items-start gap-2 font-extrabold text-[1.05rem] leading-snug"><I className="hidden md:block w-4 h-4 mt-1 shrink-0 text-white/50" />{t}</p>
                <p className="mt-1.5 text-[15px] md:text-sm text-white/65 leading-relaxed">{b}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-10 md:mt-16"><BigCTA where="after_process" dark /></div>
      </div>
    </section>
  );
}

const TURNDOWN = [
  { job: 'A $200 website', why: 'Use Squarespace or Wix and build it yourself in a weekend.' },
  { job: 'Guaranteed number one on Google', why: 'No agency controls Google. Skip anyone selling a guarantee.' },
  { job: 'Live in 48 hours', why: 'Rushed launches skip the redirects that protect your rankings.' },
];

function Proof() {
  return (
    <section className="relative bg-white py-14 md:py-28 px-5 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="text-center">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02] text-dark">
            What clients say about working with us
          </h2>
        </div>

        <div className="mt-9 md:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-7 items-start">
          {/* Rating card */}
          <a href={REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="lg:col-span-3 nb-cover rounded-2xl p-7 text-center block group">
            <Cover glows="center" />
            <p className="nb-display text-[4.2rem] font-extrabold leading-none tracking-[-0.05em]">5.0</p>
            <div className="mt-2"><Stars className="w-5 h-5" /></div>
            <p className="mt-2 text-white/70 font-semibold">rating on Google</p>
            <p className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-orange group-hover:underline">Read the reviews <ArrowRight className="w-4 h-4" /></p>
          </a>
          {/* Reviews on notes */}
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((r, i) => (
              <figure key={r.author} className="nb-sticky nb-sticky--white px-5 pt-6 pb-9 relative" style={{ transform: `rotate(${[-1.4, 1.1, -0.7][i]}deg)` }}>
                <Stars className="w-4 h-4" />
                <blockquote className="mt-3 text-[15px] leading-relaxed text-dark/85 font-medium">"{r.quote}"</blockquote>
                <figcaption className="mt-4">
                  <span className="block font-extrabold text-dark">{r.author}</span>
                  <span className="block text-xs text-gray">{r.role} · Google review</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Credentials: one row, logos in equal boxes so they line up */}
        <div className="mt-12 md:mt-20">
          <h3 className="nb-display text-[1.35rem] md:text-2xl font-extrabold text-dark">Who else has worked with us</h3>
          <ul className="mt-5 grid grid-cols-1 md:grid-cols-3 rounded-2xl bg-white ring-1 ring-dark/[0.08] divide-y md:divide-y-0 md:divide-x divide-dark/[0.08]">
            {[
              { src: '/logos/google-partner.webp', alt: 'Google Partner', w: 440, h: 220, cls: 'h-11', t: 'A Google Partner agency.' },
              { src: '/logos/fresno-state.webp', alt: 'Fresno State', w: 400, h: 85, cls: 'h-6', t: "Built Fresno State's news website and trained their staff on it." },
              { src: '/logos/sba.svg', alt: 'U.S. Small Business Administration', w: 250, h: 70, cls: 'h-8', t: 'Invited to speak on SEO and AI for local businesses.' },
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

        {/* What we say no to: honesty as proof */}
        <div className="mt-6 md:mt-8 nb-cover rounded-2xl px-6 py-7 md:px-10 md:py-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
            <div className="lg:col-span-4">
              <h3 className="nb-display text-[1.35rem] md:text-2xl font-extrabold">Jobs we turn down</h3>
              <p className="mt-2 text-white/65 text-[15px] leading-relaxed">We'll tell you on the first call if we're the wrong fit, and what to do instead.</p>
            </div>
            <ul className="lg:col-span-8 divide-y divide-white/10">
              {TURNDOWN.map(t => (
                <li key={t.job} className="grid grid-cols-1 sm:grid-cols-[minmax(0,13rem)_1fr] gap-x-6 gap-y-1 py-4 first:pt-0 last:pb-0">
                  <p className="font-extrabold text-white flex items-center gap-2.5"><X className="w-4 h-4 shrink-0 text-orange" strokeWidth={3} />{t.job}</p>
                  <p className="text-[15px] text-white/65 leading-snug sm:pl-0 pl-[26px]">{t.why}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const SERVICES = [
  { to: '/local-seo', name: 'Local SEO', b: 'Show up in the top three on Google Maps.' },
  { to: '/local-marketing', name: 'Local Marketing', b: 'Profile management, Local Service Ads, reviews and call tracking.' },
  { to: '/maintenance', name: 'Website Care', b: 'Updates, backups, uptime and form monitoring, from $99 a month.' },
  { to: '/app-development', name: 'App Development', b: 'Customer portals, booking and internal tools.' },
  { to: '/ai-automation', name: 'AI Automation', b: 'Intake, follow-up and after-hours replies.' },
];

function Services() {
  return (
    <section className="relative bg-[#F4F5F7] py-16 md:py-24 px-5">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
        <div className="lg:col-span-4">
          <h2 className="nb-display text-[2.1rem] md:text-[2.8rem] font-extrabold leading-[1.02] text-dark">Need more than a website?</h2>
          <p className="mt-4 text-gray text-lg font-medium">The same team runs the rest of your local marketing.</p>
        </div>
        <ul className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SERVICES.map(s => (
            <li key={s.to}>
              <Link to={s.to} className="group flex h-full items-start justify-between gap-4 rounded-xl bg-white p-5 ring-1 ring-dark/[0.07] hover:ring-orange/50 transition-colors">
                <span>
                  <span className="block font-extrabold text-dark">{s.name}</span>
                  <span className="mt-1 block text-[15px] text-gray leading-snug">{s.b}</span>
                </span>
                <ArrowRight className="w-4 h-4 mt-1 shrink-0 text-gray/50 transition-transform group-hover:translate-x-0.5 group-hover:text-orange" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const FAQS: { q: string; a: ReactNode }[] = [
  { q: 'What does a website cost?', a: <>A template build is <span className="nb-hl">$649, paid once</span>. A custom build starts at $1,995. The care plan is $99 a month, and you can cancel any month.</> },
  { q: 'How long does it take?', a: <>Two to three weeks for a simple site, <span className="nb-hl">three to five for a custom build</span>.</> },
  { q: 'Do I own the website?', a: <>Yes. If you ever leave, <span className="nb-hl">you take everything</span>: domain, hosting, code, content and analytics, at no charge.</> },
  { q: 'Will a new site hurt my Google rankings?', a: <>Not when it is done right. Every old page gets a <span className="nb-hl">301 redirect before launch</span>, and we watch Search Console for two weeks after.</> },
  { q: 'Can I change things myself?', a: <>Yes. Hours, phone, staff, prices and photos are yours to edit. We build on WordPress when you want to edit often, and <span className="nb-hl">hand-code it when pages rarely change</span>.</> },
  { q: 'Do we have to meet in person?', a: <>Only if you want to. Come by the office at <span className="nb-hl">6362 N Figarden Dr. #118</span>, have us come to your shop, or do it all by phone.</> },
];

function Faq() {
  const [i, setI] = useState(0);
  return (
    <section id="faq" className="nb-paper nb-grain relative scroll-mt-4 py-14 md:py-28 px-5 overflow-hidden">
      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-5">
          <h2 className="nb-display text-[2.1rem] md:text-[3.2rem] font-extrabold leading-[1.02] text-dark">
            Before you call
          </h2>
          <div className="mt-8 grid gap-2.5" role="tablist" aria-label="Questions">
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
          <p className="nb-hand mt-5 ml-6 hidden lg:flex items-center gap-2 text-[1.4rem] text-orange">
            <HandArrow className="w-10 h-7 -rotate-[150deg]" /> tap a question
          </p>
        </div>
        <div className="lg:col-span-7 lg:sticky lg:top-10">
          <div className="nb-sheet nb-paper nb-spiral pl-12 pr-7 md:pr-10 pt-10 pb-9 min-h-[320px]" role="tabpanel">
            <span aria-hidden="true" className="absolute right-8 -top-1 w-7 h-12 bg-orange [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]" />
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-orange">Question 0{i + 1}</p>
            <h3 className="nb-display mt-3 text-[1.9rem] md:text-[2.3rem] font-extrabold leading-[1.08] text-dark">{FAQS[i].q}</h3>
            <p className="mt-5 text-lg leading-relaxed text-dark/75 font-medium">{FAQS[i].a}</p>
            <div className="mt-8 pt-5 border-t border-dashed border-dark/15 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button type="button" onClick={() => goQuote('faq')} className="inline-flex items-center gap-2 font-extrabold text-orange hover:underline">
                Get my free quote <ArrowRight className="w-4 h-4" strokeWidth={2.75} />
              </button>
              <span className="inline-flex items-center gap-1.5 text-sm text-gray"><ShieldCheck className="w-4 h-4" /> No contract</span>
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
              <p className="nb-hand text-[1.6rem] text-[#FFB067] rotate-[-2deg]">one call, one price, no pressure</p>
              <h2 className="nb-display mt-2 text-[2.3rem] md:text-[3.5rem] font-extrabold leading-[1.0]">
                Find out what your website <span className="text-orange">would cost</span>
              </h2>
              <p className="mt-5 text-lg text-white/70 font-medium max-w-[32rem]">
                Send the form and Victor calls you back within a few hours with a price. Or call now.
              </p>
              <a href={`tel:${PHONE_TEL}`} onClick={() => trackEvent('lp_call_click', { where: 'final' })} className="mt-7 inline-flex items-center gap-3 nb-display text-[1.7rem] md:text-[2rem] font-extrabold hover:text-orange">
                <span className="grid place-items-center w-12 h-12 rounded-full bg-white/10 ring-1 ring-white/15"><Phone className="w-5 h-5 text-orange" strokeWidth={2.5} /></span>
                {PHONE_SHOWN}
              </a>
              <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/60">
                <span className="inline-flex items-center gap-1.5"><Stars className="w-3.5 h-3.5" /> 5.0 on Google</span>
                <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 text-orange" /> 6362 N Figarden Dr. #118, Fresno</span>
              </div>
            </div>
            <div className="lg:col-span-5 relative">
              <div className="rounded-2xl bg-white/[0.06] ring-1 ring-white/10 p-4 pt-12">
                <HeroQuoteForm formId="quote-final" source={SOURCE} />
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
          <Link to="/privacy" className="hover:text-white">Privacy</Link>
          <Link to="/terms" className="hover:text-white">Terms</Link>
        </div>
      </div>
    </footer>
  );
}

export function WebDesignAdsLanding() {
  return (
    <div className="nb-root min-h-screen bg-white selection:bg-orange selection:text-white">
      <SeoHead
        title="Fresno Web Design From $1,995 | Boostify USA"
        description="Custom websites for Fresno businesses, built by a local team you can meet in person. Prices printed up front, no contract, and you own everything."
        canonicalUrl="/lp/web-design"
        noIndex
      />
      <Helmet>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..800&family=Caveat:wght@500..700&display=swap" />
      </Helmet>
      <Hero />
      <Problems />
      <Work />
      <Local />
      <BeforeAfter />
      <Prices />
      <Process />
      <Proof />
      <Services />
      <Faq />
      <FinalCta />
      <LpFooter />
      <ReviewToast />
      <MobileBar />
    </div>
  );
}
