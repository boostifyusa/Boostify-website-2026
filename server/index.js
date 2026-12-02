import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fetch from 'node-fetch';

import compression from 'compression';
import crypto from 'crypto';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(compression());
app.use(cors());
app.use(express.json());

// API responses are never cached. A route that wants caching (the static-map
// proxy) sets its own Cache-Control, which replaces this.
app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

// ─── Canonical Host ──────────────────────────────────────────────────
// nginx hands every hostname on :443 to this app, so www., the old
// hyperboost.us domain and the bare droplet IP all land here. Everything
// that isn't boostifyusa.com gets a single 301 to it. hyperboost.us paths
// map to the closest live page so its old links and rankings carry over.
const CANONICAL_HOST = 'boostifyusa.com';
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

const hyperboostRedirects = {
    '/about': '/about',
    '/about-us': '/about',
    '/our-team': '/about',
    '/author/victor': '/about',
    '/contact-us': '/contact',
    '/support': '/contact',
    '/faq': '/contact',
    '/free-quote': '/contact',
    '/request': '/contact',
    '/request-e-quote': '/contact',
    '/request-work': '/contact',
    '/book-now': '/contact',
    '/get-started-now': '/contact',
    '/get-started-on-your-new-site-today': '/contact',
    '/seo-get-started': '/contact',
    '/onboarding-questionnaire': '/contact',
    '/marketing-analysis': '/seo-audit',
    '/web-design': '/',
    '/web-design-pricing': '/',
    '/offer': '/',
    '/web-development': '/web-design',
    '/blog/daily-news/why-is-web-design-so-expensive': '/web-design',
    '/our-services': '/services',
    '/what-we-do-at-hyperboost-web-design': '/services',
    '/blog/thexfiles/empowering-fresno-businesses-a-closer-look-at-our-lead-gen-seo-ppc-and-web-design-services': '/services',
    '/seo': '/local-seo',
    '/seo-link-building': '/local-seo',
    '/why-seo-matters-and-what-it-can-do-for-your-company': '/local-seo',
    '/blog/seo/maximizing-small-business-growth-essential-seo-strategies-explained': '/local-seo',
    '/social-media-marketing': '/local-marketing',
    '/case-studies': '/work',
    '/privacy-policy-2': '/privacy',
};

function hyperboostTarget(reqPath) {
    const p = reqPath.toLowerCase().replace(/\/+$/, '') || '/';
    if (hyperboostRedirects[p]) return hyperboostRedirects[p];
    if (p.startsWith('/portfolio/')) return '/work';
    return '/';
}

app.use((req, res, next) => {
    const host = (req.hostname || '').toLowerCase();
    if (!host || host === CANONICAL_HOST || LOCAL_HOSTS.has(host)) return next();
    const isOldDomain = host === 'hyperboost.us' || host === 'www.hyperboost.us';
    const target = isOldDomain ? hyperboostTarget(req.path) : req.originalUrl;
    res.redirect(301, `https://${CANONICAL_HOST}${target}`);
});

// Googlebot crawl emails were removed 2026-10-08: the middleware trusted the
// user-agent, so scanners faking "Googlebot" while probing for .env files set it
// off, and it pasted the requested path into the email HTML unescaped. Verified
// Googlebot crawls (reverse + forward DNS) are now counted from the nginx log by
// the nightly fleet report and land in the Monday security email.

// Serve static files from the React app
import path from 'path';
import fs from 'fs';
import ssrSchemas from './ssr-schemas.js';
import ssrMeta from './ssr-meta.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.join(__dirname, '../dist');

// FORCE SERVE SITEMAP
app.get('/sitemap.xml', (req, res) => {
    const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
    if (fs.existsSync(sitemapPath)) {
        res.header('Content-Type', 'application/xml');

        // Read the file and inject the stylesheet
        let content = fs.readFileSync(sitemapPath, 'utf8');
        if (!content.includes('xml-stylesheet')) {
            content = content.replace(
                '<?xml version="1.0" encoding="UTF-8"?>',
                '<?xml version="1.0" encoding="UTF-8"?><?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>'
            );
        }
        res.send(content);
    } else {
        console.error('SITEMAP NOT FOUND AT:', sitemapPath);
        res.status(404).send('Sitemap not generated');
    }
});

// FORCE SERVE SITEMAP STYLESHEET
app.get('/sitemap.xsl', (req, res) => {
    const sitemapXslPath = path.join(DIST_DIR, 'sitemap.xsl');
    if (fs.existsSync(sitemapXslPath)) {
        res.header('Content-Type', 'text/xsl');
        res.sendFile(sitemapXslPath);
    } else {
        console.error('SITEMAP XSL NOT FOUND AT:', sitemapXslPath);
        res.status(404).send('Sitemap XSL not generated');
    }
});

// Load Audit Configuration
// Load Audit Configuration
let auditConfig = {
    business: { maxRuns: 1, limitResetDays: 30 },
    pin: { maxRuns: 1, expiryDays: 180 },
    audit: { gridRadiusMiles: 5 }
};
const CONFIG_PATH = path.join(__dirname, 'audit-config.json');

function loadAuditConfig() {
    try {
        if (fs.existsSync(CONFIG_PATH)) {
            const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
            auditConfig = JSON.parse(raw);
            console.log('Loaded audit configuration:', auditConfig);
        }
    } catch (e) {
        console.error('Error loading audit-config.json', e);
    }
}
// Initial load
loadAuditConfig();

// Watch for changes
// Config watcher included in central watcher below

// ─── Social short links ─────────────────────────────────────────────
// boostifyusa.com/ig, /yt, /fb, /tt, /li (bio links) and /yt/<video-slug> etc.
// forward to the home page with UTM tags, so visits from social apps are
// attributed even when the in-app browser hides the referrer. 302 + noindex:
// they are links, not pages, and their targets may change.
const SOCIAL_SHORT = { ig: 'instagram', yt: 'youtube', fb: 'facebook', tt: 'tiktok', li: 'linkedin' };
app.get(/^\/(ig|yt|fb|tt|li)(?:\/([a-z0-9-]{1,60}))?\/?$/i, (req, res) => {
    const source = SOCIAL_SHORT[req.params[0].toLowerCase()];
    const campaign = (req.params[1] || 'bio').toLowerCase();
    res.set('Cache-Control', 'no-store');
    res.set('X-Robots-Tag', 'noindex');
    res.redirect(302, `/?utm_source=${source}&utm_medium=social&utm_campaign=${campaign}`);
});

// ─── SEO 301 Redirects ──────────────────────────────────────────────
// Includes every URL from the old WordPress site (pre Feb 2026) so its
// links and rankings land on the live equivalent instead of a 404.
// "web design fresno" URLs go to the homepage, which targets that term.
// Lookups ignore case and trailing slashes so each one is a single hop.
const seoRedirects = {
    '/fresno-marketing-agency': '/local-marketing',
    // The standalone Fresno page competed with the homepage for "web design
    // fresno" (Google never indexed it). Folded into the homepage 2026-09-25.
    '/fresno-web-design': '/',
    // City pages retargeted to what people search (2026-09-25).
    '/clovis-marketing-agency': '/clovis-web-design',
    '/visalia-marketing-agency': '/visalia-web-design',
    '/sms-program': '/sms',
    '/service/web-design/fresno-ca': '/',
    '/service/web-design/web-design-fresno': '/',
    '/service/web-design': '/web-design',
    '/service/lead-generation': '/local-seo',
    // Old URLs real Googlebot still requested and got 404 on (nginx logs, Nov 17 - Dec 1 2026).
    '/service/lead-generation-2': '/local-seo',
    '/home': '/',
    '/feed': '/',
    '/comments/feed': '/',
    '/www.': '/',
    '/web-design/fresno': '/',
    '/web-design/why-web-design-fresno-is-broken-and-how-boostify-usa-is-fixing-it': '/',
    '/why-web-design-fresno-is-broken-and-how-boostify-usa-is-fixing-it': '/',
    '/development/how-quality-web-design-transforms-businesses-in-fresno': '/',
    '/how-quality-web-design-transforms-businesses-in-fresno': '/',
    '/development/revolutionizing-website-design-key-strategies-for-modern-businesses': '/web-design',
    '/revolutionizing-website-design-key-strategies-for-modern-businesses': '/web-design',
    '/blog/dental-redesign': '/blog/get-more-google-reviews',
    '/ppc/mastering-paid-search-a-comprehensive-guide-for-businesses': '/blog/google-ads-vs-lsa',
    '/mastering-paid-search-a-comprehensive-guide-for-businesses': '/blog/google-ads-vs-lsa',
    '/seo/unraveling-the-mysteries-of-search-engines-how-they-work-and-why-they-matter-for-your-business': '/local-seo',
    '/unraveling-the-mysteries-of-search-engines-how-they-work-and-why-they-matter-for-your-business': '/local-seo',
    '/guides/taking-photos': '/web-design',
    '/support-policy': '/terms',
    '/tos': '/terms',
    '/category/web-design': '/web-design',
    '/category/development': '/web-design',
    '/category/ui-ux-design': '/web-design',
    '/category/seo': '/local-seo',
    '/category/ppc': '/blog/google-ads-vs-lsa',
    '/category/fresno': '/',
    '/tag/web-design-fresno': '/',
    '/tag/fresno': '/',
    '/tag/fresno-county': '/',
    '/tag/search-engines': '/local-seo',
    '/tag/bing-ads': '/blog/google-ads-vs-lsa',
    '/author/hyperboostusa': '/about',
};
// Anything else under the old WordPress archive prefixes goes home.
const legacyArchivePrefix = /^\/(category|tag|author|\d{4})(\/|$)/;

app.use((req, res, next) => {
    const p = req.path.toLowerCase().replace(/\/+$/, '') || '/';
    const target = seoRedirects[p] || (legacyArchivePrefix.test(p) ? '/' : null);
    if (target) return res.redirect(301, target);
    next();
});

// ─── Trailing Slash Redirect Middleware ──────────────────────────────
app.use((req, res, next) => {
    if (req.path.match(/\.(js|css|json|png|jpg|jpeg|gif|webp|avif|mp4|webm|pdf|xsl|ico|svg|map|woff|woff2|ttf|eot|txt|xml)$/) || req.path.startsWith('/assets/')) {
        return next();
    }
    if (req.path.endsWith('/') && req.path.length > 1) {
        const query = req.url.slice(req.path.length);
        const safepath = req.path.slice(0, -1).replace(/\/+/g, '/');
        return res.redirect(301, safepath + query);
    }
    next();
});

// ─── Prerendered HTML: validators, not a freshness window ──────────────
// Last-Modified is the file's mtime and the ETag is a hash of its content, with
// Cache-Control "max-age=0, must-revalidate": browsers, Cloudflare and crawlers may
// keep a copy but must ask before using it, and get a 304 while it is unchanged.
// A deploy swaps in new files (new mtime, new hash), so the next request after a
// deploy gets the new page; nothing is ever served from a stale freshness window.
// The parsed file is kept in memory and reloaded when its mtime or size changes.
const prerenderedCache = new Map();

function sendPrerenderedEntry(req, res, entry) {
    res.set({
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'Last-Modified': entry.lastModified,
        'ETag': entry.etag,
    });
    if (req.fresh) return res.status(304).end();
    return res.status(200).type('html').send(entry.html);
}

function sendPrerendered(req, res, file) {
    fs.stat(file, (statErr, st) => {
        if (statErr) {
            console.error('Prerender stat error:', statErr.message);
            return res.sendFile(file);
        }
        const hit = prerenderedCache.get(file);
        if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) {
            return sendPrerenderedEntry(req, res, hit);
        }
        fs.readFile(file, 'utf8', (err, html) => {
            if (err) {
                console.error('SSR injection error:', err?.message);
                return res.sendFile(file); // Fallback to unmodified
            }
            const entry = {
                mtimeMs: st.mtimeMs,
                size: st.size,
                html,
                lastModified: st.mtime.toUTCString(),
                etag: `W/"${crypto.createHash('sha1').update(html).digest('base64url')}"`,
            };
            prerenderedCache.set(file, entry);
            sendPrerenderedEntry(req, res, entry);
        });
    });
}

// ─── SSR Middleware ──────────────────────────────────────────────────
// Handle all page requests, serving prerendered HTML or dynamic skeletons.
// Assets are excluded via the first guard inside the middleware.
app.use((req, res, next) => {
    // Only intercept GET and HEAD. HEAD used to fall through to
    // express.static, which 301s /page to /page/ and loops with the
    // trailing slash middleware.
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        return next();
    }

    // Prevent serving index.html for API requests
    if (req.path.startsWith('/api/')) {
        return next();
    }

    // Prevent serving index.html for missing static assets
    if (req.path.match(/\.(js|css|json|png|jpg|jpeg|gif|webp|avif|mp4|webm|pdf|xsl|ico|svg|map|woff|woff2|ttf|eot|txt|xml)$/) || req.path.startsWith('/assets/')) {
        return next(); // Let express.static handle assets or 404
    }

    // 1. Try to serve a pre-rendered index.html for this specific route (SEO best practice)
    // Normalize path: remove trailing slash for lookups
    const normalizedPath = req.path.endsWith('/') && req.path.length > 1
        ? req.path.slice(0, -1)
        : req.path;

    const specificIndexPath = path.join(DIST_DIR, normalizedPath, 'index.html');
    const isPrerendered = fs.existsSync(specificIndexPath);

    // Prerendered pages are complete files: serve them with validators so a
    // repeat visit or a crawler gets a 304 when nothing changed.
    if (isPrerendered) {
        return sendPrerendered(req, res, specificIndexPath);
    }

    const indexPath = isPrerendered ? specificIndexPath : path.join(DIST_DIR, 'index.html');

    const schemas = ssrSchemas.get(normalizedPath) || ssrSchemas.get(req.path);
    const isBlog = normalizedPath.startsWith('/blog/');

    fs.readFile(indexPath, 'utf8', (err, html) => {
        if (err) {
            console.error('SSR injection error:', err?.message);
            return res.sendFile(indexPath); // Fallback to unmodified
        }

        let modified = html;
        const siteUrl = 'https://boostifyusa.com';

        // ─── SSR Meta: title, description, canonical ────────────────────────
        const defaultMeta = {
            title: 'Boostify USA | Custom Web Design & Local SEO Agency',
            description: 'Generate more leads, rank higher on Google, and automate your operations. Boostify builds custom digital marketing solutions for local service businesses.',
            image: `https://boostifyusa.com/Group-116.png`
        };

        const pageMeta = ssrMeta.get(normalizedPath) || ssrMeta.get(req.path) || defaultMeta;
        const canonicalUrl = `${siteUrl}${req.path}`;

        // Use normalized path for title/desc lookup too
        const pageTitle = pageMeta.title || defaultMeta.title;
        const pageDesc = pageMeta.description || defaultMeta.description;
        const pageImage = pageMeta.image || defaultMeta.image;

        // Pruning logic for skeleton
        modified = modified.replace(/<title>.*?<\/title>/s, `<title>${pageTitle}</title>`);
        modified = modified.replace(/<meta name="description" content=".*?"\/?>/s, `<meta name="description" content="${pageDesc}" />`);

        // Inject SSR-specific headers etc.
        const ssrHeader = `
    <!-- SSR Meta Tags -->
    <title>${pageTitle}</title>
    <meta name="description" content="${pageDesc}" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="alternate" hreflang="en-US" href="${canonicalUrl}" />
    
    <!-- Dynamic Social Tags -->
    <meta property="og:title" content="${pageTitle}" />
    <meta property="og:description" content="${pageDesc}" />
    <meta property="og:image" content="${pageImage}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
`;

        modified = modified.replace('</head>', `${ssrHeader}</head>`);

        if (schemas) {
            let schemaTags = '';
            if (Array.isArray(schemas)) {
                schemaTags = schemas.map(schema => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`).join('\n    ');
            } else {
                schemaTags = `<script type="application/ld+json">${JSON.stringify(schemas)}</script>`;
            }
            modified = modified.replace('</body>', `\n    ${schemaTags}\n</body>`);
        }

        if (!isPrerendered && normalizedPath !== '/' && normalizedPath !== '') {
            res.status(404).send(modified);
        } else {
            res.status(200).send(modified);
        }
    });
});

app.use(express.static(DIST_DIR, {
    index: false, // Catch-all handles HTML, express.static handles assets
    redirect: false, // never 301 /page -> /page/ (fights the trailing slash middleware)
    maxAge: '1d',
    setHeaders: (res, path) => {
        if (path.includes('assets')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else {
            res.setHeader('Cache-Control', 'public, max-age=86400');
        }
    }
}));

// ─── GoHighLevel lead forward ────────────────────────────────────────
// Every accepted lead is also POSTed to the GHL "Website ⇒SMS" workflow's
// Inbound Webhook trigger, so it lands in the CRM. Fire-and-forget with a
// short timeout: GHL being slow or down never blocks or fails the visitor's
// submission (leads.json + the Brevo email still capture it). Failures are
// logged. Override the URL with GHL_LEAD_WEBHOOK_URL; set it to "off" to disable.
const GHL_LEAD_WEBHOOK_URL = process.env.GHL_LEAD_WEBHOOK_URL ||
    'https://services.leadconnectorhq.com/hooks/7ubVUyyBfsidQFxjmyAG/webhook-trigger/145cf9b3-3df3-4002-9fd8-67625f84a7cb';
const GHL_TIMEOUT_MS = 5000;

// BEGIN lead-payload (pure functions, no I/O: scripts can extract and test this block)
function cleanStr(v, max = 5000) {
    return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

// ─── Visitor attribution ─────────────────────────────────────────────
// The lead forms send `attribution` (first touch, as before) and `visitor`
// (lead id, last touch, visit count, journey, GA4 + Clarity ids); see
// src/lib/attribution.ts. Everything becomes flat, bounded strings for the GHL
// webhook and the leads.json record. IDs are checked against their real
// formats, and the Clarity link is built here, so a forged form body cannot
// put an arbitrary link into the CRM.
const CLARITY_PROJECT_ID = process.env.CLARITY_PROJECT_ID || 'zmlbeazm28';
const MATCH_TYPES = { e: 'exact', p: 'phrase', b: 'broad' };
const AD_DEVICES = { m: 'mobile', t: 'tablet', c: 'computer' };
const AD_NETWORKS = { g: 'google search', s: 'search partners', d: 'display', ytv: 'youtube', vp: 'video partners', x: 'performance max' };

function asObj(v) {
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
}
/** One-line bounded string (numbers allowed); control characters become spaces. */
function cleanLine(v, max = 500) {
    const s = typeof v === 'number' && Number.isFinite(v) ? String(v) : cleanStr(v, max * 2);
    return s.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
}
function cleanId(v, re, max = 64) {
    const s = cleanLine(v, max);
    return re.test(s) ? s : '';
}
function cleanInt(v, max) {
    const n = typeof v === 'number' ? v : (typeof v === 'string' && /^\d+$/.test(v.trim()) ? Number(v) : NaN);
    return Number.isFinite(n) && n >= 0 ? String(Math.min(Math.floor(n), max)) : '';
}
function cleanIso(v) {
    const s = cleanLine(v, 40);
    const t = s ? Date.parse(s) : NaN;
    return Number.isNaN(t) ? '' : new Date(t).toISOString();
}
function expand(map, v) {
    const s = cleanLine(v, 40);
    return map[s.toLowerCase()] || s;
}
function visitorIp(req) {
    const h = asObj(req && req.headers);
    const cf = cleanLine(h['cf-connecting-ip'], 64);
    if (cf) return cf;
    const xff = cleanLine(String(h['x-forwarded-for'] || '').split(',')[0], 64);
    return xff || cleanLine(req && req.socket && req.socket.remoteAddress, 64);
}
/** "Mobile, iOS, Safari" from a user agent; enough for a human reading the CRM. */
function describeUserAgent(ua) {
    if (!ua) return '';
    if (/bot|crawl|spider|headless|lighthouse/i.test(ua)) return 'Bot or automation';
    const type = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? 'Tablet' : (/Mobi|iPhone|iPod|Android/i.test(ua) ? 'Mobile' : 'Desktop');
    const os = /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows'
        : /CrOS/.test(ua) ? 'ChromeOS' : /Mac OS X|Macintosh/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '';
    const browser = /Edg(e|A|iOS)?\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /OPR\/|Opera/.test(ua) ? 'Opera'
        : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : '';
    return [type, os, browser].filter(Boolean).join(', ');
}
function fmtUtc(iso) {
    return iso ? iso.replace('T', ' ').slice(0, 16) + ' UTC' : '';
}
function fmtSeconds(s) {
    const n = Number(s);
    if (!s || !Number.isFinite(n)) return '';
    if (n < 120) return `${n}s`;
    if (n < 3600) return `${Math.floor(n / 60)}m ${n % 60}s`;
    return `${Math.floor(n / 3600)}h ${Math.floor((n % 3600) / 60)}m`;
}

/** Flat string fields for the CRM and leads.json. Never throws. */
function buildAttributionFields(body = {}, req = null) {
    try {
        const b = asObj(body);
        const a = asObj(b.attribution);
        const v = asObj(b.visitor);
        const lt = asObj(v.last_touch);
        const ua = cleanLine(asObj(req && req.headers)['user-agent'], 500);
        const clarityUser = cleanId(v.clarity_user_id, /^[A-Za-z0-9]{1,64}$/);
        const claritySession = cleanId(v.clarity_session_id, /^[A-Za-z0-9]{1,64}$/);
        const f = {
            lead_id: cleanId(v.lead_id, /^[A-Za-z0-9-]{8,64}$/),
            // First touch (the record utm_*/gclid/landing_page/referrer come from)
            first_source: cleanLine(a.source, 200),
            first_medium: cleanLine(a.medium, 200),
            first_touch_at: cleanIso(a.at),
            utm_term: cleanLine(a.utm_term, 300),
            utm_content: cleanLine(a.utm_content, 300),
            gbraid: cleanLine(a.gbraid, 500),
            wbraid: cleanLine(a.wbraid, 500),
            fbclid: cleanLine(a.fbclid, 500),
            msclkid: cleanLine(a.msclkid, 500),
            keyword: cleanLine(a.kw, 300),
            match_type: expand(MATCH_TYPES, a.mt),
            campaign_id: cleanLine(a.cmp, 40),
            ad_group_id: cleanLine(a.adg, 40),
            ad_id: cleanLine(a.cr, 40),
            device: expand(AD_DEVICES, a.dev),
            network: expand(AD_NETWORKS, a.net),
            searcher_location_id: cleanLine(a.loc, 40),
            interest_location_id: cleanLine(a.ploc, 40),
            // Last touch
            last_source: cleanLine(lt.source, 200),
            last_medium: cleanLine(lt.medium, 200),
            last_campaign: cleanLine(lt.utm_campaign, 200),
            last_keyword: cleanLine(lt.kw, 300),
            last_landing_page: cleanLine(lt.landing_page, 1000),
            last_referrer: cleanLine(lt.referrer, 1000),
            last_touch_at: cleanIso(lt.at),
            // Visits and this visit's journey
            visit_count: cleanInt(v.visit_count, 100000),
            first_seen: cleanIso(v.first_seen),
            first_visit_source: cleanLine(v.first_visit_source, 300),
            days_to_convert: cleanInt(v.days_to_convert, 100000),
            journey: cleanLine(v.journey, 2000),
            pages_viewed: cleanInt(v.pages_viewed, 100000),
            seconds_on_site: cleanInt(v.seconds_on_site, 10000000),
            // Identity links
            ga_client_id: cleanId(v.ga_client_id, /^\d{1,20}\.\d{1,20}$/),
            ga_session_id: cleanId(v.ga_session_id, /^\d{1,20}$/),
            clarity_user_id: clarityUser,
            clarity_session_id: claritySession,
            clarity_url: clarityUser && claritySession
                ? `https://clarity.microsoft.com/player/${CLARITY_PROJECT_ID}/${clarityUser}/${claritySession}` : '',
            // From the request itself (Cloudflare headers)
            visitor_ip: visitorIp(req),
            visitor_country: cleanId(String(asObj(req && req.headers)['cf-ipcountry'] || '').toUpperCase(), /^[A-Z0-9]{2}$/, 2),
            user_agent: ua,
            visitor_device: describeUserAgent(ua),
        };
        f.attribution_summary = attributionSummary(f, a, lt);
        return f;
    } catch (err) {
        console.error('buildAttributionFields error (non-fatal):', err.message);
        return {};
    }
}

/** The same story as one readable block for a single CRM field. */
function attributionSummary(f, a, lt) {
    const join = (parts, sep = ' | ') => parts.filter(Boolean).join(sep);
    const touch = (src, med, campaign, kw, mt, dev, at) => join([
        src || med ? `${src || '?'} / ${med || '?'}` : '',
        campaign && `campaign: ${campaign}`,
        kw && `keyword: ${kw}${mt ? ` (${mt})` : ''}`,
        !kw && mt && `match type: ${mt}`,
        dev && `ad device: ${dev}`,
        at && fmtUtc(at),
    ]);
    const lines = [];
    if (f.lead_id) lines.push(`Lead ID: ${f.lead_id}`);
    const first = touch(f.first_source, f.first_medium, cleanLine(a.utm_campaign, 200), f.keyword, f.match_type, f.device, f.first_touch_at);
    if (first) lines.push(`First touch: ${first}`);
    const landing = cleanLine(a.landing_page, 1000);
    const referrer = cleanLine(a.referrer, 1000);
    if (landing) lines.push(`  Landing page: ${landing}`);
    if (referrer) lines.push(`  Referrer: ${referrer}`);
    const last = touch(f.last_source, f.last_medium, f.last_campaign, f.last_keyword,
        expand(MATCH_TYPES, lt.mt), expand(AD_DEVICES, lt.dev), f.last_touch_at);
    if (last) lines.push(`Last touch: ${last}`);
    if (f.last_landing_page && f.last_landing_page !== landing) lines.push(`  Landing page: ${f.last_landing_page}`);
    if (f.last_referrer && f.last_referrer !== referrer) lines.push(`  Referrer: ${f.last_referrer}`);
    if (f.first_seen) lines.push(`First visit: ${join([fmtUtc(f.first_seen), f.first_visit_source], ', ')}`);
    if (f.journey) lines.push(`Journey (this visit): ${f.journey}`);
    const visit = join([
        f.pages_viewed && `Pages viewed: ${f.pages_viewed}`,
        f.seconds_on_site && `Time on site: ${fmtSeconds(f.seconds_on_site)}`,
        f.visit_count && `Visits: ${f.visit_count}`,
        f.days_to_convert && `Days to convert: ${f.days_to_convert}`,
    ]);
    if (visit) lines.push(visit);
    const who = join([f.visitor_ip && `IP ${f.visitor_ip}`, f.visitor_country, f.visitor_device]);
    if (who) lines.push(`Visitor: ${who}`);
    if (f.ga_client_id) lines.push(`GA4 client ID: ${f.ga_client_id}${f.ga_session_id ? ` (session ${f.ga_session_id})` : ''}`);
    if (f.clarity_url) lines.push(`Clarity recording: ${f.clarity_url}`);
    return lines.join('\n').slice(0, 6000);
}

/** The GHL webhook body: the original fields (names unchanged) plus the attribution fields. */
function buildGhlPayload(lead, body = {}, req = null) {
    const attribution = (body.attribution && typeof body.attribution === 'object') ? body.attribution : {};
    const fullName = cleanStr(lead.name, 200);
    const [firstName, ...rest] = fullName.split(/\s+/);
    let email = cleanStr(lead.email, 320);
    if (/@boostifyusa\.local$/i.test(email)) email = ''; // campaign form placeholder
    return {
        first_name: firstName || '',
        last_name: rest.join(' '),
        full_name: fullName,
        email,
        phone: cleanStr(lead.phone, 40),
        service_requested: cleanStr(lead.service, 200),
        message: cleanStr(lead.message),
        source_page: cleanStr(body.sourcePage, 500),
        form_name: cleanStr(body.formName, 200) || lead.formName || '',
        sms_consent: Boolean(lead.smsConsent),
        utm_source: cleanStr(attribution.utm_source, 200),
        utm_medium: cleanStr(attribution.utm_medium, 200),
        utm_campaign: cleanStr(attribution.utm_campaign, 200),
        gclid: cleanStr(attribution.gclid, 500),
        landing_page: cleanStr(attribution.landing_page, 1000),
        referrer: cleanStr(attribution.referrer, 1000),
        ...buildAttributionFields(body, req),
    };
}
// END lead-payload

function forwardLeadToGHL(lead, body = {}, req = null) {
    if (!GHL_LEAD_WEBHOOK_URL || GHL_LEAD_WEBHOOK_URL === 'off') return;
    try {
        const payload = buildGhlPayload(lead, body, req);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), GHL_TIMEOUT_MS);
        fetch(GHL_LEAD_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal,
        }).then(async (r) => {
            const text = await r.text().catch(() => '');
            if (r.ok) console.log(`GHL lead forwarded [${payload.form_name}]: ${payload.email || payload.phone} -> ${r.status} ${text.slice(0, 200)}`);
            else console.error(`GHL lead forward FAILED [${payload.form_name}]: ${payload.email || payload.phone} -> ${r.status} ${text.slice(0, 500)}`);
        }).catch((err) => {
            console.error(`GHL lead forward FAILED [${payload.form_name}]: ${payload.email || payload.phone} -> ${err.name === 'AbortError' ? 'timeout' : err.message}`);
        }).finally(() => clearTimeout(timer));
    } catch (err) {
        console.error('forwardLeadToGHL error (non-fatal):', err.message);
    }
}

// Spam screen for hand-typed form pitches (sellers, scams) that pass reCAPTCHA.
// Signals: a visitor country outside the US (Cloudflare CF-IPCountry), a phone
// number that cannot be a US/NANP number, sales-pitch wording about OUR site, or
// a link-stuffed message. Real prospects write about "my website", not "your website".
const LEAD_COUNTRIES = new Set(['US', 'PR']);
const PITCH_RE = new RegExp([
    'backlinks?', 'guest ?posts?', 'link ?building', 'domain authority',
    'rank(ing)? your (web)?site', 'your (web)?site(\'s)? (seo|ranking|rankings|traffic|design|redesign|speed)',
    'first page of google', 'top of google', 'outsourc', 'offshore', 'virtual assistant',
    'white[ -]?label', 'vetted vas?\\b', 'link (programs?|placements?)', 'selling your business', 'business broker',
    'feel free to (reach|contact) me (through|at|via|on)', 'production[ -]ready', 'whats ?app', 'telegram', 'skype',
    'link insertions?', 'high[ -]?(da|dr|authority)', 'agencies like yours', 'a business like yours',
    'reviews? sellers?', 'sell(ing)? reviews', 'positive \\(?5', 'partnership opportunit',
    'crypto', 'bitcoin', 'usdt', 'forex', 'investment opportunit', 'business (loan|funding)',
    'merchant cash', 'over ?pa(y|id|yment)', 'cashier\'?s? check', 'money order',
    'we are an? (seo|digital|web|marketing|software|development) (agency|company|team|firm|expert)',
    'i am an? (seo|freelanc|web developer|digital market)', 'seo (expert|services|package|specialist)',
].join('|'), 'i');

function screenLead({ phone, message }, req) {
    const reasons = [];
    const country = String(req.headers['cf-ipcountry'] || '').toUpperCase();
    if (country && !LEAD_COUNTRIES.has(country)) reasons.push(`country:${country}`);

    // Short or incomplete numbers are typos, not spam: only clearly foreign shapes count.
    const rawPhone = String(phone || '').trim();
    if (rawPhone) {
        const digits = rawPhone.replace(/\D/g, '');
        const foreignPlus = rawPhone.startsWith('+') && !rawPhone.startsWith('+1');
        const tooLong = digits.length >= 11 && !(digits.length === 11 && digits[0] === '1');
        const badArea = digits.length === 10 && (digits[0] === '0' || digits[0] === '1');
        if (foreignPlus || tooLong || badArea) reasons.push('non-us-phone');
    }

    const text = String(message || '');
    if (PITCH_RE.test(text)) reasons.push('pitch-wording');
    const links = (text.match(/https?:\/\/|www\./gi) || []).length;
    if (links > 2) reasons.push(`links:${links}`);

    return { spam: reasons.length > 0, reasons, country };
}

// Main Contact Route
app.post('/api/contact', async (req, res) => {
    try {

        // Extract consents too
        const { name, email, phone, service, message, recaptchaToken, consentPromo, consentService } = req.body;

        console.log('Received Form Data:', { name, email, service, consentPromo, consentService });

        // Durable capture FIRST — log every real submission to disk before
        // reCAPTCHA / Brevo can reject or fail, so a lead is never lost.
        if (email || phone || name) {
            logLead({ source: service || 'Contact Form', name, email, phone, service, message, consentPromo, consentService, attribution: buildAttributionFields(req.body, req) });
        }

        // Basic validation
        if (!name || !email || !message) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (!recaptchaToken) {
            return res.status(400).json({ error: 'Please complete the ReCAPTCHA check.' });
        }

        // Verify ReCAPTCHA
        const verifyUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${recaptchaToken}`;
        const verifyResponse = await fetch(verifyUrl, { method: 'POST' });
        const verifyData = await verifyResponse.json();

        console.log('ReCAPTCHA Verification Result:', verifyData);

        if (!verifyData.success || verifyData.score < 0.5) {
            console.log('ReCAPTCHA Failed:', verifyData);
            return res.status(400).json({ error: 'System detected potential spam. Please try again.' });
        }

        // Hand-typed pitches and scams pass reCAPTCHA (ClickUp 868mw704m). They get a
        // normal-looking success, but no GHL opportunity, no email alert and no
        // conversion (the client fires generate_lead / the Ads conversion only on lead:true).
        // The durable log above still holds them; this adds a second line with the reasons.
        const screen = screenLead({ phone, message, name, email }, req);
        if (screen.spam) {
            console.log(`Lead screened as spam [${service || 'Contact Form'}]: ${email || phone} (${screen.reasons.join(', ')})`);
            logLead({ source: 'SCREENED-SPAM', name, email, phone, service, reasons: screen.reasons, country: screen.country, attribution: buildAttributionFields(req.body, req) });
            return res.status(200).json({ success: true, lead: false });
        }

        // reCAPTCHA passed: hand the lead to GoHighLevel (never blocks the response).
        forwardLeadToGHL({
            name, email, phone, service, message,
            smsConsent: Boolean(consentPromo || consentService),
            formName: 'Contact Form',
        }, req.body, req);

        if (!process.env.BREVO_API_KEY) {
            console.error('Missing BREVO_API_KEY in .env');
            return res.status(500).json({ error: 'Server configuration error' });
        }

        // Prepare Brevo Payload
        const payload = {
            sender: {
                name: "Boostify Website",
                email: process.env.BREVO_SENDER_EMAIL || "no-reply@boostifyusa.com"
            },
            to: [
                {
                    email: process.env.DESTINATION_EMAIL || "hello@boostifyusa.com",
                    name: "Boostify Admin"
                }
            ],
            subject: `New Lead: ${name} - ${service || 'General Inquiry'}`,
            htmlContent: `
        <html>
          <body>
            <h2>New Website Submission</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
            <p><strong>Service Interest:</strong> ${service || 'Not specified'}</p>
            
            <hr />
            <h3>SMS Consents</h3>
            <p><strong>Marketing SMS:</strong> ${consentPromo ? '✅ CONSTENTED' : '❌ Opt-out'}</p>
            <p><strong>Non-Marketing SMS:</strong> ${consentService ? '✅ CONSENTED' : '❌ Opt-out'}</p>
            <hr />

            <h3>Message:</h3>
            <p>${message.replace(/\n/g, '<br>')}</p>
          </body>
        </html>
      `
        };

        // Send to Brevo
        const response = await fetch((process.env.BREVO_BASE || 'https://api.brevo.com/v3') + '/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': process.env.BREVO_API_KEY,
                'content-type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Brevo API Error:', data);
            return res.status(500).json({ error: 'Failed to send email', details: data });
        }

        console.log('Email sent successfully:', data);
        res.status(200).json({ success: true, lead: true, messageId: data.messageId });

    } catch (error) {
        console.error('Server Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Google Places Search Proxy
app.post('/api/places/search', async (req, res) => {
    try {
        console.log('--- Places Search Request ---');
        const { query } = req.body;
        console.log('Query:', query);

        if (!query) {
            return res.status(400).json({ error: 'Missing query' });
        }

        // Use the variable name the user actually set
        const apiKey = process.env.GOOGLE_PLACES_API || process.env.GOOGLE_PLACES_API_KEY;

        if (!apiKey) {
            console.error('Missing GOOGLE_PLACES_API in .env');
            return res.status(500).json({ error: 'Server configuration error' });
        }
        console.log('API Key Found (length):', apiKey.length);

        // Text Search (New) API
        const url = 'https://places.googleapis.com/v1/places:searchText';

        console.log('Fetching from Google Places API...');
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Goog-Api-Key': apiKey,
                'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.id,places.rating,places.userRatingCount,places.types,places.location'
            },
            body: JSON.stringify({
                textQuery: query,
                maxResultCount: 3
            })
        });

        const data = await response.json();
        console.log('Google Response Status:', response.status);

        if (!response.ok) {
            console.error('Google Places API Error Full:', JSON.stringify(data, null, 2));
            return res.status(500).json({ error: 'Failed to fetch places', details: data });
        }

        if (data.places && data.places.length > 0) {
            console.log('Sample Place[0]:', JSON.stringify(data.places[0], null, 2));
        }
        console.log('Places Found:', data.places ? data.places.length : 0);
        res.status(200).json(data);

    } catch (error) {
        console.error('Places Search Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// All other GET requests not handled before will return the React app

// Google AI Keyword Suggestion Proxy



// Google AI Keyword Suggestion Proxy
app.post('/api/ai/suggest-keywords', async (req, res) => {
    try {
        console.log('--- AI Keyword Suggestion Request ---');
        const { businessName, businessType, location, description } = req.body;
        console.log('Business:', { businessName, businessType, location });

        if (!businessName) {
            return res.status(400).json({ error: 'Missing business details' });
        }

        const apiKey = process.env.GOOGLE_AI_STUDIO;
        if (!apiKey) {
            console.error('Missing GOOGLE_AI_STUDIO in .env');
            return res.status(500).json({ error: 'Server configuration error' });
        }

        let prompt = `Act as a Local SEO Expert. Suggest 3 distinct, high-intent "near me" or "in [city]" keywords for this business:\n`;
        prompt += `- Name: ${businessName}\n`;
        prompt += `- Type: ${businessType}\n`;
        prompt += `- Location: ${location}\n`;
        if (description) prompt += `- Description: ${description}\n`;
        prompt += `\nReturn ONLY the 3 keywords separated by commas. No numbering, no quotes.`;

        console.log('Sending prompt to Gemini...');
        console.log('Sending prompt to Gemini...');
        // Use gemini-3-flash as requested by user
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const data = await response.json();
        console.log('Gemini Response Status:', response.status);

        if (!response.ok) {
            console.error('Gemini API Error:', JSON.stringify(data, null, 2));
            return res.status(500).json({ error: 'Failed to generate keywords' });
        }

        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        console.log('Gemini Raw Text:', text);

        const keywords = text ? text.split(',').map(k => k.trim()) : [`${businessType} in ${location}`];
        console.log('Parsed Keywords:', keywords);

        res.status(200).json({ keywords });

    } catch (error) {
        console.error('AI Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// ─── Audit PIN Verification System ───
// pin → { email, createdAt, expiresAt, name, phone, businessName, runsUsed, maxRuns }
const PIN_STORE_PATH = path.join(__dirname, 'pin-store.json');

// Load from disk on startup
// Load from disk
const pinStore = new Map();
function loadPinStore() {
    try {
        if (fs.existsSync(PIN_STORE_PATH)) {
            const fileContent = fs.readFileSync(PIN_STORE_PATH, 'utf-8');
            console.log('PIN store file content length:', fileContent.length);

            if (!fileContent.trim()) {
                console.log('PIN store file is empty. Clearing in-memory store.');
                pinStore.clear();
                return;
            }

            const data = JSON.parse(fileContent);
            pinStore.clear();
            for (const [key, value] of Object.entries(data)) {
                // Ensure key is string
                pinStore.set(String(key).trim(), value);
            }
            console.log(`Loaded ${pinStore.size} PINs from disk (Keys: ${Array.from(pinStore.keys()).join(', ')})`);
        } else {
            console.error('PIN Store file not found at:', PIN_STORE_PATH);
        }
    } catch (err) {
        console.error('Failed to load pin store:', err.message);
        // Optional: If parse fails (e.g. valid file but bad JSON), do we clear?
        // Safer to keep old memory state so we don't lose data on simple syntax error.
    }
}
loadPinStore();

// Watch Pin Store
// Pin watcher included in central watcher below

// Save to disk
function savePinStore() {
    try {
        const obj = Object.fromEntries(pinStore);
        fs.writeFileSync(PIN_STORE_PATH, JSON.stringify(obj, null, 2));
    } catch (err) {
        console.error('Failed to save pin store:', err.message);
    }
}

// ─── Business (Place ID) Rate Limiting ───
// placeId → { businessName, runsUsed, maxRuns }
const BIZ_STORE_PATH = path.join(__dirname, 'biz-store.json');

const bizStore = new Map();
function loadBizStore() {
    try {
        console.log(`Loading Biz Store from: ${BIZ_STORE_PATH}`);
        if (fs.existsSync(BIZ_STORE_PATH)) {
            const fileContent = fs.readFileSync(BIZ_STORE_PATH, 'utf8');

            if (!fileContent.trim()) {
                console.log('Biz Store file is empty. Clearing in-memory store.');
                bizStore.clear();
                return;
            }

            const data = JSON.parse(fileContent);
            bizStore.clear();
            for (const [key, value] of Object.entries(data)) {
                bizStore.set(key, value);
            }
            console.log(`Loaded ${bizStore.size} businesses from disk`);
        } else {
            console.log('Biz Store file not found, starting fresh.');
        }
    } catch (err) {
        console.error('Failed to load biz store:', err.message);
    }
}
loadBizStore();

// Watch Biz Store
// Central Watcher for all JSON files
try {
    console.log('Starting directory watcher on:', __dirname);
    fs.watch(__dirname, (eventType, filename) => {
        if (!filename) return;

        if (filename === 'audit-config.json') {
            console.log('Config file changed, reloading...');
            loadAuditConfig();
        }
        else if (filename === 'pin-store.json') {
            try {
                // Debounce or just catch read errors
                console.log('PIN store file changed, reloading...');
                loadPinStore();
            } catch (e) {
                console.error('Error reloading pin store:', e);
            }
        }
        else if (filename === 'biz-store.json') {
            try {
                console.log('Biz store file changed, reloading...');
                loadBizStore();
            } catch (e) {
                console.error('Error reloading biz store:', e);
            }
        }
    });
} catch (err) { console.log('Watch error:', err.message); }

function saveBizStore() {
    try {
        const obj = Object.fromEntries(bizStore);
        console.log(`Saving Biz Store to: ${BIZ_STORE_PATH}`);
        // console.log(`Biz Store Content: ${JSON.stringify(obj)}`); // Reduce noise
        fs.writeFileSync(BIZ_STORE_PATH, JSON.stringify(obj, null, 2));
        console.log('Biz Store saved successfully.');
    } catch (err) {
        console.error('Failed to save biz store:', err.message);
    }
}

// Check if a business (by placeId) has exhausted its runs
app.post('/api/audit/check-business', (req, res) => {
    const { placeId } = req.body;
    console.log(`Checking business: ${placeId || 'No Place ID Provided'}`);
    if (!placeId) return res.status(200).json({ allowed: true });

    const stored = bizStore.get(placeId);
    if (stored) {
        // Check for limit reset (rolling window from config)
        const resetMs = (auditConfig.business.limitResetDays || 30) * 24 * 60 * 60 * 1000;
        const lastUpdated = stored.lastUpdated || 0;

        if (Date.now() - lastUpdated > resetMs) {
            console.log(`Resetting limits for business ${placeId} (> ${auditConfig.business.limitResetDays} days)`);
            stored.runsUsed = 0;
            stored.lastUpdated = Date.now();
            saveBizStore();
        }

        // Use configured max runs as minimum base
        const limit = auditConfig.business.maxRuns || 3;

        // DYNAMIC CONFIG ENFORCEMENT (Business - Runtime Check Only - NO SYNC)
        // Use the higher of the two: Config Limit vs Stored Limit.
        const configLimit = auditConfig.business.maxRuns || 3;
        const effectiveLimit = Math.max(configLimit, stored.maxRuns);

        if (stored.runsUsed >= effectiveLimit) {
            return res.status(403).json({
                allowed: false,
                error: 'This business has already hit its audit limit for the month. Contact us for a limit extension.'
            });
        }
    }
    res.status(200).json({ allowed: true });
});

// Quick email check — does this email already have an exhausted PIN?
app.post('/api/audit/check-email', (req, res) => {
    const { email } = req.body;
    console.log(`Checking email status for: ${email}`);
    if (!email) return res.status(200).json({ allowed: true });

    const emailLower = email.toLowerCase();

    // Iterate all pins to find ANY valid logical session
    // Logic: If they have ANY active PIN that is NOT exhausted, they are good.
    // If they have conflicting PINs, we should ideally consolidate, but for now just prioritize the "good" one.

    let hasExhaustedPin = false;
    let validPinFound = false;
    let existingName = '';

    for (const [, pinData] of pinStore.entries()) {
        if (pinData.email === emailLower && Date.now() < pinData.expiresAt) {
            const effectiveLimit = auditConfig.pin.maxRuns || pinData.maxRuns || 5;

            if (pinData.runsUsed < effectiveLimit) {
                // Found a valid, usable PIN!
                validPinFound = true;
                existingName = pinData.name;
                // If we find at least one good one, we don't care about bad ones.
                break;
            } else {
                hasExhaustedPin = true;
            }
        }
    }

    if (validPinFound) {
        return res.status(200).json({ allowed: true, hasExistingPin: true, name: existingName });
    }

    if (hasExhaustedPin) {
        console.log(`Blocking email ${email} due to exhausted PIN runs.`);
        return res.status(403).json({
            allowed: false,
            error: 'Sorry, this email has already received a PIN and all runs have been used. Reach out to us for additional runs.'
        });
    }

    res.status(200).json({ allowed: true });
});

// ─── Durable lead capture ────────────────────────────────────────────
// Append EVERY lead to disk the moment it arrives, BEFORE any reCAPTCHA /
// email / external API step that could reject or fail. Guarantees no lead is
// ever lost even if Brevo, reCAPTCHA, the network, or the audit errors out.
// One file for all forms: contact, /check consult & appointment, SEO audit.
const LEADS_PATH = path.join(__dirname, 'leads.json');
function logLead(record) {
    try {
        let leads = [];
        if (fs.existsSync(LEADS_PATH)) {
            const raw = fs.readFileSync(LEADS_PATH, 'utf-8').trim();
            if (raw) leads = JSON.parse(raw);
        }
        leads.push({ ...record, capturedAt: new Date().toISOString() });
        fs.writeFileSync(LEADS_PATH, JSON.stringify(leads, null, 2), 'utf-8');
        console.log(`Lead logged to disk [${record.source || 'unknown'}]: ${record.email || record.phone || 'no-contact'} (${leads.length} total)`);
    } catch (err) {
        console.error('logLead error (non-fatal):', err.message);
    }
}

// Send PIN to user's email
app.post('/api/audit/send-pin', async (req, res) => {
    try {
        console.log('--- Send Audit PIN ---');
        const { email, name, phone, businessName } = req.body;

        if (!email) return res.status(400).json({ error: 'Email is required' });

        // Durable capture FIRST — survives any later failure.
        logLead({ source: 'SEO Audit (PIN requested)', email, name, phone, businessName, attribution: buildAttributionFields(req.body, req) });
        forwardLeadToGHL({
            name, email, phone,
            service: 'Free SEO Audit',
            message: businessName ? `SEO audit PIN requested for: ${businessName}` : 'SEO audit PIN requested',
            smsConsent: false,
            formName: 'SEO Audit',
        }, req.body, req);

        if (!process.env.BREVO_API_KEY) {
            return res.status(500).json({ error: 'Server configuration error' });
        }

        // Check if this email already has an active PIN
        const emailLower = email.toLowerCase();
        let existingPin = null;
        for (const [pinKey, pinData] of pinStore.entries()) {
            if (pinData.email === emailLower && Date.now() < pinData.expiresAt) {
                existingPin = { pin: pinKey, data: pinData };
                break;
            }
        }

        let pin;
        if (existingPin) {
            // DYNAMIC CONFIG ENFORCEMENT (Send PIN - Runtime Check Only - NO SYNC)
            const configMaxRuns = auditConfig.pin.maxRuns || 5;
            const effectiveMaxRuns = Math.max(existingPin.data.maxRuns, configMaxRuns);

            if (existingPin.data.runsUsed >= effectiveMaxRuns) {
                // Runs exhausted — block them
                console.log(`PIN for ${email} already exhausted (${existingPin.data.runsUsed}/${effectiveMaxRuns})`);
                return res.status(403).json({ error: 'Sorry, you\'ve hit your limit! Reach out to us for additional runs.' });
            }
            // Has runs left — resend the same PIN
            console.log(`Resending existing PIN for ${email}: ${existingPin.pin} (${effectiveMaxRuns - existingPin.data.runsUsed} runs left)`);
            pin = existingPin.pin;
        } else {
            // Generate new 6-digit PIN
            pin = String(Math.floor(100000 + Math.random() * 900000));
            const now = Date.now();
            // Use config for expiry
            const expiryDays = auditConfig.pin.expiryDays || 180;
            const expiresAt = now + expiryDays * 24 * 60 * 60 * 1000;

            // Store PIN (keyed by PIN for lookup from both paths)
            pinStore.set(pin, {
                email: emailLower,
                createdAt: now,
                expiresAt,
                name,
                phone,
                businessName,
                runsUsed: 0,
                maxRuns: auditConfig.pin.maxRuns || 1
            });
            savePinStore();
            console.log(`PIN generated for ${email}: ${pin} (${auditConfig.pin.maxRuns} run(s), ${expiryDays}-day expiry)`);
        }

        // Send branded email to user
        const emailPayload = {
            sender: {
                name: "Boostify",
                email: process.env.BREVO_SENDER_EMAIL || "no-reply@boostifyusa.com"
            },
            to: [{ email, name }],
            subject: `Your Boostify Audit Code: ${pin}`,
            htmlContent: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Verification Code</title>
</head>
<body style="margin:0;padding:0;background-color:#F5F5F7;font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;color:#111111;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#F5F5F7;padding:40px 20px;">
    <tr>
      <td align="center">
        <div style="margin-bottom:32px;">
          <img src="https://boostifyusa.com/Group-116.png" alt="Boostify" width="280" style="display:block;width:280px;height:auto;border:0;">
        </div>
        
        <!-- Card -->
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:480px;background-color:#FFFFFF;border-radius:24px;box-shadow:0 4px 24px rgba(0,0,0,0.04);overflow:hidden;">
          <tr>
            <td style="padding:48px 40px;text-align:center;">
              <h1 style="margin:0 0 16px;font-size:24px;font-weight:700;color:#111111;letter-spacing:-0.5px;">Verify Your Email</h1>
              <p style="margin:0 0 32px;font-size:16px;line-height:1.5;color:#666666;">
                Use the verification code below to <strong style="color:#111111;">see your rankings</strong>.
              </p>
              
              <!-- PIN Box -->
              <div style="background-color:#FFF5F0;border:1px solid #FFE0D1;border-radius:16px;padding:24px;margin-bottom:32px;text-align:center;">
                <div style="font-family:monospace;font-size:36px;font-weight:700;letter-spacing:8px;color:#E8590C;line-height:1;">
                  ${pin}
                </div>
              </div>
              
              <p style="margin:0;font-size:14px;color:#888888;">
                Enter this code on the audit page to see your rankings.
              </p>
            </td>
          </tr>
          
          <!-- Footer in Card -->
          <tr>
            <td style="background-color:#FAFAFA;padding:24px;text-align:center;border-top:1px solid #EEEEEE;">
              <p style="margin:0;font-size:12px;color:#999999;">
                If you didn't request this code, you can safely ignore this email.
              </p>
            </td>
          </tr>
        </table>
        
        <!-- Bottom Footer -->
        <div style="margin-top:32px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#999999;">
            &copy; ${new Date().getFullYear()} Boostify USA LLC
          </p>
          <div style="margin-top:8px;">
            <a href="https://boostifyusa.com" style="color:#E8590C;text-decoration:none;font-size:12px;font-weight:600;">boostifyusa.com</a>
          </div>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`
        };

        const emailRes = await fetch((process.env.BREVO_BASE || 'https://api.brevo.com/v3') + '/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': process.env.BREVO_API_KEY,
                'content-type': 'application/json'
            },
            body: JSON.stringify(emailPayload)
        });

        if (!emailRes.ok) {
            const errData = await emailRes.json().catch(() => ({}));
            console.error('Brevo PIN Email Error:', errData);
            console.log(`⚠️  Email failed but PIN is available: ${pin} (for ${email})`);
            // Don't lie to the user with success:true — the lead is already
            // captured on disk, so tell them to retry or call us.
            return res.status(502).json({
                error: "We couldn't send your code right now. Please try again in a moment, or call us at (559) 785-3834 and we'll run it with you."
            });
        }

        // Also notify admin about the new lead
        const adminPayload = {
            sender: {
                name: "Boostify Audit",
                email: process.env.BREVO_SENDER_EMAIL || "no-reply@boostifyusa.com"
            },
            to: [{
                email: process.env.DESTINATION_EMAIL || "hello@boostifyusa.com",
                name: "Boostify Admin"
            }],
            subject: `🔍 New Audit Lead: ${name} - ${businessName}`,
            htmlContent: `
<html><body>
  <h2>New SEO Audit Lead</h2>
  <p><strong>Name:</strong> ${name}</p>
  <p><strong>Email:</strong> ${email}</p>
  <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
  <p><strong>Business:</strong> ${businessName}</p>
  <p><em>PIN sent at ${new Date().toLocaleString()}</em></p>
</body></html>`
        };

        // Fire and forget — don't block user flow
        fetch((process.env.BREVO_BASE || 'https://api.brevo.com/v3') + '/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': process.env.BREVO_API_KEY,
                'content-type': 'application/json'
            },
            body: JSON.stringify(adminPayload)
        }).catch(err => console.error('Admin notify error:', err));

        console.log('PIN email sent successfully');
        res.status(200).json({ success: true });

    } catch (error) {
        console.error('Send PIN Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DEV: View Email Template Route
app.get('/api/test-email-view', (req, res) => {
    const pin = "123456";
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Verification Code</title>
</head>
<body style="margin:0;padding:0;background-color:#F5F5F7;font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;color:#111111;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#F5F5F7;padding:40px 20px;">
    <tr>
      <td align="center">
        <div style="margin-bottom:32px;">
          <img src="https://boostifyusa.com/Group-116.png" alt="Boostify" width="280" style="display:block;width:280px;height:auto;border:0;">
        </div>
        
        <!-- Card -->
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:480px;background-color:#FFFFFF;border-radius:24px;box-shadow:0 4px 24px rgba(0,0,0,0.04);overflow:hidden;">
          <tr>
            <td style="padding:48px 40px;text-align:center;">
              <h1 style="margin:0 0 16px;font-size:24px;font-weight:700;color:#111111;letter-spacing:-0.5px;">Verify Your Email</h1>
              <p style="margin:0 0 32px;font-size:16px;line-height:1.5;color:#666666;">
                Use the verification code below to <strong style="color:#111111;">see your rankings</strong>.
              </p>
              
              <!-- PIN Box -->
              <div style="background-color:#FFF5F0;border:1px solid #FFE0D1;border-radius:16px;padding:24px;margin-bottom:32px;text-align:center;">
                <div style="font-family:monospace;font-size:36px;font-weight:700;letter-spacing:8px;color:#E8590C;line-height:1;">
                  ${pin}
                </div>
              </div>
              
              <p style="margin:0;font-size:14px;color:#888888;">
                Enter this code on the audit page to see your rankings.
              </p>
            </td>
          </tr>
          
          <!-- Footer in Card -->
          <tr>
            <td style="background-color:#FAFAFA;padding:24px;text-align:center;border-top:1px solid #EEEEEE;">
              <p style="margin:0;font-size:12px;color:#999999;">
                If you didn't request this code, you can safely ignore this email.
              </p>
            </td>
          </tr>
        </table>
        
        <!-- Bottom Footer -->
        <div style="margin-top:32px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#999999;">
            &copy; ${new Date().getFullYear()} Boostify USA LLC
          </p>
          <div style="margin-top:8px;">
            <a href="https://boostifyusa.com" style="color:#E8590C;text-decoration:none;font-size:12px;font-weight:600;">boostifyusa.com</a>
          </div>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
    res.send(html);
});




// Diagnostic Endpoint removed for security


// Verify PIN — supports PIN-only lookup (bypass) or email+PIN
app.post('/api/audit/verify-pin', async (req, res) => {
    try {
        console.log('--- Verify Audit PIN ---');
        console.log('Request Body Type:', typeof req.body);
        console.log('Request Body Keys:', Object.keys(req.body || {}));

        // Sanitize input
        const pin = String(req.body.pin || '').trim();
        console.log(`Pin received (sanitized): '${pin}' (Store size: ${pinStore.size})`);

        if (!pin) {
            return res.status(400).json({ error: 'Missing PIN' });
        }

        const stored = pinStore.get(pin);
        console.log(`Lookup result for PIN '${pin}':`, stored ? 'Found' : 'Not Found');

        if (!stored) {
            console.log('Available PINs:', Array.from(pinStore.keys()));
            return res.status(400).json({ error: 'Invalid PIN. Please check and try again.' });
        }

        if (Date.now() > stored.expiresAt) {
            console.log(`PIN expired: ${pin} (Expired at ${new Date(stored.expiresAt).toISOString()})`);
            // Do NOT delete. Keep it so user sees "Expired" consistently.
            // pinStore.delete(pin); 
            return res.status(400).json({ error: 'PIN has expired. Please request a new one.' });
        }

        // Check for 30-day Rollover Reset (Auto-unblock)
        if (!stored.lastUpdated) {
            stored.lastUpdated = stored.createdAt; // Default for old data
        }
        const limitResetDays = auditConfig.pin.limitResetDays || 30;
        const diffDays = (Date.now() - stored.lastUpdated) / (1000 * 60 * 60 * 24);

        if (diffDays > limitResetDays) {
            console.log(`PIN limit reset due to time window (${diffDays.toFixed(1)} days > ${limitResetDays})`);
            stored.runsUsed = 0;
            stored.lastUpdated = Date.now();
            savePinStore();
        }

        // DYNAMIC CONFIG ENFORCEMENT (Runtime Check Only - NO SYNC):
        // Use the higher of the two: Config Limit vs Stored Limit.
        const configLimit = auditConfig.pin.maxRuns || 5;
        const effectiveLimit = Math.max(configLimit, stored.maxRuns);

        if (stored.runsUsed >= effectiveLimit) {
            console.log(`PIN exhausted: ${pin} (${stored.runsUsed}/${effectiveLimit})`);
            return res.status(400).json({ error: `This PIN has been used ${effectiveLimit} times. Contact us for more scans.` });
        }

        const remainingRuns = effectiveLimit - stored.runsUsed;
        console.log(`PIN ${pin} verified for ${stored.email} — ${remainingRuns} runs remaining (Limit: ${effectiveLimit})`);
        res.status(200).json({ success: true, remainingRuns, email: stored.email, name: stored.name, businessName: stored.businessName });

    } catch (error) {
        console.error('Verify PIN Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Use a run — call this when audit actually starts
app.post('/api/audit/use-run', async (req, res) => {
    try {
        console.log('--- Use Audit Run ---');
        const { pin, placeId, businessName } = req.body;

        if (!pin) {
            return res.status(400).json({ error: 'Missing PIN' });
        }

        const stored = pinStore.get(pin);

        if (!stored) {
            return res.status(400).json({ error: 'Invalid PIN' });
        }

        // DYNAMIC CONFIG ENFORCEMENT (PIN - Use Run - Runtime Check Only - NO SYNC)
        const configMaxRuns = auditConfig.pin.maxRuns || 5;
        const effectiveMaxRuns = Math.max(stored.maxRuns, configMaxRuns);

        if (stored.runsUsed >= effectiveMaxRuns) {
            return res.status(400).json({ error: 'No runs remaining on this PIN.' });
        }

        // Check business limit if placeId provided
        if (placeId) {
            const limit = auditConfig.business.maxRuns || 3;
            if (!bizStore.has(placeId)) {
                bizStore.set(placeId, {
                    businessName: businessName || 'Unknown',
                    runsUsed: 0,
                    maxRuns: limit,
                    lastUpdated: Date.now()
                });
            }
            const bizEntry = bizStore.get(placeId);

            // DYNAMIC CONFIG ENFORCEMENT (Business - Use Run - Runtime Check Only - NO SYNC)
            const bizConfigLimit = auditConfig.business.maxRuns || 3;
            const bizEffectiveLimit = Math.max(bizConfigLimit, bizEntry.maxRuns);

            if (bizEntry.runsUsed >= bizEffectiveLimit) {
                return res.status(403).json({ error: 'This business has already hit its audit limit. Contact us for a limit extension.' });
            }

            bizEntry.runsUsed += 1;
            bizEntry.lastUpdated = Date.now();
            saveBizStore();
            console.log(`Business ${placeId} (${businessName}): ${bizEntry.runsUsed}/${bizEffectiveLimit} runs used`);
        } else {
            console.log(`Use Run: Skipping business check (No Place ID)`);
        }

        stored.runsUsed += 1;
        savePinStore();
        const effectiveMax = Math.max(auditConfig.pin.maxRuns || 5, stored.maxRuns);
        const remainingRuns = effectiveMax - stored.runsUsed;
        res.status(200).json({ success: true, runsUsed: stored.runsUsed, remainingRuns });

    } catch (error) {
        console.error('Use Run Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Google Places Geogrid Audit Proxy
app.post('/api/audit/grid', async (req, res) => {
    try {
        console.log('--- Geogrid Audit Request ---');
        const { lat, lng, keyword, businessName, radius = 5 } = req.body;
        console.log('Params:', { lat, lng, keyword, businessName, radius });

        if (!lat || !lng || !keyword || !businessName) {
            return res.status(400).json({ error: 'Missing required parameters' });
        }

        const apiKey = process.env.GOOGLE_PLACES_API || process.env.GOOGLE_PLACES_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ error: 'Server configuration error' });
        }

        // 1. Generate 4x4 Grid (16 points)
        // Simple logic: Create a grid around the center point.
        // 1 degree lat ~ 69 miles. 1 degree lng ~ 69 miles (at equator).
        // For 5 mile radius, we need roughly +/- 0.07 degrees.
        // Let's do a dynamic delta based on radius.
        const R = 3958.8; // Earth radius in miles
        const latDelta = (radius / R) * (180 / Math.PI);
        const lngDelta = (radius / R) * (180 / Math.PI) / Math.cos(lat * Math.PI / 180);

        const gridSize = 4;
        const gridPoints = [];

        // Create 4x4 grid centered on lat/lng
        for (let i = 0; i < gridSize; i++) {
            for (let j = 0; j < gridSize; j++) {
                // Normalize i,j to -0.5 to 0.5 range to center
                const latOffset = (i / (gridSize - 1) - 0.5) * 2 * latDelta;
                const lngOffset = (j / (gridSize - 1) - 0.5) * 2 * lngDelta;

                gridPoints.push({
                    lat: lat + latOffset,
                    lng: lng + lngOffset,
                    row: i,
                    col: j
                });
            }
        }

        console.log(`Generated ${gridPoints.length} grid points.`);

        // 2. Fetch Rankings for each point
        // We need to limit concurrency to avoid hitting rate limits or timeouts
        // Google Places "Text Search" with bias

        const fetchRank = async (point) => {
            const url = 'https://places.googleapis.com/v1/places:searchText';
            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Goog-Api-Key': apiKey,
                        'X-Goog-FieldMask': 'places.displayName,places.id'
                    },
                    body: JSON.stringify({
                        textQuery: keyword,
                        locationBias: {
                            circle: {
                                center: { latitude: point.lat, longitude: point.lng },
                                radius: 500 // 500 meters bias
                            }
                        },
                        maxResultCount: 20 // Check top 20
                    })
                });

                if (!response.ok) return { ...point, rank: 21, topCompetitors: [], error: true };

                const data = await response.json();
                const places = data.places || [];

                // Find rank
                const index = places.findIndex(p =>
                    p.displayName?.text?.toLowerCase().includes(businessName.toLowerCase())
                );

                // Get top 3 competitors (excluding the target business)
                const topCompetitors = places
                    .filter(p => !p.displayName?.text?.toLowerCase().includes(businessName.toLowerCase()))
                    .slice(0, 3)
                    .map(p => p.displayName?.text || 'Unknown');

                return {
                    ...point,
                    rank: index !== -1 ? index + 1 : 21, // >20 if not found
                    topCompetitors
                };

            } catch (err) {
                console.error('Grid Point Error:', err);
                return { ...point, rank: 21, topCompetitors: [], error: true };
            }
        };

        // Run in batches of 4 to be safe (16 total = 4 batches)
        const results = [];
        for (let i = 0; i < gridPoints.length; i += 4) {
            const batch = gridPoints.slice(i, i + 4);
            const batchResults = await Promise.all(batch.map(fetchRank));
            results.push(...batchResults);
            // Small delay between batches
            await new Promise(r => setTimeout(r, 200));
        }

        console.log('Audit Complete.');
        res.status(200).json({ results });

    } catch (error) {
        console.error('Geogrid Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Google Static Map Proxy
app.get('/api/static-map', async (req, res) => {
    try {
        const { center, zoom = 12, size = '600x400', scale = 1 } = req.query;

        if (!center) {
            return res.status(400).send('Missing center parameter');
        }

        const apiKey = process.env.GOOGLE_PLACES_API || process.env.GOOGLE_PLACES_API_KEY;
        if (!apiKey) {
            return res.status(500).send('Server configuration error');
        }

        const url = `https://maps.googleapis.com/maps/api/staticmap?center=${encodeURIComponent(center)}&zoom=${zoom}&size=${size}&scale=${scale}&key=${apiKey}&style=feature:all|element:labels|visibility:off&style=feature:road|element:geometry|color:0xffffff&style=feature:road|element:labels|visibility:on`;

        const response = await fetch(url);

        if (!response.ok) {
            console.error('Static Map Error:', await response.text());
            return res.status(404).send('Failed to fetch map');
        }

        // Pipe the image to the client
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 1 day
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        res.send(buffer);

    } catch (error) {
        console.error('Static Map Proxy Error:', error);
        res.status(500).send('Internal server error');
    }
});

// ─── Partner Referral System ───

const PARTNERS_STORE_PATH = path.join(__dirname, 'partners.json');
const PARTNER_PINS_STORE_PATH = path.join(__dirname, 'partner-pins.json');
const PARTNER_LEADS_STORE_PATH = path.join(__dirname, 'partner-leads.json');

// Memory Stores
const partnersStore = new Map();
const partnerPinsStore = new Map();
const partnerLeadsStore = new Map();

// Helper to load stores
function loadJSONStore(storeMap, filePath) {
    try {
        if (fs.existsSync(filePath)) {
            const fileContent = fs.readFileSync(filePath, 'utf-8');
            if (!fileContent.trim()) {
                storeMap.clear();
                return;
            }
            const data = JSON.parse(fileContent);
            storeMap.clear();
            for (const [key, value] of Object.entries(data)) {
                storeMap.set(key, value);
            }
            console.log(`Loaded ${storeMap.size} records from ${path.basename(filePath)}`);
        } else {
            console.log(`${path.basename(filePath)} not found, starting fresh.`);
        }
    } catch (err) {
        console.error(`Failed to load ${path.basename(filePath)}:`, err.message);
    }
}
loadJSONStore(partnersStore, PARTNERS_STORE_PATH);
loadJSONStore(partnerPinsStore, PARTNER_PINS_STORE_PATH);
loadJSONStore(partnerLeadsStore, PARTNER_LEADS_STORE_PATH);

// Helper to save stores
function saveJSONStore(storeMap, filePath) {
    try {
        const obj = Object.fromEntries(storeMap);
        fs.writeFileSync(filePath, JSON.stringify(obj, null, 2));
    } catch (err) {
        console.error(`Failed to save ${path.basename(filePath)}:`, err.message);
    }
}

// Watch Partner Stores
try {
    fs.watch(__dirname, (eventType, filename) => {
        if (!filename) return;
        if (filename === 'partners.json') {
            try { loadJSONStore(partnersStore, PARTNERS_STORE_PATH); } catch (e) { }
        } else if (filename === 'partner-pins.json') {
            try { loadJSONStore(partnerPinsStore, PARTNER_PINS_STORE_PATH); } catch (e) { }
        } else if (filename === 'partner-leads.json') {
            try { loadJSONStore(partnerLeadsStore, PARTNER_LEADS_STORE_PATH); } catch (e) { }
        }
    });
} catch (err) { console.log('Watch partner store error:', err.message); }

// Partner Signup
app.post('/api/partners/signup', async (req, res) => {
    try {
        const { name, businessName, venmoPhone, commsPhone, email } = req.body;
        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }
        const emailLower = email.toLowerCase();

        // Find existing partner or generate ID
        let partnerId = null;
        for (const [id, data] of partnersStore.entries()) {
            if (data.email === emailLower) {
                partnerId = id;
                break;
            }
        }

        if (!partnerId) {
            partnerId = 'P-' + Math.random().toString(36).substring(2, 9).toUpperCase();
            partnersStore.set(partnerId, { id: partnerId, name, businessName, venmoPhone, commsPhone, email: emailLower, joinedAt: Date.now() });
            saveJSONStore(partnersStore, PARTNERS_STORE_PATH);
        } else {
            // Update details
            partnersStore.set(partnerId, { ...partnersStore.get(partnerId), name, businessName, venmoPhone, commsPhone });
            saveJSONStore(partnersStore, PARTNERS_STORE_PATH);
        }

        // Generate PIN
        const pin = String(Math.floor(100000 + Math.random() * 900000));
        const expiresAt = Date.now() + 15 * 60 * 1000; // 15 mins
        partnerPinsStore.set(pin, { email: emailLower, partnerId, expiresAt });
        saveJSONStore(partnerPinsStore, PARTNER_PINS_STORE_PATH);

        // Send Email
        if (process.env.BREVO_API_KEY) {
            const emailPayload = {
                sender: { name: "Boostify Partners", email: process.env.BREVO_SENDER_EMAIL || "no-reply@boostifyusa.com" },
                to: [{ email: emailLower, name }],
                subject: `Your Boostify Partner Code: ${pin}`,
                htmlContent: `<div style="font-family:sans-serif;text-align:center;padding:20px;"><h2>Boostify Partner Login</h2><p>Your verification code is: <strong style="font-size: 24px;">${pin}</strong></p><p>This code will expire in 15 minutes.</p></div>`
            };
            fetch((process.env.BREVO_BASE || 'https://api.brevo.com/v3') + '/smtp/email', {
                method: 'POST',
                headers: { 'accept': 'application/json', 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
                body: JSON.stringify(emailPayload)
            }).catch(err => console.error('Brevo Partner PIN Error:', err));
        } else {
            console.log(`[DEV] Partner PIN for ${emailLower}: ${pin}`);
        }

        res.status(200).json({ success: true, message: 'PIN sent' });
    } catch (error) {
        console.error('Partner signup error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Partner Send PIN (Resend)
app.post('/api/partners/send-pin', async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ error: 'Email is required' });
        const emailLower = email.toLowerCase();

        let partnerId = null;
        for (const [id, data] of partnersStore.entries()) {
            if (data.email === emailLower) {
                partnerId = id;
                break;
            }
        }
        if (!partnerId) return res.status(404).json({ error: 'No partner account found with that email. Please sign up first.' });

        const pin = String(Math.floor(100000 + Math.random() * 900000));
        const expiresAt = Date.now() + 15 * 60 * 1000; // 15 mins
        partnerPinsStore.set(pin, { email: emailLower, partnerId, expiresAt });
        saveJSONStore(partnerPinsStore, PARTNER_PINS_STORE_PATH);

        if (process.env.BREVO_API_KEY) {
            const emailPayload = {
                sender: { name: "Boostify Partners", email: process.env.BREVO_SENDER_EMAIL || "no-reply@boostifyusa.com" },
                to: [{ email: emailLower }],
                subject: `Your Boostify Partner Code: ${pin}`,
                htmlContent: `<div style="font-family:sans-serif;text-align:center;padding:20px;"><h2>Boostify Partner Login</h2><p>Your verification code is: <strong style="font-size: 24px;">${pin}</strong></p><p>This code will expire in 15 minutes.</p></div>`
            };
            fetch((process.env.BREVO_BASE || 'https://api.brevo.com/v3') + '/smtp/email', {
                method: 'POST',
                headers: { 'accept': 'application/json', 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
                body: JSON.stringify(emailPayload)
            }).catch(err => console.error('Brevo Partner PIN Error:', err));
        } else {
            console.log(`[DEV] Partner PIN for ${emailLower}: ${pin}`);
        }

        res.status(200).json({ success: true, message: 'PIN sent' });
    } catch (error) {
        console.error('Partner send-pin error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Partner Verify PIN
app.post('/api/partners/verify-pin', async (req, res) => {
    try {
        const { pin } = req.body;
        if (!pin) return res.status(400).json({ error: 'PIN is required' });

        const stored = partnerPinsStore.get(String(pin).trim());
        if (!stored) return res.status(400).json({ error: 'Invalid PIN. Please try again.' });
        if (Date.now() > stored.expiresAt) return res.status(400).json({ error: 'PIN expired. Please request a new one.' });

        const partner = partnersStore.get(stored.partnerId);
        if (!partner) return res.status(404).json({ error: 'Partner data missing' });

        // Consume PIN
        partnerPinsStore.delete(String(pin).trim());
        saveJSONStore(partnerPinsStore, PARTNER_PINS_STORE_PATH);

        res.status(200).json({ success: true, partnerId: partner.id, partner });
    } catch (error) {
        console.error('Partner verify-pin error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Partner Submit Lead
app.post('/api/partners/leads', async (req, res) => {
    try {
        const { partnerId, clientName, clientBusiness, clientPhone, clientEmail, notes } = req.body;
        if (!partnerId || !clientName || (!clientPhone && !clientEmail)) {
            return res.status(400).json({ error: 'Missing required lead details or partnerId' });
        }

        const partner = partnersStore.get(partnerId);
        if (!partner) return res.status(404).json({ error: 'Invalid partner ID' });

        const leadId = 'L-' + Math.random().toString(36).substring(2, 9).toUpperCase();
        const lead = {
            id: leadId,
            partnerId,
            clientName,
            clientBusiness,
            clientPhone,
            clientEmail,
            notes,
            status: 'New',
            submittedAt: Date.now()
        };
        partnerLeadsStore.set(leadId, lead);
        saveJSONStore(partnerLeadsStore, PARTNER_LEADS_STORE_PATH);

        forwardLeadToGHL({
            name: clientName,
            email: clientEmail,
            phone: clientPhone,
            service: 'Partner Referral',
            message: [`Referred by partner ${partner.name}${partner.businessName ? ` (${partner.businessName})` : ''} [${partnerId}]`,
                clientBusiness && `Business: ${clientBusiness}`, notes].filter(Boolean).join('\n'),
            smsConsent: false,
            formName: 'Partner Referral',
        }, req.body, req);

        // Admin Notification
        if (process.env.BREVO_API_KEY) {
            const adminPayload = {
                sender: { name: "Boostify Partner Leads", email: process.env.BREVO_SENDER_EMAIL || "no-reply@boostifyusa.com" },
                to: [{ email: process.env.DESTINATION_EMAIL || "hello@boostifyusa.com", name: "Boostify Admin" }],
                subject: `🤝 New Partner Lead from ${partner.name}`,
                htmlContent: `<div style="font-family:sans-serif;padding:20px;"><h2>New Partner Lead</h2><p><strong>Partner:</strong> ${partner.name} (${partner.businessName})</p><hr><p><strong>Client Name:</strong> ${clientName}</p><p><strong>Client Business:</strong> ${clientBusiness}</p><p><strong>Client Phone:</strong> ${clientPhone}</p><p><strong>Client Email:</strong> ${clientEmail}</p><p><strong>Notes:</strong> ${notes}</p></div>`
            };
            fetch((process.env.BREVO_BASE || 'https://api.brevo.com/v3') + '/smtp/email', {
                method: 'POST',
                headers: { 'accept': 'application/json', 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
                body: JSON.stringify(adminPayload)
            }).catch(err => console.error('Brevo lead notify error:', err));
        }

        res.status(200).json({ success: true, lead });
    } catch (error) {
        console.error('Submit lead error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Partner Fetch Leads
app.get('/api/partners/leads', async (req, res) => {
    try {
        const { partnerId } = req.query;
        if (!partnerId) return res.status(400).json({ error: 'partnerId is required' });

        const partner = partnersStore.get(partnerId);
        if (!partner) return res.status(404).json({ error: 'Invalid partner ID' });

        const leads = [];
        for (const lead of partnerLeadsStore.values()) {
            if (lead.partnerId === partnerId) {
                leads.push(lead);
            }
        }

        // Sort newest first
        leads.sort((a, b) => b.submittedAt - a.submittedAt);
        res.status(200).json({ leads });
    } catch (error) {
        console.error('Fetch leads error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// All other GET requests — inject SSR schemas for city marketing pages

app.use((req, res) => {
    // Prevent serving index.html for missing static assets (fixes MIME type errors on missing JS chunks)
    if (req.path.match(/\.(js|css|json|png|jpg|jpeg|gif|webp|avif|mp4|webm|pdf|xsl|ico|svg|map|woff|woff2|ttf|eot)$/) || req.path.startsWith('/assets/')) {
        return res.status(404).send('Asset not found');
    }

    // SSR handling moved to the top of the middleware chain for priority.
    // Anything that reaches here (missing .xml/.txt, POST to a page) used to
    // hang until nginx timed out with a 504. Answer it.
    res.status(404).send('Not found');
});



app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
