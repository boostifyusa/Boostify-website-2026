import { techRowA, techRowB, type Tech } from '../data/tech-logos';

// Two slow, opposite-moving rows of the platforms we build on and plug into,
// set like Linear's logo strip: white marks at wordmark scale on a
// full-width ink band that continues the hero, about 24px a second. No chips or containers.
// Pure CSS motion, transform only; touch or hover pauses it, and it stays
// still for reduced-motion. The second copy of each row only closes the
// loop, so screen readers skip it.

function Item({ t }: { t: Tech }) {
    return (
        <span className="inline-flex items-center gap-2 text-white shrink-0">
            {t.path && (
                <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d={t.path} /></svg>
            )}
            <span className="text-[16px] font-semibold tracking-tight whitespace-nowrap">{t.name}</span>
        </span>
    );
}

function Row({ items, reverse, dur }: { items: Tech[]; reverse?: boolean; dur: string }) {
    return (
        <div className="tech-mask overflow-hidden">
            <div className={`tech-track ${reverse ? 'is-reverse' : ''}`} style={{ ['--tech-dur' as string]: dur }}>
                {[0, 1].map(copy => (
                    <div key={copy} className="flex shrink-0" aria-hidden={copy === 1 || undefined}>
                        {items.map(t => <span key={t.name} className="pr-10 opacity-75"><Item t={t} /></span>)}
                    </div>
                ))}
            </div>
        </div>
    );
}

export function TechMarquee({ className = '' }: { className?: string }) {
    return (
        <div data-nav-dark className={`bg-dark ${className}`}>
            <p className="text-center text-xs font-bold uppercase tracking-[0.12em] text-white/45 mb-7 px-6">
                The platforms we build on
            </p>
            <div className="space-y-6" aria-label="Platforms we build on and connect">
                <Row items={techRowA} dur="88s" />
                <Row items={techRowB} dur="100s" reverse />
            </div>
        </div>
    );
}
