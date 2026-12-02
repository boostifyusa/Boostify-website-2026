import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { currentLeadId, getAttribution, recordPageView, rememberGaIds } from './attribution';

/**
 * Google Analytics 4 for the SPA.
 *
 * The Measurement ID comes from VITE_GA_MEASUREMENT_ID at build time. With no
 * ID set, everything here is a no-op, so the site builds and runs unchanged.
 *
 * - gtag.js is injected at runtime, never during the puppeteer prerender
 *   (navigator.webdriver), so the tag is not baked into the static HTML twice.
 * - page_view is sent by <Analytics /> on first load and every route change
 *   (config uses send_page_view:false so the first page is not double-counted).
 * - generate_lead fires after a form submission the server accepted.
 * - click_to_call / click_email fire on any tel: / mailto: link click.
 * - Google Ads conversions (AW-17583401175): real form lead, phone link click,
 *   audit signup. Leads only fire when /api/contact answers lead:true.
 * - Engagement signals for a clearer picture (GA4 only, never Ads conversions):
 *   ui_click (label + section + link), click_directions, form_start,
 *   form_submit_click, section_view, scroll_depth 25/50/75/90,
 *   engaged_time 30/60/120 s, copy_phone / copy_email / copy_text.
 * No PII goes to GA: no names, emails, phone numbers or messages.
 * - Microsoft Clarity loads with GA (same opt-out rules): recordings and heatmaps.
 *   Ad visits (gclid/gbraid/wbraid) carry the Clarity tag traffic=google_ads.
 *   Tags: first-touch source/medium/campaign and the ad keyword/match type/ad group.
 *   Events mirrored to Clarity: form_start, form_submit_click, generate_lead,
 *   click_to_call, click_email, audit_signup. A lead sets lead=yes, upgrades the
 *   session (kept) and identifies it with the random lead id the form sent to the
 *   CRM; generate_lead carries the same lead_id, tying CRM, GA4 and Clarity together.
 * - Enhanced conversions: the Ads lead conversion (and only it) carries the lead's
 *   email and phone as user_data, which gtag hashes before sending. Never GA4 or Clarity.
 * - The visit journey (pages + time on each) is recorded for the lead form on every
 *   route change, even when GA is off (see attribution.ts).
 */

declare global {
    interface Window {
        dataLayer: unknown[];
        gtag: (...args: unknown[]) => void;
    }
}

const GA_ID: string = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
const GA_ID_LINKED: string = (import.meta.env.VITE_GA_MEASUREMENT_ID_LINKED || '').trim();

// Google Ads (account 592-137-4819). These IDs are public tag labels, not secrets.
// Conversion actions were created 2026-12-01; each counts once per ad click.
const ADS_ID: string = (import.meta.env.VITE_GADS_ID || 'AW-17583401175').trim();
const ADS_LABEL = {
    lead: (import.meta.env.VITE_GADS_LEAD_LABEL || 'CGUaCK3G98IdENfRtcBB').trim(),   // Lead form (real)
    call: (import.meta.env.VITE_GADS_CALL_LABEL || 'OQtmCJLg98IdENfRtcBB').trim(),   // Phone link click
    audit: (import.meta.env.VITE_GADS_AUDIT_LABEL || '5fApCJXg98IdENfRtcBB').trim(), // Free audit signup
    webcall: (import.meta.env.VITE_GADS_WEBCALL_LABEL || 'XpJZCMOx-sIdENfRtcBB').trim(), // Calls from website (60 s+)
};
// Microsoft Clarity (project "boostifyusa.com", owner victor@boostifyusa.com): session
// recordings and heatmaps. Public project ID, not a secret. Clarity's default masking
// hides what people type into form fields.
const CLARITY_ID: string = (import.meta.env.VITE_CLARITY_ID || 'zmlbeazm28').trim();
const SITE_PHONE_DIGITS = '5597853834';
const SITE_PHONE_SHOWN = /\(559\)\s?785-3834|559[-.\s]785[-.\s]3834/g;

// Website call tracking: for visitors who came from an ad, Google hands us a
// forwarding number that rings through to (559) 785-3834 and records the call.
// The site re-renders on every route, so swap the number now and on every change.
let forwarding: { shown: string; tel: string } | null = null;
let swapObserver: MutationObserver | null = null;

function swapPhoneNumbers(root: ParentNode) {
    if (!forwarding) return;
    const walker = document.createTreeWalker(root as Node, NodeFilter.SHOW_TEXT);
    const hits: Text[] = [];
    while (walker.nextNode()) {
        const n = walker.currentNode as Text;
        SITE_PHONE_SHOWN.lastIndex = 0;
        if (n.nodeValue && SITE_PHONE_SHOWN.test(n.nodeValue)) hits.push(n);
    }
    for (const n of hits) n.nodeValue = (n.nodeValue || '').replace(SITE_PHONE_SHOWN, forwarding.shown);
    (root as Element).querySelectorAll?.('a[href^="tel:"]').forEach((a) => {
        if ((a.getAttribute('href') || '').replace(/\D/g, '').endsWith(SITE_PHONE_DIGITS)) a.setAttribute('href', `tel:${forwarding!.tel}`);
    });
}

function onForwardingNumber(formatted: string, mobile: string) {
    if (!formatted) return;
    forwarding = { shown: formatted, tel: String(mobile || formatted).replace(/[^\d+]/g, '') };
    swapPhoneNumbers(document.body);
    if (!swapObserver) {
        let t: ReturnType<typeof setTimeout> | undefined;
        swapObserver = new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => swapPhoneNumbers(document.body), 50); });
        swapObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
}

type UserData = { email?: string; phone_number?: string };

function adsConversion(label: string, userData?: UserData) {
    if (!ADS_ID || !label || !enabled()) return;
    init();
    try {
        const params: Record<string, unknown> = { send_to: `${ADS_ID}/${label}`, transport_type: 'beacon' };
        // Enhanced conversions: on this Ads conversion event only, never via gtag('set').
        if (userData && (userData.email || userData.phone_number)) params.user_data = userData;
        window.gtag('event', 'conversion', params);
    } catch { /* never break the page */ }
}

/** Email lowercased and trimmed; US phone in E.164 (+1XXXXXXXXXX). Empty values are left out. */
function toUserData(contact?: { email?: string; phone?: string }): UserData | undefined {
    if (!contact) return undefined;
    try {
        const out: UserData = {};
        const email = String(contact.email || '').trim().toLowerCase();
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !email.endsWith('.local')) out.email = email;
        const raw = String(contact.phone || '').trim();
        const d = raw.replace(/\D/g, '');
        if (raw.startsWith('+') && !raw.startsWith('+1') && d.length >= 8 && d.length <= 15) out.phone_number = `+${d}`;
        else if (d.length === 10) out.phone_number = `+1${d}`;
        else if (d.length === 11 && d[0] === '1') out.phone_number = `+${d}`;
        return out.email || out.phone_number ? out : undefined;
    } catch {
        return undefined;
    }
}

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };

/** Calls Clarity if it was loaded (it only loads with GA). Never throws. */
function clarity(...args: unknown[]) {
    try {
        const c = (window as unknown as { clarity?: ClarityFn }).clarity;
        if (typeof c === 'function') c(...args);
    } catch { /* never break the page */ }
}

const CLARITY_EVENTS = new Set(['form_start', 'form_submit_click', 'generate_lead', 'click_to_call', 'click_email', 'audit_signup']);

/** Marks this Clarity session as a lead (kept, filterable) under the CRM's lead id. No PII. */
function markClarityLead(kind: 'lead' | 'audit_signup', leadId: string) {
    clarity('set', 'lead', kind === 'lead' ? 'yes' : 'audit');
    if (leadId) {
        clarity('set', 'lead_id', leadId);
        clarity('identify', leadId, undefined, undefined, leadId);
    }
    clarity('upgrade', kind);
}

/** Loads Clarity once (Microsoft's standard snippet) and tags visits that came from a Google ad. */
function initClarity() {
    if (!CLARITY_ID) return;
    const w = window as unknown as { clarity?: ClarityFn };
    if (w.clarity) return;
    const fn: ClarityFn = function clarity() {
        // eslint-disable-next-line prefer-rest-params
        (fn.q = fn.q || []).push(arguments);
    };
    w.clarity = fn;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
    document.head.appendChild(s);
    try {
        const p = new URLSearchParams(window.location.search);
        if (p.has('gclid') || p.has('gbraid') || p.has('wbraid')) fn('set', 'traffic', 'google_ads');
        const campaign = p.get('utm_campaign');
        if (campaign) fn('set', 'utm_campaign', campaign.slice(0, 100));
        // First-touch source and the ad that brought the visitor (no PII).
        const a = getAttribution();
        const tags: [string, string | undefined][] = [
            ['first_source', a.source], ['first_medium', a.medium], ['first_campaign', a.utm_campaign],
            ['kw', a.kw], ['mt', a.mt], ['adg', a.adg],
        ];
        for (const [k, v] of tags) if (v) fn('set', k, String(v).slice(0, 100));
    } catch { /* never break the page */ }
}

function enabled() {
    return Boolean(GA_ID) && typeof window !== 'undefined' && !navigator.webdriver;
}

let initialized = false;
let firstView = true;

function init() {
    if (initialized || !enabled()) return;
    initialized = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { send_page_view: false });
    // GA4 ids for the lead form (CRM link to the GA4 user). Cookies are the fallback.
    try {
        rememberGaIds({ measurement_id: GA_ID });
        window.gtag('get', GA_ID, 'client_id', (id: unknown) => rememberGaIds({ client_id: String(id || '') }));
        window.gtag('get', GA_ID, 'session_id', (id: unknown) => rememberGaIds({ session_id: String(id || '') }));
    } catch { /* never break the page */ }
    // Optional second GA4 property, off by default: set VITE_GA_MEASUREMENT_ID_LINKED
    // to turn it on. (It used to default to the old "skunkworks" property
    // G-W4SZ0Y97QY; Victor stopped that on 2026-12-01.)
    // Events without send_to go to every configured property.
    if (GA_ID_LINKED && GA_ID_LINKED !== GA_ID) window.gtag('config', GA_ID_LINKED, { send_page_view: false });
    // Ads config sets the conversion linker cookie from the ad click's gclid.
    if (ADS_ID) window.gtag('config', ADS_ID, { allow_enhanced_conversions: true });
    // Exposed so the swap can be checked in a browser console without an ad click.
    (window as unknown as { __phoneSwapTest?: typeof onForwardingNumber }).__phoneSwapTest = onForwardingNumber;
    if (ADS_ID && ADS_LABEL.webcall) {
        window.gtag('config', `${ADS_ID}/${ADS_LABEL.webcall}`, {
            phone_conversion_number: '(559) 785-3834',
            phone_conversion_callback: onForwardingNumber,
        });
    }

    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);

    initClarity();

    // Delegated, capture phase: catches every link and button, present or future.
    document.addEventListener('click', (e) => {
        const el = (e.target as Element | null)?.closest?.('a[href], button, [role="button"], summary') as HTMLElement | null;
        if (!el) return;
        const href = el.getAttribute('href') || '';
        const where = { page: window.location.pathname, section: sectionOf(el), label: labelOf(el) };
        if (href.startsWith('tel:')) {
            trackEvent('click_to_call', where);
            adsConversion(ADS_LABEL.call);
        } else if (href.startsWith('mailto:')) {
            trackEvent('click_email', where);
        } else if (/google\.[a-z.]+\/maps|maps\.google|goo\.gl\/maps|maps\.app\.goo\.gl/i.test(href)) {
            trackEvent('click_directions', where);
        } else if (el.closest('form') && (el as HTMLButtonElement).type === 'submit') {
            trackEvent('form_submit_click', { ...where, form_name: formNameOf(el.closest('form')!) });
        } else {
            // Every other link/button: which CTA, in which section, where it goes.
            trackEvent('ui_click', { ...where, link_url: href.slice(0, 100) });
        }
    }, true);

    // Someone started typing in a form (once per form per page view).
    document.addEventListener('focusin', (e) => {
        const form = (e.target as Element | null)?.closest?.('form');
        if (!form || startedForms.has(form)) return;
        startedForms.add(form);
        trackEvent('form_start', { page: window.location.pathname, form_name: formNameOf(form), section: sectionOf(form) });
    }, true);

    // Copying the phone number or email is a quiet buying signal. The text itself is never sent.
    document.addEventListener('copy', () => {
        const t = String(window.getSelection?.() || '').trim();
        if (!t) return;
        const kind = /@/.test(t) ? 'email' : (t.replace(/\D/g, '').length >= 10 && t.replace(/[\d\s().+-]/g, '').length === 0 ? 'phone' : 'text');
        trackEvent('copy_' + kind, { page: window.location.pathname, length: t.length });
    });

    // Scroll depth 25/50/75/90 per page view.
    window.addEventListener('scroll', () => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        if (h <= 0) return;
        const pct = (window.scrollY / h) * 100;
        for (const mark of [25, 50, 75, 90]) {
            if (pct >= mark && !scrollMarks.has(mark)) {
                scrollMarks.add(mark);
                trackEvent('scroll_depth', { page: window.location.pathname, percent: mark });
            }
        }
    }, { passive: true });

    // Engaged time on a page: 30 s, 60 s and 120 s with the tab visible.
    setInterval(() => {
        if (document.visibilityState !== 'visible') return;
        visibleSeconds += 5;
        for (const mark of [30, 60, 120]) {
            if (visibleSeconds >= mark && !timeMarks.has(mark)) {
                timeMarks.add(mark);
                trackEvent('engaged_time', { page: window.location.pathname, seconds: mark });
            }
        }
    }, 5000);
}

// ---- Easter-egg engagement signals (GA4 only; never Ads conversions) ----
let startedForms = new WeakSet<Element>();
let scrollMarks = new Set<number>();
let timeMarks = new Set<number>();
let visibleSeconds = 0;
let seenSections = new Set<string>();
let sectionObserver: IntersectionObserver | null = null;

function clean(s: string | null | undefined, n = 60) {
    return String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
}

function labelOf(el: Element) {
    return clean(el.getAttribute('aria-label') || (el as HTMLElement).innerText || el.getAttribute('title'));
}

/** A readable name for the section an element sits in: its id, else its first heading. */
function sectionOf(el: Element | null): string {
    const sec = el?.closest?.('section, header, footer, nav, [data-section], [id]');
    if (!sec) return '';
    const named = sec.getAttribute('data-section') || sec.id;
    if (named) return clean(named, 40);
    if (sec.tagName === 'NAV' || sec.tagName === 'HEADER') return 'header';
    if (sec.tagName === 'FOOTER') return 'footer';
    return clean(sec.querySelector('h1, h2, h3')?.textContent, 40);
}

function formNameOf(form: Element) {
    const own = form.getAttribute('name') || form.id || form.getAttribute('aria-label');
    if (own) return clean(own, 40);
    const path = window.location.pathname.replace(/^\/|\/$/g, '') || 'home';
    return clean(`${path} form`, 40);
}

/** New page view: reset per-page marks and watch this page's sections. */
function resetPageSignals() {
    startedForms = new WeakSet<Element>();
    scrollMarks = new Set<number>();
    timeMarks = new Set<number>();
    visibleSeconds = 0;
    seenSections = new Set<string>();
    if (typeof IntersectionObserver === 'undefined') return;
    sectionObserver?.disconnect();
    sectionObserver = new IntersectionObserver((entries) => {
        for (const en of entries) {
            if (!en.isIntersecting) continue;
            const name = sectionOf(en.target) || '';
            if (!name || seenSections.has(name)) continue;
            seenSections.add(name);
            trackEvent('section_view', { page: window.location.pathname, section: name });
        }
    }, { threshold: 0, rootMargin: '-40% 0px -40% 0px' }); // counts once it reaches the middle of the screen
    // Lazy routes render after the page view: give them a moment, then observe.
    setTimeout(() => {
        document.querySelectorAll('main section, section[id], [data-section]').forEach((s) => sectionObserver?.observe(s));
    }, 1200);
}

export function trackEvent(name: string, params: Record<string, unknown> = {}) {
    if (!enabled()) return;
    init();
    try { window.gtag('event', name, params); } catch { /* never break the page */ }
    if (CLARITY_EVENTS.has(name)) clarity('event', name);
}

/**
 * A lead the server accepted. `contact` (the form's email/phone) is used only for
 * the Ads conversion's user_data; it never reaches GA4 or Clarity.
 */
export function trackLead(formName: string, serviceRequested?: string, contact?: { email?: string; phone?: string }) {
    const leadId = currentLeadId();
    trackEvent('generate_lead', {
        form_name: formName,
        service_requested: serviceRequested || '',
        page: typeof window !== 'undefined' ? window.location.pathname : '',
        lead_id: leadId,
    });
    if (enabled()) markClarityLead('lead', leadId);
    adsConversion(ADS_LABEL.lead, toUserData(contact));
}

/** Free SEO audit signups: their own event and a secondary Ads conversion, not a lead. */
export function trackAuditSignup() {
    const leadId = currentLeadId();
    trackEvent('audit_signup', { page: typeof window !== 'undefined' ? window.location.pathname : '', lead_id: leadId });
    if (enabled()) markClarityLead('audit_signup', leadId);
    adsConversion(ADS_LABEL.audit);
}

/**
 * /api/contact answers {lead:false} for submissions its spam screen caught
 * (pitches, scams). Those must not fire generate_lead or an Ads conversion.
 * Anything unreadable counts as a lead, so a real one is never dropped.
 */
export async function isRealLead(res: Response): Promise<boolean> {
    try {
        const body = await res.clone().json();
        return body?.lead !== false;
    } catch {
        return true;
    }
}

/** Mount once inside <Router>. Sends page_view on load and on each route change. */
export function Analytics() {
    const { pathname, search } = useLocation();
    useEffect(() => { recordPageView(pathname); }, [pathname]); // lead-form journey, GA or not
    useEffect(() => {
        if (!enabled()) return;
        init();
        resetPageSignals();
        // Lazy routes set document.title via Helmet after mount: wait for a
        // title change (max ~1.5 s) so the page_view carries the right title.
        // The first load of a prerendered page already has its real title.
        const before = firstView && document.title ? '' : document.title;
        firstView = false;
        let tries = 0;
        let t: ReturnType<typeof setTimeout>;
        const send = () => {
            if (document.title && (document.title !== before || tries >= 10)) {
                trackEvent('page_view', {
                    page_path: pathname + search,
                    page_location: window.location.href,
                    page_title: document.title,
                });
            } else if (tries++ < 10) {
                t = setTimeout(send, 150);
            } else {
                trackEvent('page_view', { page_path: pathname + search, page_location: window.location.href });
            }
        };
        t = setTimeout(send, 50);
        return () => clearTimeout(t);
    }, [pathname, search]);
    return null;
}
