/**
 * Visitor attribution for lead forms. Invisible: no markup, no styles.
 *
 * - First touch (localStorage `boostify_first_touch`, unchanged behavior): the
 *   first visit's source, re-stamped when a later visit arrives with fresh
 *   campaign tags or an ad click id (a new paid click). Feeds the original GHL
 *   fields (utm_*, gclid, landing_page, referrer) plus the ad details below.
 * - Last touch (`boostify_last_touch`): the most recent visit that arrived with
 *   tags or from another site.
 * - Visitor (`boostify_visitor`): first_seen, last_seen, visit_count. A new visit
 *   starts after 30 minutes idle or on a tagged arrival (GA4's rule).
 * - Journey (sessionStorage `boostify_journey`): this visit's pages with the time
 *   on each, updated on every SPA route change by <Analytics />.
 * - Identity links read at submit: GA4 client/session id, Clarity user/session id.
 *
 * Captured URL params: utm_source/medium/campaign/term/content, gclid, gbraid,
 * wbraid, fbclid, msclkid and the Google Ads ValueTrack params from the final URL
 * suffix: kw, mt, cmp, adg, cr, dev, net, loc, ploc.
 *
 * leadContext() adds all of it to every lead form POST. Nothing here goes to GA4
 * or Clarity except the lead id (random, not PII). Storage can throw (private
 * mode, blocked site data): every access is guarded and the form still submits.
 */

const PARAMS = [
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
    'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid',
    'kw', 'mt', 'cmp', 'adg', 'cr', 'dev', 'net', 'loc', 'ploc',
] as const;
// A visit carrying one of these is a new campaign arrival (re-stamps first touch).
// ValueTrack params always ride along with gclid, so they need not be listed.
const TAG_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid'] as const;

type Param = typeof PARAMS[number];

export type Touch = Record<Param, string> & {
    landing_page: string;
    referrer: string;
    source: string;   // derived: utm_source, else google/bing/facebook from the click id, else the referrer
    medium: string;   // derived: utm_medium, else cpc / organic / social / referral / (none)
    at: string;       // ISO time of the arrival
};
/** Kept for existing imports: the first-touch record. */
export type Attribution = Touch;

type Visitor = {
    first_seen: string;
    last_seen: string;
    visit_count: number;
    first_visit_source: string;   // "source / medium" of the very first visit
    first_visit_landing: string;
};

type Journey = {
    v: number;                        // visit number this journey belongs to
    start: number;                    // ms, first page of the visit
    n: number;                        // pages viewed, including any dropped below
    dropped: number;                  // middle entries dropped by the 30-entry cap
    pages: { p: string; t: number; e?: number }[]; // path, opened at, left at (ms)
};

const FIRST_KEY = 'boostify_first_touch';
const LAST_KEY = 'boostify_last_touch';
const VISITOR_KEY = 'boostify_visitor';
const JOURNEY_KEY = 'boostify_journey';
const VISIT_GAP_MS = 30 * 60 * 1000;
const MAX_PAGES = 30;
const MAX_PATH = 120;
const MAX_JOURNEY = 2000;

type Store = () => Storage;
const LOCAL: Store[] = [() => window.localStorage, () => window.sessionStorage];
const SESSION: Store[] = [() => window.sessionStorage];

function read<T>(key: string, stores: Store[] = LOCAL): T | null {
    for (const store of stores) {
        try {
            const raw = store().getItem(key);
            if (raw) return JSON.parse(raw) as T;
        } catch { /* storage unavailable or bad JSON */ }
    }
    return null;
}

function write(key: string, value: unknown, stores: Store[] = LOCAL) {
    let raw = '';
    try { raw = JSON.stringify(value); } catch { return; }
    for (const store of stores) {
        try { store().setItem(key, raw); } catch { /* storage unavailable */ }
    }
}

/** Real browsers only: never during the puppeteer prerender. */
function canRun() {
    return typeof window !== 'undefined' && typeof navigator !== 'undefined' && !navigator.webdriver;
}

// In-memory copies, so a page load with blocked storage still has its data.
let first: Touch | null = null;
let last: Touch | null = null;
let visitor: Visitor | null = null;
let journey: Journey | null = null;
let lastLeadId = '';

const SEARCH_ENGINES: [RegExp, string][] = [
    [/(^|\.)google\.|googlequicksearchbox/, 'google'],
    [/(^|\.)bing\.com$/, 'bing'],
    [/(^|\.)yahoo\./, 'yahoo'],
    [/(^|\.)duckduckgo\.com$/, 'duckduckgo'],
    [/(^|\.)ecosia\.org$/, 'ecosia'],
    [/(^|\.)search\.brave\.com$/, 'brave'],
    [/(^|\.)yandex\./, 'yandex'],
    [/(^|\.)baidu\.com$/, 'baidu'],
];
const AI_ASSISTANTS = /(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|you\.com|meta\.ai)$/;
const SOCIAL = /(^|\.)(facebook\.com|fb\.com|instagram\.com|linkedin\.com|lnkd\.in|t\.co|twitter\.com|x\.com|youtube\.com|tiktok\.com|reddit\.com|pinterest\.com|nextdoor\.com|threads\.net)$/;

/** GA-style source / medium for one arrival. */
export function channelOf(t: Partial<Touch>): { source: string; medium: string } {
    const paid = Boolean(t.gclid || t.gbraid || t.wbraid || t.msclkid);
    if (t.utm_source) return { source: t.utm_source, medium: t.utm_medium || (paid ? 'cpc' : '(not set)') };
    if (t.gclid || t.gbraid || t.wbraid) return { source: 'google', medium: 'cpc' };
    if (t.msclkid) return { source: 'bing', medium: 'cpc' };
    if (t.fbclid) return { source: 'facebook', medium: 'social' };
    if (t.referrer) {
        let host = '';
        try { host = new URL(t.referrer).hostname.replace(/^www\./, '').toLowerCase(); } catch { /* malformed */ }
        if (host) {
            if (AI_ASSISTANTS.test(host)) return { source: host, medium: 'ai' };
            for (const [re, name] of SEARCH_ENGINES) if (re.test(host)) return { source: name, medium: 'organic' };
            if (SOCIAL.test(host)) return { source: host, medium: 'social' };
            return { source: host, medium: 'referral' };
        }
    }
    return { source: '(direct)', medium: '(none)' };
}

function externalReferrer(): string {
    try {
        if (!document.referrer) return '';
        const host = new URL(document.referrer).hostname;
        if (host === window.location.hostname || /(^|\.)boostifyusa\.com$/i.test(host)) return '';
        return document.referrer;
    } catch {
        return ''; // malformed referrer
    }
}

function touchFromLocation(now: Date): Touch {
    const params = new URLSearchParams(window.location.search);
    const t = {} as Touch;
    for (const k of PARAMS) t[k] = (params.get(k) || '').slice(0, 300);
    t.landing_page = window.location.origin + window.location.pathname + window.location.search;
    t.referrer = externalReferrer();
    const ch = channelOf(t);
    t.source = ch.source;
    t.medium = ch.medium;
    t.at = now.toISOString();
    return t;
}

/** Starts a new visit when the last activity is over 30 min old (or forced). Returns the visit number. */
function updateVisitor(nowMs: number, forceNewVisit: boolean, arrival?: Touch): number {
    const nowIso = new Date(nowMs).toISOString();
    const v = visitor || read<Visitor>(VISITOR_KEY);
    let next: Visitor;
    if (!v || typeof v.visit_count !== 'number') {
        const origin = arrival || first;
        next = {
            first_seen: (first && first.at) || nowIso,
            last_seen: nowIso,
            visit_count: 1,
            first_visit_source: origin ? `${origin.source || '(direct)'} / ${origin.medium || '(none)'}` : '',
            first_visit_landing: origin ? origin.landing_page : '',
        };
    } else {
        const idle = nowMs - Date.parse(v.last_seen);
        const newVisit = forceNewVisit || !(idle < VISIT_GAP_MS);
        next = { ...v, last_seen: nowIso, visit_count: v.visit_count + (newVisit ? 1 : 0) };
    }
    visitor = next;
    write(VISITOR_KEY, next);
    return next.visit_count;
}

export function captureAttribution() {
    if (!canRun()) return;
    try {
        const now = new Date();
        const params = new URLSearchParams(window.location.search);
        const tagged = TAG_PARAMS.some((k) => params.get(k));
        const touch = touchFromLocation(now);

        // First touch: unchanged rule. Kept unless this visit is a new tagged arrival.
        const existing = read<Touch>(FIRST_KEY);
        if (existing && !tagged) {
            first = existing;
        } else {
            first = touch;
            write(FIRST_KEY, touch);
        }

        // Last touch: the latest tagged or externally referred arrival.
        const prevLast = read<Touch>(LAST_KEY);
        if (tagged || touch.referrer || !(prevLast || existing)) {
            last = touch;
            write(LAST_KEY, touch);
        } else {
            last = prevLast || existing; // visitors from before last touch existed: seed from first
            if (!prevLast && last) write(LAST_KEY, last);
        }

        updateVisitor(now.getTime(), tagged, touch);
    } catch { /* never break the page over attribution */ }
    recordPageView(window.location.pathname);
}

/** First touch (the original GHL fields read from this). */
export function getAttribution(): Partial<Touch> {
    if (typeof window === 'undefined') return {};
    return first || read<Touch>(FIRST_KEY) || {};
}

/** Called on first load and every SPA route change. Paths only, never query strings. */
export function recordPageView(pathname: string) {
    if (!canRun()) return;
    try {
        const now = Date.now();
        const visitNo = updateVisitor(now, false);
        let j = journey || read<Journey>(JOURNEY_KEY, SESSION);
        if (!j || j.v !== visitNo || !Array.isArray(j.pages)) {
            j = { v: visitNo, start: now, n: 0, dropped: 0, pages: [] };
        }
        const p = String(pathname || '/').slice(0, MAX_PATH);
        const prev = j.pages[j.pages.length - 1];
        if (!prev || prev.p !== p) {           // a reload or query change is the same page
            if (prev) prev.e = now;
            j.pages.push({ p, t: now });
            j.n += 1;
            if (j.pages.length > MAX_PAGES) {  // keep the landing page and the latest ones
                j.pages.splice(1, 1);
                j.dropped += 1;
            }
        }
        journey = j;
        write(JOURNEY_KEY, j, SESSION);
    } catch { /* never break the page */ }
}

function fmtSeconds(s: number) {
    if (s < 120) return `${s}s`;
    if (s < 3600) return `${Math.round(s / 60)}m`;
    return `${(s / 3600).toFixed(1)}h`;
}

/** "/ (42s) > /web-design (75s) > /contact (30s)" for this visit. */
export function journeySummary(nowMs = Date.now()) {
    const j = journey || (canRun() ? read<Journey>(JOURNEY_KEY, SESSION) : null);
    if (!j || !Array.isArray(j.pages) || !j.pages.length) return { journey: '', pages_viewed: 0, seconds_on_site: 0 };
    const parts = j.pages.map((pg, i) => {
        const end = pg.e || (i + 1 < j.pages.length ? j.pages[i + 1].t : nowMs);
        return `${pg.p} (${fmtSeconds(Math.max(0, Math.round((end - pg.t) / 1000)))})`;
    });
    if (j.dropped > 0) parts.splice(1, 0, `... (${j.dropped} more)`);
    let text = parts.join(' > ');
    if (text.length > MAX_JOURNEY) text = '... ' + text.slice(text.length - MAX_JOURNEY + 4);
    return {
        journey: text,
        pages_viewed: j.n,
        seconds_on_site: Math.max(0, Math.round((nowMs - j.start) / 1000)),
    };
}

// ---- Identity links (GA4 + Clarity) ----

const ga = { measurement_id: '', client_id: '', session_id: '' };

/** analytics.tsx hands over the GA4 ID and the gtag('get') results. */
export function rememberGaIds(ids: Partial<typeof ga>) {
    for (const [k, v] of Object.entries(ids)) {
        if (typeof v === 'string' && v && k in ga) (ga as Record<string, string>)[k] = v.slice(0, 64);
    }
}

function cookies(): Record<string, string> {
    const out: Record<string, string> = {};
    try {
        for (const part of document.cookie.split(';')) {
            const i = part.indexOf('=');
            if (i < 1) continue;
            const name = part.slice(0, i).trim();
            try { out[name] = decodeURIComponent(part.slice(i + 1).trim()); } catch { out[name] = part.slice(i + 1).trim(); }
        }
    } catch { /* cookies blocked */ }
    return out;
}

/** _ga = GA1.1.<random>.<timestamp>; the client id is the last two parts. */
export function parseGaClientId(v: string) {
    const parts = String(v || '').split('.');
    if (parts.length < 4) return '';
    const id = parts.slice(-2).join('.');
    return /^\d+\.\d+$/.test(id) ? id : '';
}

/** _ga_<ID>: GS1.1.<session>.<n>... or GS2.1.s<session>$o<n>$g..$t.. */
export function parseGaSessionId(v: string) {
    const s = String(v || '');
    if (s.startsWith('GS1.')) {
        const id = s.split('.')[2] || '';
        return /^\d+$/.test(id) ? id : '';
    }
    if (s.startsWith('GS2.')) {
        const m = s.split('.').slice(2).join('.').match(/(?:^|\$)s(\d+)/);
        return m ? m[1] : '';
    }
    return '';
}

/** _clck = <userId>|..., _clsk = <sessionId>|...: the first segment. */
export function parseClarityId(v: string) {
    const id = String(v || '').split('|')[0];
    return /^[a-z0-9]{1,64}$/i.test(id) ? id : '';
}

function identityLinks() {
    const c = cookies();
    let sessionCookie = '';
    if (ga.measurement_id) sessionCookie = c['_ga_' + ga.measurement_id.replace(/^G-/, '')] || '';
    if (!sessionCookie) sessionCookie = Object.entries(c).find(([k]) => k.startsWith('_ga_'))?.[1] || '';
    return {
        ga_client_id: ga.client_id || parseGaClientId(c._ga),
        // The cookie is refreshed on every hit, so it beats the value cached at load.
        ga_session_id: parseGaSessionId(sessionCookie) || ga.session_id,
        clarity_user_id: parseClarityId(c._clck),
        clarity_session_id: parseClarityId(c._clsk),
    };
}

// ---- Lead id ----

function newLeadId(): string {
    try {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
        if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
            const b = crypto.getRandomValues(new Uint8Array(16));
            b[6] = (b[6] & 0x0f) | 0x40;
            b[8] = (b[8] & 0x3f) | 0x80;
            const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
            return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
        }
    } catch { /* fall through */ }
    return 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
}

/** The lead id of the most recent form submission (analytics.tsx sends it to GA4 and Clarity). */
export function currentLeadId() {
    return lastLeadId;
}

function visitorContext(leadId: string) {
    const out: Record<string, unknown> = { lead_id: leadId };
    try {
        const now = Date.now();
        const v = visitor || read<Visitor>(VISITOR_KEY);
        const l = last || read<Touch>(LAST_KEY);
        if (l) out.last_touch = l;
        if (v) {
            out.visit_count = v.visit_count;
            out.first_seen = v.first_seen;
            out.last_seen = v.last_seen;
            out.first_visit_source = v.first_visit_source;
            out.first_visit_landing = v.first_visit_landing;
            const firstMs = Date.parse(v.first_seen);
            if (!Number.isNaN(firstMs)) out.days_to_convert = Math.max(0, Math.floor((now - firstMs) / 86400000));
        }
        Object.assign(out, journeySummary(now), identityLinks());
    } catch { /* send what we have */ }
    return out;
}

/** Fields every lead form adds to its POST body. */
export function leadContext(formName: string) {
    let leadId = '';
    try { leadId = newLeadId(); lastLeadId = leadId; } catch { /* keep going */ }
    let visitorData: Record<string, unknown> = { lead_id: leadId };
    try { visitorData = visitorContext(leadId); } catch { /* keep going */ }
    return {
        formName,
        sourcePage: typeof window !== 'undefined' ? window.location.pathname : '',
        attribution: getAttribution(),
        visitor: visitorData,
    };
}
