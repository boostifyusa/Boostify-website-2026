import { useRef, useState, useEffect, useCallback } from 'react';
import { Navigation } from '../components/Navigation';
import { SeoHead } from '../components/SeoHead';
import { Footer } from '../components/Footer';
import { ProcessSection } from '../components/ProcessSection';
import { StatsSection } from '../components/StatsSection';
import { WorkShowcase } from '../components/WorkShowcase';
import { WorkSlides } from '../components/work/WorkSlides';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { CTASection } from '../components/CTASection';
import { TrustBadges } from '../components/TrustBadges';
import { HeroQuoteForm } from '../components/HeroQuoteForm';
import { PhoneMockup } from '../components/PhoneMockup';
import { TechMarquee } from '../components/TechMarquee';
import portfolioMedia from '../data/portfolio-media.json';

// Versioned phone captures (the ?v= hash busts the year-long asset cache when a capture is retaken)
const phoneShot = (slug: string) => (portfolioMedia as Record<string, { mobile: string | null }>)[slug]?.mobile || `/work/${slug}/mobile.webp`;
import { Link } from 'react-router-dom';
import {
    ArrowRight, ArrowLeft, ArrowUpRight, Check, Zap, MapPin,
    Code2, Gauge, Braces, FileText, Building2, ServerCog,
    Tractor, Wrench, Scale, Stethoscope, UtensilsCrossed, Truck,
    ChevronDown, Phone, Star, Sparkles
} from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';

const homeSchema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://boostifyusa.com/#localbusiness",
    // Name and description match the Google Business Profile word for word
    // (source of truth: Boostify Brain wiki/design/boostify-nap.md).
    "name": "Boostify USA Web Design & SEO",
    "url": "https://boostifyusa.com/",
    "description": "Boostify USA Web Design & SEO is an agency in Fresno. We build small-business websites and help owners get found online and use AI. I'm Victor Joaquin. I started building websites at 16 and spent time inside several of the bigger agencies in town before starting my own. We did the WordPress build for Fresno State's news site and trained their staff on it, and I've run workshops for the SBA. You own your website and your domain.",
    "hasMap": "https://www.google.com/maps?cid=5709723330865512710",
    "sameAs": [
        "https://www.google.com/maps?cid=5709723330865512710",
        "https://www.facebook.com/boostifyusa/",
        "https://www.instagram.com/boostifyusa/",
        "https://www.yelp.com/biz/boostify-usa-web-design-and-seo-fresno-5"
    ],
    "address": {
        "@type": "PostalAddress",
        "streetAddress": "6362 N Figarden Dr. #118",
        "addressLocality": "Fresno",
        "addressRegion": "CA",
        "postalCode": "93722",
        "addressCountry": "US"
    },
    "geo": {
        "@type": "GeoCoordinates",
        "latitude": 36.8250248,
        "longitude": -119.8684005
    },
    "areaServed": [
        { "@type": "AdministrativeArea", "name": "Fresno County, CA" },
        { "@type": "AdministrativeArea", "name": "Madera County, CA" },
        { "@type": "AdministrativeArea", "name": "Tulare County, CA" }
    ],
    "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Digital Marketing Services",
        "itemListElement": [
            { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Website Design" } },
            { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "SEO Optimization" } },
            { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Local Marketing" } }
        ]
    },
    "priceRange": "$$",
    "telephone": "+1-559-785-3834",
    "contactPoint": [
        { "@type": "ContactPoint", "telephone": "+1-559-785-3834", "contactType": "sales" },
        { "@type": "ContactPoint", "telephone": "+1-559-785-3834", "contactType": "customer service" }
    ],
    "email": "hello@boostifyusa.com",
    "logo": "https://boostifyusa.com/icon.png",
    "openingHoursSpecification": [
        { "@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], "opens": "00:00", "closes": "23:59" }
    ]
};

// ─── Service rail ───────────────────────────────────────────────────────────
const services = [
    { to: '/web-design', kind: 'web', featured: true, name: 'Web Design', cta: 'See the build spec',
      blurb: 'Hand-coded or WordPress on a lean setup. It loads in under two seconds on a phone and you can still edit the parts you need to edit.' },
    { to: '/local-seo', kind: 'seo', name: 'Local SEO', cta: 'How ranking works',
      blurb: 'Everything that decides if you show up in the top three on Google Maps.' },
    { to: '/local-marketing', kind: 'map', name: 'Local Marketing', cta: 'Campaigns and LSAs',
      blurb: 'Profile management, Local Service Ads, reviews, and the call tracking that shows which one paid.' },
    { to: '/app-development', kind: 'app', name: 'App Development', cta: 'What we build',
      blurb: 'Customer portals, booking, and internal tools for when a regular website is not the right fit.' },
    { to: '/ai-automation', kind: 'ai', name: 'AI Automation', cta: 'Where it helps',
      blurb: 'Intake, follow-up, and after-hours replies so your leads aren\u2019t sitting there until Monday.' },
    { to: '/maintenance', kind: 'care', name: 'Website Care', cta: 'Plans from $99',
      blurb: 'Updates, backups, uptime and form monitoring, and content changes on request.' },
];

// Card artwork. Per the brand system these are small device/product mockups
// carrying real content, not grey skeleton bars. The previous pass used
// placeholder rectangles, which is the generated-placeholder look.
function ServiceVisual({ kind }: { kind: string }) {
    if (kind === 'web') {
        // A real local business page in a browser frame, with the speed score
        // we actually build to sitting on top of it.
        return (
            <div className="absolute inset-0 px-5 pt-5 flex items-end">
                <div className="sv-page relative w-full bg-white rounded-t-lg border border-gray-light border-b-0 overflow-hidden shadow-sm">
                    <div className="flex items-center gap-1.5 px-3 py-2 border-b border-gray-light bg-white">
                        <span className="w-2 h-2 rounded-full bg-gray-light" />
                        <span className="w-2 h-2 rounded-full bg-gray-light" />
                        <span className="ml-1.5 flex-1 max-w-[10rem] rounded bg-light px-2 py-0.5 text-[8px] font-medium text-gray truncate">
                            yourshopname.com
                        </span>
                    </div>
                    <div className="px-4 py-3.5">
                        <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-orange-hover mb-1">Fresno &amp; Clovis</p>
                        <p className="text-[15px] font-black text-dark leading-[1.05] tracking-tight mb-2">
                            The service they<br />searched for.
                        </p>
                        <div className="flex items-center gap-2">
                            <span className="sv-cta inline-block rounded bg-orange px-2.5 py-1 text-[8px] font-bold text-white">
                                Call now
                            </span>
                            <span className="text-[8px] font-bold text-gray">Open 24 hrs</span>
                        </div>
                    </div>
                    <div className="sv-score absolute top-9 right-3 flex items-center gap-1.5 rounded-full bg-white border border-gray-light px-2 py-1 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        <span className="text-[9px] font-black text-dark tabular-nums">98</span>
                        <span className="text-[7px] font-bold text-gray uppercase tracking-wider">speed</span>
                    </div>
                </div>
            </div>
        );
    }

    if (kind === 'seo') {
        // The map pack, which is what ranking actually looks like to a customer.
        // On hover the top result holds and the two beneath it recede.
        const rows = [
            { n: 'Your business', r: '5.0', c: 'Truck washing service' },
            { n: 'Competitor', r: '4.2', c: 'Car wash' },
            { n: 'Competitor', r: '4.0', c: 'Car wash' },
        ];
        return (
            <div className="absolute inset-0 p-4 flex flex-col justify-center gap-1.5">
                {rows.map((row, i) => (
                    <div
                        key={i}
                        className={`sv-rank flex items-center gap-2 rounded-md px-2.5 py-1.5 border ${
                            i === 0 ? 'bg-white border-orange/40' : 'bg-white/70 border-gray-light'
                        }`}
                    >
                        <span className={`text-[9px] font-black tabular-nums ${i === 0 ? 'text-orange-hover' : 'text-gray'}`}>
                            {i + 1}
                        </span>
                        <span className="flex-1 min-w-0">
                            <span className="block text-[9px] font-bold text-dark truncate leading-tight">{row.n}</span>
                            <span className="block text-[7px] font-medium text-gray truncate">{row.c}</span>
                        </span>
                        <span className="flex items-center gap-0.5 shrink-0">
                            <Star size={8} className="text-orange" fill="currentColor" strokeWidth={0} />
                            <span className="text-[8px] font-bold text-dark tabular-nums">{row.r}</span>
                        </span>
                    </div>
                ))}
            </div>
        );
    }

    if (kind === 'map') {
        // A Google Business Profile card, which is the thing this service manages.
        return (
            <div className="absolute inset-0 p-4 flex items-center">
                <div className="sv-gbp w-full rounded-lg bg-white border border-gray-light p-3 shadow-sm">
                    <div className="flex items-start gap-2 mb-2">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-orange/10">
                            <MapPin size={13} className="text-orange" fill="currentColor" strokeWidth={0} />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-[10px] font-black text-dark leading-tight truncate">Boostify USA</span>
                            <span className="block text-[8px] font-medium text-gray truncate">Website designer &middot; Fresno</span>
                        </span>
                    </div>
                    <div className="flex items-center gap-1 mb-2.5">
                        <span className="text-[9px] font-black text-dark tabular-nums">5.0</span>
                        {[0, 1, 2, 3, 4].map(i => (
                            <Star key={i} size={8} className="sv-star text-orange" fill="currentColor" strokeWidth={0} />
                        ))}
                        <span className="text-[8px] font-medium text-gray ml-0.5">(9)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="rounded bg-orange px-2 py-0.5 text-[8px] font-bold text-white">Call</span>
                        <span className="rounded border border-gray-light px-2 py-0.5 text-[8px] font-bold text-dark">Directions</span>
                        <span className="ml-auto text-[8px] font-bold text-green-600">Open</span>
                    </div>
                </div>
            </div>
        );
    }

    if (kind === 'app') {
        // A dispatch screen, because that is what these builds usually are.
        return (
            <div className="absolute inset-0 flex items-end justify-center">
                <div className="sv-screen w-[7.5rem] rounded-t-[1.1rem] border-2 border-dark/85 border-b-0 bg-white px-2 pt-2.5 h-[86%] overflow-hidden">
                    <div className="mx-auto mb-2 h-1 w-7 rounded-full bg-dark/20" />
                    <p className="text-[8px] font-black text-dark mb-1.5 px-0.5">Today &middot; 3 jobs</p>
                    {[
                        { t: '7:30a', n: 'Figarden Dr', s: 'Done' },
                        { t: '9:00a', n: 'Shaw Ave', s: 'En route' },
                        { t: '1:15p', n: 'Clovis Ave', s: 'Queued' },
                    ].map((j, i) => (
                        <div key={i} className="sv-job mb-1 rounded border border-gray-light px-1.5 py-1">
                            <div className="flex items-center justify-between gap-1">
                                <span className="text-[7px] font-bold text-dark truncate">{j.n}</span>
                                <span className="text-[6px] font-bold text-gray tabular-nums shrink-0">{j.t}</span>
                            </div>
                            <span className={`text-[6px] font-bold ${i === 0 ? 'text-green-600' : i === 1 ? 'text-orange-hover' : 'text-gray'}`}>
                                {j.s}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (kind === 'ai') {
        // An after-hours message and the reply that went out without anybody there.
        return (
            <div className="absolute inset-0 p-4 flex flex-col justify-center gap-2">
                <div className="max-w-[78%] rounded-lg rounded-tl-sm bg-white border border-gray-light px-2.5 py-1.5">
                    <p className="text-[8px] font-medium text-dark leading-snug">
                        Do you do roof repair in Clovis?
                    </p>
                    <p className="text-[6px] font-bold text-gray mt-0.5 tabular-nums">9:47 PM</p>
                </div>
                <div className="sv-reply max-w-[86%] self-end rounded-lg rounded-br-sm bg-dark px-2.5 py-1.5">
                    <p className="text-[8px] font-medium text-white leading-snug">
                        We do. Want the first opening Thursday?
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                        <Sparkles size={7} className="text-orange" />
                        <span className="text-[6px] font-bold uppercase tracking-wider text-white/60">Auto-reply &middot; 9:47 PM</span>
                    </div>
                </div>
            </div>
        );
    }

    // Care: a status-page uptime strip, the artifact a monitoring plan produces.
    return (
        <div className="absolute inset-0 p-4 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] font-black text-dark">Uptime</span>
                <span className="text-[9px] font-black text-dark tabular-nums">99.98%</span>
            </div>
            <div className="flex items-end gap-[3px] h-9">
                {Array.from({ length: 26 }).map((_, i) => (
                    <span
                        key={i}
                        className={`sv-tick flex-1 rounded-sm ${i === 17 ? 'bg-orange' : 'bg-green-500'}`}
                        style={{ height: i === 17 ? '62%' : '100%', ['--i' as string]: i }}
                    />
                ))}
            </div>
            <div className="flex items-center gap-1.5 mt-2.5">
                <span className="sv-dot w-1.5 h-1.5 rounded-full bg-green-500" />
                <span className="text-[7px] font-bold text-gray uppercase tracking-[0.12em]">90 days &middot; 1 incident</span>
            </div>
        </div>
    );
}

// ─── What ships with every build (concrete spec, not adjectives) ─────────────
// Each item leads with what it means for the owner and keeps the spec as the
// proof underneath. Nobody hires an agency because they want JSON-LD; they hire
// because the phone is quiet. The technical line still earns the search traffic
// and gives them something to hold us to.
const included = [
    {
        icon: Code2,
        title: 'It loads before they give up',
        body: 'Hand-coded if the website rarely changes, WordPress if you want to be able to edit it yourself. About half of what we build is WordPress, and all of it goes out lean. Most slow WordPress sites run a paid theme with thirty or forty plugins, and a plugin can load its scripts on every page.',
    },
    {
        icon: Gauge,
        title: 'Fast on the phones your customers use',
        body: 'LCP under 2.5 seconds and CLS under 0.1, measured on a mid-range Android over 4G. Many web designers skip that last part. Your website was designed on a Mac wired to fiber, and that\u2019s not the machine your customer is holding in a truck cab.',
    },
    {
        icon: Braces,
        title: 'Your hours and number show up in the search result',
        body: 'People see them before they click through. We add schema (JSON-LD) that gives Google your address, hours and phone in a format it can\u2019t get wrong, so it isn\u2019t guessing from your footer and getting it wrong.',
    },
    {
        icon: FileText,
        title: 'You can change your own prices and hours',
        body: 'Most shops only need to edit five things: hours, phone, staff, prices and photos. We set those up so you can change them yourself without calling anyone. Everything else stays locked so a quick edit on Tuesday can\u2019t break the whole site.',
    },
    {
        icon: Building2,
        title: 'You can tell which calls came from the map',
        body: 'We set up your Google Business Profile with the right categories, service areas and tracked links. Once that\u2019s done you can finally see which calls came from the map and which came from search. Without it every lead just shows up as direct.',
    },
    {
        icon: ServerCog,
        title: 'You keep the rankings you already have',
        body: 'Every URL on the old site gets inventoried and pointed at its replacement with a 301 before launch. This is the step that gets skipped, and skipping it\u2019s why a redesign so often quietly costs a business its traffic. The map is a spreadsheet and you get a copy.',
    },
];

// ─── Published pricing (same numbers we quote on the phone) ──────────────────
const tiers = [
    {
        name: 'Template build',
        price: '$649',
        unit: 'one time',
        who: 'A business that needs a website up this month and does not need anything custom.',
        points: ['Up to 5 pages', 'Your branding on a proven layout', 'Mobile, SSL, and basic schema', 'Live in about a week'],
    },
    {
        name: 'Custom build',
        price: '$1,995',
        unit: 'starting',
        who: 'A business that competes on Google and needs a site that brings in work.',
        points: ['Designed and coded for you', 'Core Web Vitals work included', 'Full schema and GBP setup', 'Live in 3 to 5 weeks'],
        featured: true,
    },
    {
        name: 'Care plan',
        price: '$99',
        unit: 'per month',
        who: 'Anyone who doesn\u2019t want to worry about updates, backups, or a broken form.',
        points: ['Content changes on request', 'Uptime and form monitoring', 'Security patches and backups', 'Cancel any month'],
    },
];

// ─── Fresno sectors, with the specific thing each one actually needs ─────────
const industries = [
    {
        icon: Tractor,
        name: 'Agriculture and equipment',
        body: 'Growers and dealers sell on spec sheets and service area, and most ag websites in the Valley hide both under a stock photo of a field. We build searchable equipment lists and a quote form that reaches a phone someone answers during harvest.',
    },
    {
        icon: Wrench,
        name: 'HVAC, plumbing, roofing, electrical',
        body: 'Trade jobs are won on Google Maps at 9pm in July by whoever loads first and shows a phone number. One page per service, so each one can rank on its own, with call tracking on every one.',
    },
    {
        icon: Scale,
        name: 'Legal practices',
        body: 'One page per practice area, because one services page can\u2019t rank for seven things at once. Attorney bios with real bar numbers, and intake forms that keep the spam bots out of a small firm\u2019s inbox.',
    },
    {
        icon: Stethoscope,
        name: 'Dental and medical',
        body: 'New patient paperwork and appointment requests that don\u2019t go through regular email. Text big enough to read at arm\u2019s length, which matters once you see who is filling out the form.',
    },
    {
        icon: UtensilsCrossed,
        name: 'Restaurants and food',
        body: 'Your menu as HTML text, not a PDF or a photo of the board, because Google can\u2019t read a picture of the word birria. That one detail is why most restaurant sites miss the search for the dish by name.',
    },
    {
        icon: Truck,
        name: 'Auto, truck, and fleet',
        body: 'Bay counts, turnaround times, fleet account pages, and hours that match your Google listing, because on most shop sites they don\u2019t. Full Throttle Suspension is one of ours, the website at the top of this page.',
    },
];

// ─── Service area ────────────────────────────────────────────────────────────
const neighborhoods = [
    'Old Fig Garden', 'Woodward Park', 'Tower District', 'Downtown Fresno',
    'River Park', 'Sunnyside', 'Bullard', 'Fig Garden Village',
];

const cityPages = [
    { name: 'Fresno', to: '/' },
    { name: 'Clovis', to: '/clovis-web-design' },
    { name: 'Madera', to: '/madera-marketing-agency' },
    { name: 'Sanger', to: '/sanger-marketing-agency' },
    { name: 'Visalia', to: '/visalia-web-design' },
    { name: 'Tulare', to: '/tulare-marketing-agency' },
    { name: 'Hanford', to: '/hanford-marketing-agency' },
    { name: 'Merced', to: '/merced-marketing-agency' },
    { name: 'Modesto', to: '/modesto-web-design' },
];

// ─── Jobs we say no to, and where they should go instead ────────────────────
const turndown = [
    {
        job: 'A $200 website',
        why: 'Nobody can write and build a real site from scratch for $200. You\u2019d be paying for a template that already exists, with a markup.',
        instead: 'Go straight to Squarespace or Wix and do it yourself in a weekend. You will get the same result and keep the difference.',
    },
    {
        job: 'A store carrying more than a few hundred products',
        why: 'Inventory sync, sales tax, shipping rules and returns are their own specialty with their own experts. If we took the job we would be learning it on your money and on your launch date.',
        instead: 'A Shopify Plus partner. Ask us and we\u2019ll name two in the Valley.',
    },
    {
        job: 'Guaranteed number one on Google',
        why: 'No agency controls Google. The ones who guarantee number one are either picking a keyword nobody searches or they\u2019re planning to blame you in month four.',
        instead: 'Hire someone who shows you their process and reports. Skip anyone selling a guarantee.',
    },
    {
        job: 'Live in 48 hours',
        why: 'Rushed launches skip the redirects, and that\u2019s the one step that protects the rankings you already have.',
        instead: 'If your old site is still up, we can fix what\u2019s broken this week and build the new one properly behind it.',
    },
];

// ─── Questions worth asking any agency, including us ─────────────────────────
const vetting = [
    {
        q: 'Who owns the domain and the hosting account the day I leave?',
        a: 'If the answer is anything but you, the site lives in their account and stays with them. Get that in writing before you pay a deposit. Ours says you own it and the transfer is always free.',
    },
    {
        q: 'What did the last three sites you shipped score on PageSpeed?',
        a: 'Anyone can promise a score for a site that doesn\u2019t exist yet. Ask for three live websites, open pagespeed.web.dev while you\u2019re still on the phone, and test them yourself.',
    },
    {
        q: 'Are the reviews on your website real, and where do I read them?',
        a: 'Ours sit on our Google Business Profile. There are eight and they\u2019re all five stars. Eight is a small number and we would rather you see the real count than a badge we drew ourselves in Illustrator.',
    },
    {
        q: 'What happens to my rankings during the rebuild?',
        a: 'If they don\u2019t bring up redirects on their own, your traffic is probably going to drop after launch and they\u2019ll tell you it\u2019s normal for a redesign.',
    },
    {
        q: 'Who picks up the phone in six months?',
        a: 'Ours is (559) 785-3834 and it rings in Fresno. Ask where the number you\u2019re dialing rings, and ask before you sign anything.',
    },
];

// ─── FAQ (rendered in HTML, mirrored into FAQPage schema) ───────────────────
const faqs = [
    {
        q: 'I called two web designers and neither would give me a number. What does website design in Fresno cost?',
        a: 'Template build, $649, paid once. Custom build, $1,995 and up, depending on how many pages have to be built rather than assembled. Care plan, $99 a month, optional, cancel whenever. An agency that won’t quote a range before a discovery call is keeping the option to price you off your reaction.',
    },
    {
        q: 'Are you a web designer or a web developer?',
        a: 'Both. We’re a Fresno web design company that also does website development, and people looking for a web developer in Fresno usually want the same thing as people looking for a designer: a site that loads fast and makes the phone ring. We hand-code the sites that rarely change and build in WordPress when you want to edit it yourself. We did the WordPress build for Fresno State’s news site and trained their staff on it.',
    },
    {
        q: 'My busy season starts in six weeks. Can you be live by then?',
        a: 'A template build, yes. A custom build takes 3 to 5 weeks, so we’ll tell you on the first call whether six is enough. The staging link goes up in week two and stays live until launch so you can check where it stands.',
    },
    {
        q: 'My last web designer won’t hand over my domain. Who owns what when we’re all done?',
        a: 'You do. Domain, hosting account, code, content and analytics, transferred on request, in writing, for free. Whoever holds the registrar login controls the domain no matter who paid the invoice, so get that login in your name before you pay any web designer in Fresno a deposit, us included.',
    },
    {
        q: 'I rank on the first page right now and I am scared a rebuild kills it. Does it?',
        a: 'It does when the URLs go unmapped. Google has your old addresses indexed, and a new site with new addresses orphans every one of them unless each old URL gets a 301 redirect to its replacement before launch. We inventory the old site, write the redirect map, keep the titles and headings that are already earning the ranking, and watch Search Console for two weeks after launch.',
    },
    {
        q: 'I already paid for a website two years ago. Do I have to start over?',
        a: 'Often not. If the platform is current and the problem is speed or thin content, fixing it costs less than replacing it and we’ll say so. An abandoned theme carrying forty plugins costs more to repair than to rebuild, because every fix has to be re-tested against every plugin.',
    },
    {
        q: 'I am in Visalia, not Fresno. Does that change anything?',
        a: 'No. Most of our work is Fresno and Clovis, and we build across Madera, Sanger, Visalia, Tulare, Hanford, Merced and Modesto. We’ll drive out to your shop.',
    },
    {
        q: 'Do I have to hire a second company for SEO after the site is built?',
        a: 'No. Schema, page structure, internal links and Google Business Profile setup ship inside the custom build. SEO sold as a separate retainer right after launch usually means it was left out of the launch on purpose.',
    },
];

const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
};

export function HomePageV2() {
    const { scrollY } = useScroll();

    // Service rail: arrows scroll one card and disable at the ends.
    const railRef = useRef<HTMLDivElement>(null);
    const [canScroll, setCanScroll] = useState({ left: false, right: false });
    const [railProgress, setRailProgress] = useState(0);
    const [railIndex, setRailIndex] = useState(1);

    const readRail = useCallback(() => {
        const el = railRef.current;
        if (!el) return;
        const max = el.scrollWidth - el.clientWidth;
        setCanScroll({ left: el.scrollLeft > 8, right: el.scrollLeft < max - 8 });
        setRailProgress(max > 0 ? Math.min(1, (el.scrollLeft + el.clientWidth) / el.scrollWidth) : 1);
        const cards = Array.from(el.children).filter(c => c.tagName === 'A') as HTMLElement[];
        const here = cards.findIndex(c => c.offsetLeft >= el.scrollLeft - 12);
        setRailIndex(here === -1 ? cards.length : here + 1);
    }, []);

    useEffect(() => {
        readRail();
        const el = railRef.current;
        if (!el) return;
        el.addEventListener('scroll', readRail, { passive: true });
        window.addEventListener('resize', readRail);
        return () => {
            el.removeEventListener('scroll', readRail);
            window.removeEventListener('resize', readRail);
        };
    }, [readRail]);

    // Mouse drag on the rail. Touch scrolls natively, so this is mouse-only.
    //
    // Snap is gone entirely (it pinned cards to the left edge and re-fired on
    // any hover transform), so the drag just moves scrollLeft and hands its
    // velocity to a short inertial glide on release so it does not dead-stop.
    const dragState = useRef({ active: false, startX: 0, startScroll: 0, moved: 0, vx: 0, lastX: 0, lastT: 0 });
    const glideRef = useRef<number | null>(null);
    const draggedRef = useRef(false);

    // One permanent capture listener decides it, rather than one attached and
    // torn down inside every pointerup.
    useEffect(() => {
        const el = railRef.current;
        if (!el) return;
        const onClick = (ev: MouseEvent) => {
            if (draggedRef.current) { ev.preventDefault(); ev.stopPropagation(); }
            draggedRef.current = false;
        };
        el.addEventListener('click', onClick, true);
        return () => el.removeEventListener('click', onClick, true);
    }, []);

    const onRailPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        const el = railRef.current;
        if (!el) return;

        if (glideRef.current) { cancelAnimationFrame(glideRef.current); glideRef.current = null; }
        el.classList.add('is-dragging');

        dragState.current = {
            active: true, startX: e.clientX, startScroll: el.scrollLeft,
            moved: 0, vx: 0, lastX: e.clientX, lastT: performance.now(),
        };

        const onMove = (ev: PointerEvent) => {
            const d = dragState.current;
            if (!d.active) return;
            ev.preventDefault();
            const dx = ev.clientX - d.startX;
            d.moved = Math.max(d.moved, Math.abs(dx));

            const now = performance.now();
            const dt = now - d.lastT;
            if (dt > 0) {
                // px per ms, smoothed so a single jittery sample cannot spike it
                d.vx = 0.8 * d.vx + 0.2 * ((ev.clientX - d.lastX) / dt);
                d.lastX = ev.clientX;
                d.lastT = now;
            }
            el.scrollLeft = d.startScroll - dx;
        };

        const onUp = () => {
            const d = dragState.current;
            if (!d.active) return;
            d.active = false;
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            el.removeEventListener('pointerup', onUp);
            el.removeEventListener('pointercancel', onUp);
            el.removeEventListener('lostpointercapture', onUp);

            const finish = () => {
                el.classList.remove('is-dragging');
                readRail();
            };

            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            let v = Math.max(-42, Math.min(42, -d.vx * 16)); // px/frame, clamped
            if (reduce || Math.abs(v) < 0.6) { finish(); }
            else {
                const step = () => {
                    v *= 0.94;                      // ease-out decay, no overshoot
                    el.scrollLeft += v;
                    if (Math.abs(v) > 0.4) glideRef.current = requestAnimationFrame(step);
                    else { glideRef.current = null; finish(); }
                };
                glideRef.current = requestAnimationFrame(step);
            }

            // a drag past 5px must not also navigate; a plain click must.
            draggedRef.current = d.moved > 5;
        };

        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onUp);
        el.addEventListener('pointerup', onUp);
        el.addEventListener('pointercancel', onUp);
        el.addEventListener('lostpointercapture', onUp);
    };

    useEffect(() => () => { if (glideRef.current) cancelAnimationFrame(glideRef.current); }, []);

    const scrollRail = (dir: number) => {
        const el = railRef.current;
        if (!el) return;
        const card = el.querySelector('a');
        const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' });
    };



    // Badges leave on scroll. Transform + opacity only: animating `filter: blur()`
    // forces a per-frame repaint and stutters on mid-range phones.
    const badge1Opacity = useTransform(scrollY, [700, 1000], [1, 0]);
    const badge1Y = useTransform(scrollY, [700, 1000], [0, 20]);
    const badge1X = useTransform(scrollY, [700, 1000], [0, 120]);

    const badge2Opacity = useTransform(scrollY, [850, 1150], [1, 0]);
    const badge2Y = useTransform(scrollY, [850, 1150], [0, 30]);
    const badge2X = useTransform(scrollY, [850, 1150], [0, -120]);

    return (
        <div className="min-h-screen bg-white selection:bg-orange selection:text-white">
            <SeoHead
                title="Web Design Fresno | Custom Websites & SEO | Boostify USA"
                description="Fresno web design studio since 2014. We build fast, SEO-ready websites that turn Central Valley visitors into paying customers."
                canonicalUrl="/"
            >
                <link rel="preload" as="image" href="/hero-bg-pattern-micro.webp" />
                <script type="application/ld+json">
                    {JSON.stringify(homeSchema)}
                </script>
                <script type="application/ld+json">
                    {JSON.stringify(faqSchema)}
                </script>
            </SeoHead>

            <Navigation inkOnPhone />

            <main>
                {/* ─── HERO (Original copy, original backgrounds, original browser mockups) ─── */}
                <section data-nav-dark className="relative pt-[6rem] pb-0 md:pt-32 md:pb-20 px-6 overflow-hidden bg-dark md:bg-white">
                    {/* Phones: ink hero dressed in the brand motifs. Orange topographic
                        contours (the Valley map texture from the desktop hero), the
                        "boost signal" rings radiating from the work, a warm glow, and a
                        little film grain so the ink never reads as flat black. */}
                    <div className="md:hidden absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                        <div
                            className="absolute inset-0 opacity-[0.3]"
                            style={{
                                backgroundImage: 'url(/hero-topo-orange.webp)',
                                backgroundSize: '900px auto',
                                backgroundPosition: 'center top',
                                maskImage: 'radial-gradient(70% 42% at 50% 40%, transparent 0%, transparent 58%, rgba(0,0,0,0.55) 80%, #000 100%)',
                                WebkitMaskImage: 'radial-gradient(70% 42% at 50% 40%, transparent 0%, transparent 58%, rgba(0,0,0,0.55) 80%, #000 100%)',
                            }}
                        />
                        <div className="absolute inset-0" style={{ background: 'radial-gradient(120% 45% at 50% 100%, rgba(232,89,12,0.2) 0%, rgba(232,89,12,0.05) 45%, rgba(17,17,17,0) 75%)' }} />
                        <div
                            className="absolute inset-0 opacity-[0.07] mix-blend-overlay"
                            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }}
                        />
                    </div>
                    {/* Topographic Background Pattern */}
                    <div
                        className="hidden md:block absolute inset-0 pointer-events-none opacity-[0.4]"
                        style={{
                            backgroundImage: 'url(/hero-bg-pattern-micro.webp)',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            backgroundRepeat: 'no-repeat'
                        }}
                    />

                    {/* Radial white fade */}
                    <div
                        className="hidden md:block absolute inset-0 pointer-events-none"
                        style={{
                            background: 'radial-gradient(ellipse 60% 50% at 50% 40%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.7) 40%, rgba(255,255,255,0) 100%)'
                        }}
                    />

                    <div className="max-w-7xl mx-auto relative z-10">
                        {/* Centered Content */}
                        <div className="text-center max-w-4xl mx-auto mb-0 md:mb-16 relative">
                            <motion.h1
                                suppressHydrationWarning
                                initial={{ opacity: 1, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                                className="inline-flex items-center gap-2 md:gap-2.5 text-xs md:text-sm font-bold uppercase tracking-[0.12em] md:tracking-[0.13em] text-orange md:text-orange-hover mb-5 md:mb-8 text-wrap"
                            >
                                <MapPin size={14} strokeWidth={3} className="shrink-0" />
                                <span className="md:hidden">Fresno web design, since 2014</span>
                                <span className="hidden md:inline">Fresno web design &amp; SEO, since 2014</span>
                            </motion.h1>

                            <motion.h2
                                suppressHydrationWarning
                                initial={{ opacity: 1, y: 0 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-5xl md:text-6xl lg:text-[5.2rem] font-black text-white md:text-dark leading-[0.95] tracking-tighter mb-6 md:mb-8 max-w-[15ch] mx-auto"
                            >
                                Fresno Web Design That{' '}
                                <span className="relative inline-block md:px-2 isolate">
                                    <span className="hidden md:block absolute inset-0 bg-orange/20 -skew-y-2 rounded-sm -z-10" />
                                    <motion.span
                                        suppressHydrationWarning
                                        initial={{ opacity: 1 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ duration: 0.5, delay: 0.2 }}
                                        className="text-orange relative z-10"
                                    >Actually</motion.span>
                                </span>{' '}
                                Makes the Phone Ring.
                            </motion.h2>

                            {/* Phones: proof as one plain line under the headline */}
                            <p className="md:hidden -mt-1 mb-6 flex items-center justify-center gap-2.5 text-[14px] font-semibold text-white/80">
                                <a href="https://www.google.com/maps?cid=5709723330865512710" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 underline decoration-white/25 underline-offset-4">
                                    <span className="flex items-center" aria-hidden="true">
                                        {[0, 1, 2, 3, 4].map(i => (
                                            <Star key={i} size={13} className="text-orange" fill="currentColor" strokeWidth={0} />
                                        ))}
                                    </span>
                                    5.0 on Google
                                </a>
                                <span className="text-white/30" aria-hidden="true">/</span>
                                <span>Fresno since 2014</span>
                            </p>

                            <motion.p
                                suppressHydrationWarning
                                initial={{ opacity: 1, y: 0 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-base md:text-2xl text-white/65 md:text-gray font-medium mb-7 md:mb-10 leading-[1.6] md:leading-relaxed max-w-[33ch] md:max-w-3xl mx-auto"
                            >
                                Web design in Fresno, CA, the rankings, the Google listing, and follow-up
                                that catches calls you’d otherwise miss. All of it in house, and the
                                prices are published below.
                            </motion.p>

                            <motion.div
                                suppressHydrationWarning
                                initial={{ opacity: 1, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-4 md:mb-12"
                            >
                                <Link
                                    to="/contact"
                                    className="cta-shine group inline-flex items-center justify-center px-10 py-5 bg-orange text-white text-lg font-bold rounded-lg hover:bg-orange-hover active:scale-[0.98] transition-all duration-300 shadow-xl shadow-orange/20 hover:shadow-orange/30 transform hover:-translate-y-1 w-full sm:w-auto"
                                >
                                    <span className="relative z-10 inline-flex items-center">
                                        Book a Free Call
                                        <ArrowRight className="cta-arrow ml-2 h-6 w-6 transition-transform group-hover:translate-x-1" />
                                    </span>
                                </Link>

                                {/* Phones: a live line to the owner instead of a second plain button */}
                                <div className="md:hidden w-full flex items-center gap-3 rounded-xl border border-white/10 bg-[#1a1a1a] p-2.5 pl-3 text-left">
                                    <a href="tel:+15597853834" className="flex flex-1 min-w-0 items-center gap-3">
                                        <span className="relative shrink-0">
                                            <img src="/1733568683912.jpg" alt="Victor Joaquin, owner of Boostify USA" width={200} height={200} className="w-12 h-12 rounded-full object-cover ring-2 ring-white/15" />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block text-[15px] font-bold text-white leading-tight">Talk to Victor</span>
                                            <span className="block text-[13px] font-medium text-white/60 tabular-nums">(559) 785-3834</span>
                                        </span>
                                    </a>
                                    <a href="tel:+15597853834" aria-label="Call Victor" className="shrink-0 w-11 h-11 rounded-full bg-white text-dark flex items-center justify-center active:scale-95 transition">
                                        <Phone size={18} strokeWidth={2.5} />
                                    </a>
                                </div>
                                <a
                                    href="#pricing"
                                    className="hidden md:inline-flex items-center justify-center px-10 py-5 bg-white text-dark border-2 border-dark font-bold text-lg rounded-lg hover:bg-dark hover:text-white transition-all duration-300 w-full sm:w-auto"
                                >
                                    See What It Costs
                                </a>
                            </motion.div>

                            <motion.div
                                suppressHydrationWarning
                                initial={{ opacity: 1 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.5, delay: 0.4 }}
                                className="hidden md:flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm font-bold text-dark uppercase tracking-wide mb-6"
                            >
                                <span className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange" strokeWidth={3} />
                                    You own the domain and the code
                                </span>
                                <span className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange" strokeWidth={3} />
                                    Pricing published below
                                </span>
                                <span className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange" strokeWidth={3} />
                                    No contract
                                </span>
                            </motion.div>

                            {/* Phones: what removes the risk, then who vouches for us */}
                            <div className="md:hidden">
                                <p className="text-[13px] font-semibold text-white/55 mt-4">
                                    No contract. You own the domain and the code.
                                </p>
                                <div className="mt-9 pt-8 border-t border-white/10 flex items-center justify-center gap-7" aria-label="Trusted by">
                                    <img src="/logos/sba.svg" alt="U.S. Small Business Administration" width={250} height={70} className="h-7 w-auto brightness-0 invert opacity-60" />
                                    <img src="/logos/fresno-state-white.webp" alt="Fresno State" width={400} height={85} className="h-6 w-auto opacity-70" />
                                    <img src="/logos/google-partner-white.webp" alt="Google Partner" width={344} height={220} className="h-10 w-auto opacity-70" />
                                </div>
                            </div>
                        </div>

                        {/* Phones: three real client sites rising out of the hero. Side
                            phones tuck behind the centre one, about two thirds showing,
                            so all three stay on screen at 375px. */}
                        <div className="md:hidden relative h-[318px] mt-10 -mx-6 overflow-hidden" aria-label="Client websites built by Boostify USA">
                            <PhoneMockup
                                src={phoneShot('sequoia-air-co')}
                                alt="Sequoia Air Co. website on a phone, built by Boostify USA"
                                className="absolute top-12 left-[24%] -translate-x-1/2 w-[148px] -rotate-[7deg] brightness-[0.8]"
                            />
                            <PhoneMockup
                                src={phoneShot('blc-custom-homes')}
                                alt="BLC Custom Homes website on a phone, built by Boostify USA"
                                className="absolute top-12 left-[76%] -translate-x-1/2 w-[148px] rotate-[7deg] brightness-[0.8]"
                            />
                            <PhoneMockup
                                src={phoneShot('green-and-clean')}
                                alt="Green & Clean website on a phone, built by Boostify USA"
                                bar="dark"
                                eager
                                className="absolute top-0 left-1/2 -translate-x-1/2 w-[176px] z-10"
                            />
                            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-dark via-dark/70 to-transparent z-20" aria-hidden="true" />
                        </div>

                    </div>
                </section>

                {/* Phones: the platforms band runs straight on from the dark hero */}
                <TechMarquee className="md:hidden pt-6 pb-12" />

                {/* ─── OVERLAPPING PORTFOLIO MOCKUP + FLOATING BADGES + STATS BAR ─── */}
                <section className="relative z-20 pb-10 md:pb-20 bg-white overflow-x-clip">
                    <div className="max-w-6xl mx-auto px-6 md:-mt-20 relative">
                        {/* Floating badges, leave on scroll */}
                        <motion.div
                            suppressHydrationWarning
                            initial={{ opacity: 1, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.8, duration: 0.5, ease: 'easeOut' }}
                            style={{ opacity: badge1Opacity, y: badge1Y, x: badge1X }}
                            className="absolute top-[15%] -right-8 md:-right-12 z-30 bg-dark rounded-xl shadow-2xl shadow-dark/30 px-5 py-3.5 flex items-center gap-3 hidden lg:flex"
                        >
                            <div className="w-10 h-10 rounded-xl bg-orange/20 flex items-center justify-center">
                                <Zap size={20} className="text-orange" strokeWidth={2.5} />
                            </div>
                            <div>
                                <div className="text-sm font-black text-white leading-tight">98 PageSpeed</div>
                                <div className="text-xs text-white/60 font-medium">Scored on a phone</div>
                            </div>
                        </motion.div>

                        <motion.div
                            suppressHydrationWarning
                            initial={{ opacity: 1, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 1.1, duration: 0.5, ease: 'easeOut' }}
                            style={{ opacity: badge2Opacity, y: badge2Y, x: badge2X }}
                            className="absolute bottom-12 -left-6 md:-left-8 z-30 bg-dark rounded-xl shadow-2xl shadow-dark/30 px-5 py-3.5 flex items-center gap-3 hidden lg:flex"
                        >
                            <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                                <Check size={20} className="text-green-400" strokeWidth={3} />
                            </div>
                            <div>
                                <div className="text-sm font-black text-white leading-tight">Schema shipped</div>
                                <div className="text-xs text-white/60 font-medium">Not sold separately</div>
                            </div>
                        </motion.div>

                        {/* Browser mockup */}
                        <motion.div
                            suppressHydrationWarning
                            initial={{ opacity: 1, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.4 }}
                            className="hidden md:block bg-white rounded-xl border border-gray-light shadow-[0_30px_70px_-30px_rgba(17,17,17,0.45)] mb-10 md:mb-16 overflow-hidden relative z-10"
                        >
                            {/* Browser chrome. The old version centred the URL field with
                                mx-auto, which no browser does, and nested a rounded-t-2xl
                                bar inside a rounded-xl frame so the corners disagreed. The
                                frame clips now, so the chrome needs no radius of its own. */}
                            <div className="bg-light border-b border-gray-light px-3.5 py-2.5 flex items-center gap-3">
                                <div className="flex items-center gap-1.5 shrink-0">
                                    <span className="w-3 h-3 rounded-full bg-[#FF5F57]" />
                                    <span className="w-3 h-3 rounded-full bg-[#FEBC2E]" />
                                    <span className="w-3 h-3 rounded-full bg-[#28C840]" />
                                </div>

                                <div className="hidden sm:flex items-center gap-1 shrink-0 text-dark/25">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                                </div>

                                {/* left-aligned and full width, like the real thing */}
                                <div className="flex-1 min-w-0 flex items-center gap-1.5 h-7 bg-white border border-gray-light rounded-md px-2.5">
                                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-dark/30 shrink-0" aria-hidden="true">
                                        <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    </svg>
                                    <span className="text-[11px] font-medium text-dark/55 truncate">fullthrottlesuspension.com</span>
                                </div>

                                <div className="hidden sm:flex items-center gap-[3px] shrink-0 text-dark/20">
                                    <span className="w-[3px] h-[3px] rounded-full bg-current" />
                                    <span className="w-[3px] h-[3px] rounded-full bg-current" />
                                    <span className="w-[3px] h-[3px] rounded-full bg-current" />
                                </div>
                            </div>

                            <div className="bg-gray-100 aspect-[16/10] w-full overflow-hidden relative">
                                {/* lazy: this frame is desktop-only, and a lazy image inside a
                                    hidden parent is never downloaded on phones */}
                                <img
                                    src="/FTS-Mock.webp"
                                    loading="lazy"
                                    decoding="async"
                                    alt="Full Throttle Suspension website, built by Boostify USA"
                                    className="absolute inset-0 w-full h-full object-cover object-top"
                                />
                            </div>
                        </motion.div>
                    </div>

                    {/* Phones: the platforms we build on, moving, right above the stats */}

                    {/* Stats Bar */}
                    <div className="max-w-6xl mx-auto px-6 md:border-t border-gray-light pt-14 pb-10 md:py-12 grid grid-cols-2 md:flex md:flex-row md:items-center md:justify-between gap-y-9 gap-x-4 md:gap-4 bg-white">
                        <div className="text-center md:text-left flex-1 md:border-r border-gray-light md:pr-8">
                            <div className="text-[11px] md:text-sm text-gray font-bold tracking-[0.14em] md:tracking-widest uppercase mb-1">Established</div>
                            <div className="text-3xl font-black text-dark tracking-tighter">2014</div>
                        </div>
                        <div className="text-center md:text-left flex-1 md:border-r border-gray-light md:pr-8">
                            <div className="text-[11px] md:text-sm text-gray font-bold tracking-[0.14em] md:tracking-widest uppercase mb-1">HQ & Local Reach</div>
                            <div className="text-3xl font-black text-dark tracking-tighter">
                                Fresno, CA
                            </div>
                        </div>
                        <div className="text-center md:text-left flex-1 md:border-r border-gray-light md:pr-8">
                            <div className="text-[11px] md:text-sm text-gray font-bold tracking-[0.14em] md:tracking-widest uppercase mb-1">Custom builds from</div>
                            <div className="text-3xl font-black text-dark tracking-tighter">$1,995</div>
                        </div>
                        <div className="text-center md:text-left flex-1">
                            <div className="flex items-center justify-center md:justify-start gap-1 mb-1">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <svg key={i} className="w-5 h-5 text-orange" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                ))}
                            </div>
                            <div className="text-lg font-bold text-dark tracking-tight">5.0 on 8 Google reviews</div>
                        </div>
                    </div>

                    {/* Slogan / Bridge */}
                    <div className="max-w-6xl mx-auto px-6 py-10 text-center">
                        <p className="text-lg md:text-xl text-gray font-medium tracking-tight max-w-3xl mx-auto">
                            We are a family-operated web design shop on N Figarden Drive. Every site on this
                            page was designed and coded by the same three people who answer the phone at{' '}
                            <a href="tel:+15597853834" className="text-dark font-bold hover:text-orange transition-colors">(559) 785-3834</a>.
                        </p>
                    </div>
                </section>

                {/* ─── TRUST BADGES ─── */}
                {/* Was a duplicated inline copy of the shared component with
                    hand-drawn logo approximations. Now the real marks, once. */}
                <div className="hidden md:block">
                    <TrustBadges />
                </div>

                {/* ─── SELECTED WORK: live client sites, scrolling in a browser frame ─── */}
                <WorkSlides />

                {/* ─── SERVICES ───
                    A drag-and-arrow rail rather than a grid. The motion means something:
                    there are seven service pages and they do not fit, so the rail
                    bleeds off the right edge to say so. Card widths vary, which keeps
                    it from reading as another identical card grid. */}
                <section id="services" className="py-16 md:py-32 px-6 bg-white overflow-hidden">
                    <div className="max-w-6xl mx-auto">
                        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-10 lg:gap-20 items-end mb-14">
                            <div>
                                <h2 className="text-4xl md:text-5xl lg:text-[4.25rem] font-black text-dark tracking-tighter leading-[0.95] max-w-[13ch] mb-6">
                                    Web design first. The rest when you need it.
                                </h2>
                                <p className="lede text-lg md:text-xl text-gray font-medium leading-relaxed max-w-[52ch]">
                                    Web design, search, and the listings that tie them together. Hand-coded or
                                    WordPress, whichever suits how often you change it. None of it
                                    subcontracted.
                                </p>
                            </div>

                            {/* Right column: the question a visitor actually has here is
                                "which of these do I need", so answer it instead of
                                leaving the space to the arrows. */}
                            <div className="lg:pb-2">
                                <div className="border-l-2 border-orange pl-6">
                                    <p className="text-[0.7rem] font-bold uppercase tracking-[0.13em] text-orange-hover mb-2">
                                        Which one do I need?
                                    </p>
                                    <p className="lede text-dark font-medium leading-relaxed max-w-[44ch]">
                                        Start with the website. Every other service here sends people to it, so it has to load fast and make the phone easy to tap first.
                                    </p>
                                </div>

                                <div className="hidden md:flex items-center gap-2 mt-7 pl-6">
                                    <button
                                        type="button"
                                        onClick={() => scrollRail(-1)}
                                        disabled={!canScroll.left}
                                        aria-label="Previous services"
                                        className="w-11 h-11 rounded-lg border-2 border-dark/15 flex items-center justify-center text-dark transition-colors hover:border-dark disabled:opacity-25 disabled:hover:border-dark/15"
                                    >
                                        <ArrowLeft size={18} strokeWidth={2.5} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => scrollRail(1)}
                                        disabled={!canScroll.right}
                                        aria-label="More services"
                                        className="w-11 h-11 rounded-lg border-2 border-dark/15 flex items-center justify-center text-dark transition-colors hover:border-dark disabled:opacity-25 disabled:hover:border-dark/15"
                                    >
                                        <ArrowRight size={18} strokeWidth={2.5} />
                                    </button>
                                    <span className="ml-3 text-sm font-bold text-gray tabular-nums">
                                        {railIndex} / {services.length + 1}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Rail. Left padding matches the container; right side runs off the
                        viewport so the next card is visibly cut. */}
                    <div
                        ref={railRef}
                        className="service-rail -mx-6 flex gap-5 overflow-x-auto pb-4 cursor-grab active:cursor-grabbing"
                        style={{
                            // A flat 20px gutter, not the container inset. The rail is meant to
                            // run full-bleed so the cards read edge to edge; it just should
                            // not start flush against the screen.
                            paddingLeft: '20px',
                            paddingRight: '20px',
                        }}
                        onPointerDown={onRailPointerDown}
                    >
                        {services.map((svc) => (
                            <Link
                                key={svc.to}
                                to={svc.to}
                                className={`svc-card shrink-0 group flex flex-col rounded-xl border border-gray-light bg-white overflow-hidden hover:border-dark ${
                                    svc.featured
                                        ? 'w-[min(85vw,32rem)]'
                                        : 'w-[min(72vw,19rem)]'
                                }`}
                            >
                                <div className={`relative ${svc.featured ? 'h-52' : 'h-36'} bg-light border-b border-gray-light overflow-hidden`} aria-hidden="true">
                                    <ServiceVisual kind={svc.kind} />
                                </div>
                                <div className="p-6 flex flex-col flex-1">
                                    <h3 className={`font-black text-dark tracking-tight mb-2 ${svc.featured ? 'text-2xl' : 'text-xl'}`}>
                                        {svc.name}
                                    </h3>
                                    <p className="lede text-gray font-medium leading-relaxed mb-6">{svc.blurb}</p>
                                    <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-bold text-dark/50 group-hover:text-orange-hover transition-colors">
                                        {svc.cta}
                                        <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                    </span>
                                </div>
                            </Link>
                        ))}

                        {/* Closing card: the index, in ink, so the rail ends on a full stop */}
                        <Link
                            to="/services"
                            className="shrink-0 group w-[min(72vw,19rem)] rounded-xl bg-dark text-white p-6 flex flex-col justify-between"
                        >
                            <div>
                                <h3 className="text-2xl font-black tracking-tight mb-2">Everything, on one page.</h3>
                                <p className="text-white/60 font-medium leading-relaxed">
                                    Scope, what is included at each tier, and what we hand off at the end.
                                </p>
                            </div>
                            <span className="inline-flex items-center gap-2 font-bold text-orange mt-8">
                                All services
                                <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-1" />
                            </span>
                        </Link>

                        <div className="shrink-0 w-2" aria-hidden="true" />
                    </div>

                    {/* Closes the section: a progress track tied to real scroll position,
                        then a hairline and a line that hands off to the spec below. Without
                        this the rail just stopped and the next section arrived cold. */}
                    <div className="max-w-6xl mx-auto">
                        <div className="h-0.5 bg-dark/10 rounded-full overflow-hidden mt-2 mb-10">
                            <div
                                className="h-full bg-orange rounded-full origin-left"
                                style={{ width: `${Math.max(12, railProgress * 100)}%` }}
                            />
                        </div>

                        <div className="border-t border-dark/15 pt-8 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 md:gap-12 items-start">
                            <p className="text-lg text-gray font-medium leading-relaxed max-w-[62ch]">
                                <span className="text-dark font-bold">Each site we build ships against the same build spec.</span>{' '}
                                The $649 template and the $1,995 custom build both get a redirect map, schema
                                and a speed budget, since those are the parts a cheaper quote usually leaves
                                out to hit a lower number.
                            </p>
                            <Link
                                to="/services"
                                className="inline-flex items-center gap-2 font-bold text-dark hover:text-orange-hover transition-colors shrink-0 md:pt-1"
                            >
                                <span className="border-b-2 border-dark/20 pb-0.5">Compare all services</span>
                                <ArrowRight size={18} />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* ─── TESTIMONIALS (reused) ─── */}
                <TestimonialsSection />

                {/* ─── PRICING ───
                    Primitive: full-width rows, not a three-card pricing table. Price sits
                    in the left rail at display size; one CTA for the section, not three. */}
                <section id="pricing" className="py-20 md:py-36 px-6 bg-dark text-white relative overflow-hidden">
                    {/* Dot texture, masked so it fades to nothing before it reaches the
                        copy. CSS rather than an image: this is the section that claims a
                        speed budget, so it should not ship a background download. */}
                    <div
                        className="absolute inset-0 pointer-events-none"
                        aria-hidden="true"
                        style={{
                            backgroundImage: 'radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)',
                            backgroundSize: '22px 22px',
                            maskImage: 'radial-gradient(120% 90% at 8% 0%, #000 0%, rgba(0,0,0,0.45) 35%, transparent 72%)',
                            WebkitMaskImage: 'radial-gradient(120% 90% at 8% 0%, #000 0%, rgba(0,0,0,0.45) 35%, transparent 72%)',
                        }}
                    />

                    <div className="max-w-6xl mx-auto relative z-10">
                        <p className="text-xs font-bold uppercase tracking-[0.13em] text-orange mb-5">Pricing</p>
                        <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-[0.95] max-w-[16ch] mb-8">
                            What does web design cost in Fresno?
                        </h2>
                        <p className="lede text-lg md:text-xl text-white/60 font-medium leading-relaxed max-w-[58ch] mb-16">
                            Many Fresno web designers make you sit through a discovery call before anyone
                            quotes a number, because a price quoted after forty minutes of rapport can be
                            shaped by how much you seem able to pay, so ours are printed here.
                        </p>

                        <div className="border-t border-white/15">
                            {tiers.map((tier, i) => (
                                <div key={i} className="grid grid-cols-1 md:grid-cols-[16rem_1fr] gap-6 md:gap-12 py-10 border-b border-white/10">
                                    <div>
                                        <div className={`text-6xl font-black tracking-tighter leading-none mb-2 ${tier.featured ? 'text-orange' : 'text-white'}`}>
                                            {tier.price}
                                        </div>
                                        <div className="text-sm font-bold text-white/50">
                                            {tier.name}, {tier.unit}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-lg text-white/90 font-medium leading-relaxed max-w-[56ch] mb-5">
                                            {tier.who}
                                        </p>
                                        <ul className="flex flex-wrap gap-x-6 gap-y-2">
                                            {tier.points.map((pt, j) => (
                                                <li key={j} className="flex items-center gap-2 text-sm font-bold text-white/70">
                                                    <Check size={14} strokeWidth={3} className="text-orange shrink-0" />
                                                    {pt}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-8 mt-12">
                            <Link
                                to="/contact"
                                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-lg font-bold bg-orange text-white hover:bg-orange-hover transition-colors shrink-0"
                            >
                                Get a quote <ArrowRight size={18} />
                            </Link>
                            <p className="text-white/50 font-medium leading-relaxed max-w-[54ch]">
                                No contracts on any of it. You own the domain, the hosting account, and the
                                code, and we transfer all three on request at no charge. Full breakdowns are on{' '}
                                <Link to="/web-design" className="text-orange font-bold hover:underline">web design</Link>,{' '}
                                <Link to="/maintenance" className="text-orange font-bold hover:underline">maintenance</Link>, and{' '}
                                <Link to="/website-maintenance-cost" className="text-orange font-bold hover:underline">maintenance cost</Link>.
                            </p>
                        </div>
                    </div>
                </section>

                {/* ─── QUOTE FORM (phones) ─── after the prices, for the visitor who is ready */}
                <section className="md:hidden px-6 pt-16 pb-14 bg-light">
                    <div className="max-w-md mx-auto">
                        <p className="text-center text-xs font-bold uppercase tracking-[0.13em] text-orange-hover mb-12">
                            Ready for a number?
                        </p>
                        <HeroQuoteForm />
                    </div>
                </section>

                {/* ─── INDUSTRIES ───
                    The only icon block left on the page, so it earns the icons. Denser
                    and quieter than the two sections above it; heading runs inline. */}
                <section className="py-14 md:py-20 px-6 bg-white">
                    <div className="max-w-6xl mx-auto">
                        <h2 className="text-3xl md:text-4xl font-black text-dark tracking-tight mb-3">
                            Web design for the Fresno businesses we know well.
                        </h2>
                        <p className="lede text-lg text-gray font-medium leading-relaxed max-w-[62ch] mb-12">
                            A restaurant website and a roofing website fail for different reasons, and we’ve built enough of both to know which.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-9">
                            {industries.map((ind, i) => (
                                <div key={i} className="flex gap-4">
                                    <ind.icon size={20} className="text-orange shrink-0 mt-1" strokeWidth={2.25} />
                                    <div>
                                        <h3 className="text-base font-black text-dark mb-1.5 tracking-tight">{ind.name}</h3>
                                        <p className="text-gray font-medium leading-relaxed">{ind.body}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ─── PROCESS (reused) ─── */}
                <ProcessSection />

                {/* ─── THE SPEC ───
                    Primitive: a two-column spec sheet on hairline rules. No icons, no
                    cards, no eyebrow. Reads like documentation, which is the point. */}
                <section className="py-14 md:py-24 px-6 bg-light">
                    <div className="max-w-6xl mx-auto">
                        <h2 className="text-4xl md:text-5xl font-black text-dark tracking-tight max-w-[22ch] mb-5">
                            What’s included in my website?
                        </h2>
                        <p className="lede text-lg text-gray font-medium leading-relaxed max-w-[58ch] mb-14">
                            Lots of web designers promise fast and mobile-friendly, and few say what that
                            means. Here is what you get, in plain terms, with the number underneath each one
                            so you can hold us to it.
                        </p>

                        <dl className="border-t border-dark/15">
                            {included.map((item, i) => (
                                <div key={i} className="grid grid-cols-1 md:grid-cols-[15rem_1fr] gap-2 md:gap-12 py-7 border-b border-dark/10">
                                    <dt className="text-base font-black text-dark tracking-tight md:pt-0.5">
                                        {item.title}
                                    </dt>
                                    <dd className="text-gray font-medium leading-relaxed max-w-[62ch]">
                                        {item.body}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                {/* ─── STATS (reused, orange bar) ─── */}
                <StatsSection />

                {/* ─── WORK WE TURN DOWN ───
                    Each row reads in three beats: the job, why it gets a no, and where
                    it should go instead. The redirect is the valuable part, so it gets
                    its own rule and label rather than running on inside the paragraph. */}
                <section className="py-16 md:py-32 px-6 bg-white">
                    <div className="max-w-6xl mx-auto">
                        <div className="mb-16">
                            <h2 className="text-4xl md:text-5xl font-black text-dark mb-5 tracking-tight max-w-[20ch]">
                                Web design jobs we turn down, and where to send them.
                            </h2>
                            <p className="lede text-lg md:text-xl text-gray font-medium leading-relaxed max-w-[62ch]">
                                We get asked for these most weeks and we say no, even though it costs us money. Some are better handled by someone else, and we’ll point you there.
                            </p>
                        </div>

                        <div className="border-t border-dark/15">
                            {turndown.map((item, i) => (
                                <div key={i} className="grid grid-cols-1 md:grid-cols-[1.6rem_1fr] gap-x-5 gap-y-4 py-9 border-b border-dark/10">
                                    <span
                                        aria-hidden="true"
                                        className="hidden md:flex items-center justify-center w-6 h-6 rounded-full border-2 border-dark/20 mt-1"
                                    >
                                        <span className="block w-2.5 h-0.5 bg-dark/40 rounded-full" />
                                    </span>

                                    <div>
                                        <h3 className="text-xl md:text-2xl font-black text-dark tracking-tight mb-3">
                                            {item.job}
                                        </h3>
                                        <p className="text-gray font-medium leading-relaxed max-w-[64ch] mb-5">
                                            {item.why}
                                        </p>
                                        <div className="border-l-2 border-orange pl-5">
                                            <p className="text-[0.7rem] font-bold uppercase tracking-[0.13em] text-orange-hover mb-1">
                                                Instead
                                            </p>
                                            <p className="font-bold text-dark leading-relaxed max-w-[58ch]">
                                                {item.instead}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ─── SERVICE AREA: real geography, and the internal links that were missing ─── */}
                <section className="py-16 md:py-28 px-6 bg-light">
                    <div className="max-w-6xl mx-auto">
                        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-16 lg:gap-24 items-start">
                            <div>
                                    <h2 className="text-4xl md:text-5xl font-black text-dark mb-6 tracking-tight">
                                    Where we work.
                                </h2>
                                <p className="text-lg text-gray font-medium leading-relaxed mb-6">
                                    Our web design company is at 6362 N Figarden Dr. #118, near Herndon and Bullard. Most of our clients are within twenty minutes of us. We would still rather meet at your shop, because the best stuff to put on your website is usually sitting in your yard.
                                </p>
                                <p className="text-lg text-gray font-medium leading-relaxed mb-8">
                                    We take walk-ins and on-site meetings across{' '}
                                    {neighborhoods.map((n, i) => (
                                        <span key={n}>
                                            <span className="text-dark font-bold">{n}</span>
                                            {i < neighborhoods.length - 2 ? ', ' : i === neighborhoods.length - 2 ? ', and ' : '. '}
                                        </span>
                                    ))}
                                    Anywhere past that, we work over a screen share and it makes no difference
                                    to the build.
                                </p>
                                <a
                                    href="https://www.google.com/maps/place/Boostify+USA+Web+Design+%26+SEO/@36.8250248,-119.8709754,17z/data=!3m2!1e3!4b1!4m6!3m5!1s0x809479893e14f2eb:0x4f3d031e35ffc106!8m2!3d36.8250248!4d-119.8684005!16s%2Fg%2F11cmpmyllw"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 font-bold text-dark hover:text-orange transition-colors"
                                >
                                    <MapPin size={18} className="text-orange" />
                                    <span className="border-b-2 border-dark/20 pb-0.5">Open the office in Google Maps</span>
                                </a>
                            </div>

                            <div>
                                <h3 className="text-sm font-bold uppercase tracking-[0.13em] text-gray mb-6">
                                    Where we work
                                </h3>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10">
                                    {cityPages.map(city => (
                                        <Link
                                            key={city.to}
                                            to={city.to}
                                            className="flex items-center justify-between gap-2 bg-white border border-gray-light rounded-lg px-4 py-3 font-bold text-dark hover:border-dark hover:text-orange transition-colors"
                                        >
                                            {city.name}
                                            <ArrowUpRight size={15} className="text-gray shrink-0" />
                                        </Link>
                                    ))}
                                </div>
                                <p className="text-gray font-medium leading-relaxed">
                                    Each of those pages covers pricing, timelines, and the questions we get
                                    most often in that city. If yours is not listed, we still build there,
                                    and{' '}
                                    <Link to="/local-marketing" className="text-dark font-bold hover:text-orange transition-colors">
                                        the Central Valley page
                                    </Link>{' '}
                                    covers the rest of the region.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ─── BLOG / SHOWCASE (reused) ─── */}
                <WorkShowcase />

                {/* ─── HOW TO VET AN AGENCY (including us) ───
                    Heading sits in a left rail so the five questions read straight down
                    one column. Five items in a two-up grid would leave a hole. */}
                <section className="py-14 md:py-24 px-6 bg-light">
                    <div className="max-w-6xl mx-auto">
                        <div className="grid grid-cols-1 lg:grid-cols-[19rem_1fr] gap-10 lg:gap-20 items-start">
                            <div className="lg:sticky lg:top-28">
                                <h2 className="text-2xl md:text-3xl font-black text-dark mb-3 tracking-tight">
                                    What should I ask a web designer before I pay a deposit?
                                </h2>
                                <p className="lede text-gray font-medium leading-relaxed">
                                    Ask us. Then ask the next three shops you call. A portfolio only shows you
                                    the work that went well.
                                </p>
                            </div>

                            <ol className="border-t border-dark/10">
                                {vetting.map((item, i) => (
                                    <li key={i} className="py-6 border-b border-dark/10">
                                        <h3 className="text-lg font-black text-dark mb-2 tracking-tight max-w-[52ch]">
                                            {item.q}
                                        </h3>
                                        <p className="text-gray font-medium leading-relaxed max-w-[62ch]">
                                            {item.a}
                                        </p>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </div>
                </section>

                {/* ─── FAQ ───
                    Native <details> so answers ship in the static HTML. Marker reset
                    covers WebKit too; see faq-details in index.css. */}
                <section className="py-14 md:py-24 px-6 bg-white">
                    <div className="max-w-6xl mx-auto">
                        <h2 className="text-4xl md:text-5xl font-black text-dark tracking-tight max-w-[18ch] mb-12">
                            Fresno web design questions we get every week.
                        </h2>

                        <div className="border-t border-dark/15 max-w-5xl">
                            {faqs.map((faq, i) => (
                                <details key={i} open={i === 0} className="faq-details group border-b border-dark/10">
                                    <summary className="flex items-start justify-between gap-6 cursor-pointer py-6 -mx-3 px-3 rounded-md hover:bg-dark/[0.03] transition-colors">
                                        <h3 className="text-lg md:text-xl font-black text-dark tracking-tight max-w-[46ch]">
                                            {faq.q}
                                        </h3>
                                        <ChevronDown
                                            size={22}
                                            aria-hidden="true"
                                            className="text-orange shrink-0 mt-1 transition-transform duration-200 group-open:rotate-180"
                                        />
                                    </summary>
                                    <p className="text-gray font-medium leading-relaxed pb-7 max-w-[62ch]">
                                        {faq.a}
                                    </p>
                                </details>
                            ))}
                        </div>

                        <p className="flex items-start gap-3 mt-10 text-gray font-medium leading-relaxed max-w-[62ch]">
                            <Phone size={18} className="text-orange shrink-0 mt-1" strokeWidth={2.5} aria-hidden="true" />
                            <span>
                                Not covered here? Call{' '}
                                <a href="tel:+15597853834" className="text-dark font-bold hover:text-orange transition-colors">(559) 785-3834</a>{' '}
                                and ask. We will tell you on the first call whether we are the right shop
                                for the job, including when the answer is no.
                            </span>
                        </p>
                    </div>
                </section>

                {/* ─── CTA (reused) ─── */}
                <CTASection />
            </main>

            <Footer />
        </div>
    );
}
