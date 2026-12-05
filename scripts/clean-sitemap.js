import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';

// Runs LAST in the build. prerender.js reads its route list from
// dist/sitemap.xml, so pages have to stay in the sitemap until prerender is
// done. This then drops the ones Google shouldn't be pointed at (noindex or
// near-empty utility pages) and strips the lastmod/changefreq/priority the
// plugin stamps identically on every URL. It then writes a <lastmod> per URL: the
// date of the last git commit that touched that page's source file (see below).

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SITEMAP_PATH = path.resolve(__dirname, '../dist/sitemap.xml');

const EXCLUDE = new Set([
    '/privacy',          // noindex
    '/check',            // QR landing hub, event only
    '/check/consult',    // noindex
    '/check/appointment',// noindex
    '/check/audit',      // noindex
    '/links',            // link-in-bio page
    '/sms',              // SMS program terms
    '/sitemap',          // human sitemap
    '/lp/web-design',    // Google Ads landing page, noindex
    '/lp/diseno-web',    // Spanish Google Ads landing page, noindex
]);

if (!fs.existsSync(SITEMAP_PATH)) {
    console.error('sitemap.xml not found at:', SITEMAP_PATH);
    process.exit(1);
}

const content = fs.readFileSync(SITEMAP_PATH, 'utf8');
const urls = [...content.matchAll(/<loc>\s*(.*?)\s*<\/loc>/gs)].map(m => m[1].trim());
const kept = urls.filter(u => !EXCLUDE.has(new URL(u).pathname.replace(/\/+$/, '') || '/'));

// ─── lastmod ─────────────────────────────────────────────────────────
// Route -> source file comes from src/App.tsx (<Route path=... element={<XPage/>}>
// and the lazy() import of XPage), so a new page needs no entry here. The date is
// `git log -1` for that file. scripts/deploy.sh builds in a copy without .git, so
// it points SITEMAP_GIT_DIR at the live repo's .git; with no git at all a URL just
// gets no <lastmod> (a missing date is better than a made-up one).
const GIT_DIR = fs.existsSync(path.join(ROOT, '.git')) ? null : (process.env.SITEMAP_GIT_DIR || null);

function commitDate(file) {
    try {
        const args = GIT_DIR ? ['--git-dir', GIT_DIR, '--work-tree', ROOT] : [];
        const out = execFileSync('git', [...args, 'log', '-1', '--format=%cs', '--', file], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
        return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
    } catch {
        return null;
    }
}

const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
const componentFile = {};
for (const m of appSrc.matchAll(/(?:const|import)\s+(\w+)\s*=\s*lazy\(\(\)\s*=>\s*import\('\.\/([^']+)'\)/g)) componentFile[m[1]] = `src/${m[2]}.tsx`;
componentFile.HomePageV2 = 'src/pages/HomePageV2.tsx';
const routeFile = {};
for (const m of appSrc.matchAll(/<Route\s+path="([^"]+)"\s+element=\{<(\w+)\s*\/>\}/g)) {
    if (componentFile[m[2]]) routeFile[m[1]] = componentFile[m[2]];
}

const newest = (dates) => dates.filter(Boolean).sort().pop() || null;

// Blog posts all live in one data file, so its commit date would stamp every post
// whenever any post changes. Each post's own dateModified/date is used instead
// (the same date its Article schema declares), never later than the file's commit.
function postDates() {
    const src = fs.readFileSync(path.join(ROOT, 'src/data/posts.ts'), 'utf8');
    const out = {};
    const heads = [...src.matchAll(/^  '([a-z0-9-]+)': \{/gm)];
    heads.forEach((h, i) => {
        const block = src.slice(h.index, i + 1 < heads.length ? heads[i + 1].index : src.length);
        const dm = block.match(/\n    dateModified: '([^']+)'/);
        const d = block.match(/\n    date: '([^']+)'/);
        const t = Date.parse(`${(dm || d || [])[1]} 12:00:00 UTC`);
        if (!Number.isNaN(t)) out[h[1]] = new Date(t).toISOString().slice(0, 10);
    });
    return out;
}
const POSTS = postDates();
const postsFileDate = commitDate('src/data/posts.ts');

function lastmodFor(url) {
    const p = new URL(url).pathname.replace(/\/+$/, '') || '/';
    if (p === '/blog') return newest([commitDate('src/pages/BlogIndexPage.tsx'), postsFileDate]);
    if (p.startsWith('/blog/')) {
        const d = POSTS[p.slice('/blog/'.length)];
        if (!d) return postsFileDate;
        return postsFileDate && postsFileDate < d ? postsFileDate : d;
    }
    const file = p === '/' ? 'src/pages/HomePageV2.tsx' : routeFile[p];
    return file ? commitDate(file) : null;
}

const entries = kept.map((u) => ({ u, lastmod: lastmodFor(u) }));
const missingDate = entries.filter((e) => !e.lastmod).map((e) => e.u);

const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(({ u, lastmod }) => `  <url><loc>${u}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`),
    '</urlset>',
    '',
].join('\n');

fs.writeFileSync(SITEMAP_PATH, xml);
console.log(`Sitemap cleaned: kept ${kept.length} of ${urls.length} URLs, ${kept.length - missingDate.length} with lastmod.`);
if (missingDate.length) console.warn(`No lastmod for: ${missingDate.join(', ')}`);
